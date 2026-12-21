import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { BrandLogo } from './src/components/BrandLogo';
import { ChannelNowNextRow } from './src/components/ChannelNowNextRow';
import {
  InAppNotificationBanner,
  InAppNotificationPayload,
} from './src/components/InAppNotificationBanner';
import { MarqueeText } from './src/components/MarqueeText';
import { MovieCard } from './src/components/MovieCard';
import { MovieDetailModal } from './src/components/MovieDetailModal';
import { SettingsModal } from './src/components/SettingsModal';
import { SkeletonCard } from './src/components/SkeletonCard';
import { TimelineView } from './src/components/TimelineView';
import {
  BRAND_THEMES,
  CATEGORIES,
  CHANNEL_MAP,
  CHANNELS,
  NETWORK_LIST,
} from './src/data/channels';
import { useUserPreferences } from './src/hooks/useUserPreferences';
import { TRANSLATIONS } from './src/i18n/translations';
import { ensureStartupPermissions } from './src/services/permissionsService';
import {
  cancelMovieReminder,
  loadSavedReminders,
  REMIND_MINUTES_BEFORE,
  scheduleMovieReminder,
} from './src/services/reminderService';
import {
  fetchMovieSchedule,
  formatShowTime,
  getShowtimeStatus,
  isTonightPrimeTime,
  normalizeSearchText,
} from './src/services/scheduleService';
import {
  CategoryId,
  DataConfidence,
  MovieShowtime,
  NetworkId,
  SavedReminder,
} from './src/types/schedule';

type ActiveTab = 'now' | 'timeline' | 'categories' | 'reminders';

function MoviesGuideApp() {
  const insets = useSafeAreaInsets();
  const {
    lang,
    isRTL,
    isLightMode,
    enabledCategories,
    favoriteChannelIds,
    watchlistIds,
    recentlyViewedIds,
    liveOnly,
    toggleLanguage,
    toggleLightMode,
    toggleLiveOnly,
    toggleFavoriteChannel,
    toggleWatchlist,
    recordRecentlyViewed,
    toggleEnabledCategory,
  } = useUserPreferences();

  const [activeTab, setActiveTab] = useState<ActiveTab>('now');
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkId>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<
    CategoryId | 'all'
  >('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [tonightOnly, setTonightOnly] = useState(false);

  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);

  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');

  const [showtimes, setShowtimes] = useState<MovieShowtime[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [confidence, setConfidence] = useState<DataConfidence>('estimated-demo');
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [reminders, setReminders] = useState<Record<string, SavedReminder>>({});
  const [bannerNotification, setBannerNotification] =
    useState<InAppNotificationPayload | null>(null);
  const triggeredInAppRef = useRef<Set<string>>(new Set());
  const [selectedMovie, setSelectedMovie] = useState<MovieShowtime | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [now, setNow] = useState<Date>(new Date());

  const t = TRANSLATIONS[lang];
  const rowDir = isRTL ? 'row-reverse' : 'row';
  const alignText = isRTL ? 'right' : 'left';

  const heroFade = useRef(new Animated.Value(1)).current;
  const heroSlide = useRef(new Animated.Value(0)).current;

  const activeTheme = BRAND_THEMES[selectedNetwork];

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(normalizeSearchText(searchInput));
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const triggerBrandMotion = useCallback(() => {
    heroFade.setValue(0.35);
    heroSlide.setValue(-10);
    Animated.parallel([
      Animated.timing(heroFade, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.spring(heroSlide, {
        toValue: 0,
        friction: 7,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();
  }, [heroFade, heroSlide]);

  const loadData = useCallback(async (forceRefresh: boolean = false) => {
    const [payload, saved] = await Promise.all([
      fetchMovieSchedule(forceRefresh),
      loadSavedReminders(),
    ]);
    setShowtimes(payload.showtimes);
    setConfidence(payload.confidence);
    setLastUpdated(payload.lastUpdated);
    setReminders(saved);
    setIsLoading(false);
    setNow(new Date());
  }, []);

  useEffect(() => {
    loadData(false);
    ensureStartupPermissions();
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, [loadData]);

  // Automatic In-App Dual Reminder Trigger (fires at 15m before AND at start time!)
  useEffect(() => {
    const nowMs = now.getTime();
    for (const rem of Object.values(reminders)) {
      const startMs = new Date(rem.startTime).getTime();
      const diffMins = (startMs - nowMs) / 60000;
      const preKey = `pre-${rem.showtimeId}`;
      const startKey = `start-${rem.showtimeId}`;

      if (diffMins <= 1 && diffMins > -4 && !triggeredInAppRef.current.has(startKey)) {
        triggeredInAppRef.current.add(startKey);
        setBannerNotification({
          id: `due-start-${rem.showtimeId}-${nowMs}`,
          title:
            lang === 'ar'
              ? `🎬 يبدأ الآن على ${rem.channelName}`
              : `🎬 Starting Now on ${rem.channelName}`,
          body: `${rem.movieTitle}`,
          type: 'reminder',
        });
        break;
      }

      if (
        diffMins <= REMIND_MINUTES_BEFORE &&
        diffMins > 1 &&
        !triggeredInAppRef.current.has(preKey)
      ) {
        triggeredInAppRef.current.add(preKey);
        setBannerNotification({
          id: `due-pre-${rem.showtimeId}-${nowMs}`,
          title:
            lang === 'ar'
              ? `⏰ بعد ${Math.round(diffMins)} دقيقة على ${rem.channelName}`
              : `⏰ In ${Math.round(diffMins)} min on ${rem.channelName}`,
          body: `${rem.movieTitle}`,
          type: 'reminder',
        });
        break;
      }
    }
  }, [now, reminders, lang]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData(true);
    setRefreshing(false);
  }, [loadData]);

  const handleOpenMovie = useCallback(
    (show: MovieShowtime) => {
      recordRecentlyViewed(show);
      setSelectedMovie(show);
    },
    [recordRecentlyViewed]
  );

  const handleToggleLanguage = () => {
    toggleLanguage();
    triggerBrandMotion();
  };

  const handleSelectNetwork = (net: NetworkId) => {
    if (net === selectedNetwork) return;
    setSelectedNetwork(net);
    setSelectedChannelId(null);
    triggerBrandMotion();
  };

  const handleToggleLightMode = toggleLightMode;
  const handleToggleFavoriteChannel = toggleFavoriteChannel;
  const handleToggleWatchlist = toggleWatchlist;
  const handleToggleEnabledCategory = toggleEnabledCategory;

  const liveChannelIdSet = useMemo(
    () => new Set(showtimes.map((s) => s.channelId)),
    [showtimes]
  );

  const visibleChannels = useMemo(() => {
    return CHANNELS.filter((ch) => {
      if (!enabledCategories.includes(ch.category)) return false;
      if (liveOnly && !liveChannelIdSet.has(ch.id)) return false;
      if (
        selectedCategoryFilter !== 'all' &&
        ch.category !== selectedCategoryFilter
      ) {
        return false;
      }
      if (selectedNetwork !== 'all' && ch.network !== selectedNetwork) {
        return false;
      }
      if (favoritesOnly && !favoriteChannelIds.includes(ch.id)) {
        return false;
      }
      return true;
    });
  }, [
    enabledCategories,
    liveOnly,
    liveChannelIdSet,
    selectedCategoryFilter,
    selectedNetwork,
    favoritesOnly,
    favoriteChannelIds,
  ]);

  const handleSetReminder = useCallback(
    async (show: MovieShowtime) => {
      const channel = CHANNEL_MAP[show.channelId];
      if (!channel) return;

      const result = await scheduleMovieReminder(show, channel);
      if (result.ok && result.reminder) {
        setReminders((prev) => ({ ...prev, [show.id]: result.reminder! }));
        setBannerNotification({
          id: `set-${show.id}-${Date.now()}`,
          title: t.alertReminderSet,
          body: result.message,
          type: 'reminder',
        });
      } else {
        setBannerNotification({
          id: `err-${show.id}-${Date.now()}`,
          title: t.alertNotice,
          body: result.message,
          type: 'warning',
        });
      }
    },
    [t]
  );

  const handleCancelReminder = useCallback(
    async (showtimeId: string) => {
      await cancelMovieReminder(showtimeId);
      setReminders((prev) => {
        const next = { ...prev };
        delete next[showtimeId];
        return next;
      });
      setBannerNotification({
        id: `cancel-${showtimeId}-${Date.now()}`,
        title: t.alertCancelledTitle,
        body: t.alertCancelledMsg,
        type: 'info',
      });
    },
    [t]
  );

  const handleQuickRemind = useCallback(
    (show: MovieShowtime) => {
      if (reminders[show.id]) {
        handleCancelReminder(show.id);
      } else {
        handleSetReminder(show);
      }
    },
    [reminders, handleCancelReminder, handleSetReminder]
  );

  const filteredShows = useMemo(() => {
    const q = debouncedQuery;

    return showtimes.filter((show) => {
      const channel = CHANNEL_MAP[show.channelId];
      if (!channel) return false;
      if (!enabledCategories.includes(channel.category)) return false;

      if (
        selectedCategoryFilter !== 'all' &&
        channel.category !== selectedCategoryFilter
      ) {
        return false;
      }
      if (selectedNetwork !== 'all' && channel.network !== selectedNetwork) {
        return false;
      }
      if (favoritesOnly && !favoriteChannelIds.includes(channel.id)) {
        return false;
      }
      if (selectedChannelId && show.channelId !== selectedChannelId) {
        return false;
      }
      if (tonightOnly && !isTonightPrimeTime(show, now)) {
        return false;
      }
      if (q) {
        const hay = normalizeSearchText(
          `${show.title} ${show.arabicTitle ?? ''} ${channel.name} ${show.genre.join(' ')} ${show.director} ${show.cast.join(' ')}`
        );
        if (!hay.includes(q)) return false;
      }

      if (activeTab === 'now') {
        const status = getShowtimeStatus(show, now);
        return status === 'live' || status === 'upcoming';
      }

      if (activeTab === 'timeline') {
        const target = new Date(now);
        target.setHours(0, 0, 0, 0);
        target.setDate(target.getDate() + selectedDayOffset);
        const nextDay = new Date(target);
        nextDay.setDate(nextDay.getDate() + 1);
        const startMs = new Date(show.startTime).getTime();
        return startMs >= target.getTime() && startMs < nextDay.getTime();
      }

      return true;
    });
  }, [
    showtimes,
    enabledCategories,
    selectedCategoryFilter,
    selectedNetwork,
    favoritesOnly,
    favoriteChannelIds,
    selectedChannelId,
    tonightOnly,
    debouncedQuery,
    activeTab,
    selectedDayOffset,
    now,
  ]);

  const channelNowNextItems = useMemo(() => {
    const targetChannels = selectedChannelId
      ? visibleChannels.filter((c) => c.id === selectedChannelId)
      : visibleChannels;

    return targetChannels.map((ch) => {
      const chShows = showtimes.filter((s) => s.channelId === ch.id);
      const liveShow = chShows.find((s) => getShowtimeStatus(s, now) === 'live');
      const nextShow = chShows.find(
        (s) =>
          getShowtimeStatus(s, now) === 'upcoming' &&
          (!liveShow || s.id !== liveShow.id)
      );
      return { channel: ch, liveShow, nextShow };
    });
  }, [visibleChannels, favoriteChannelIds, selectedChannelId, showtimes, now]);

  const useChannelNowNextGrid =
    activeTab === 'now' && !debouncedQuery && !tonightOnly;

  const startingSoonList = useMemo(() => {
    const nowMs = now.getTime();
    const soonMaxMs = nowMs + 35 * 60 * 1000;
    const visSet = new Set(visibleChannels.map((c) => c.id));
    return showtimes
      .filter((s) => {
        if (!visSet.has(s.channelId)) return false;
        const st = new Date(s.startTime).getTime();
        return st > nowMs && st <= soonMaxMs;
      })
      .slice(0, 10);
  }, [showtimes, visibleChannels, now]);

  const selectedMovieNextRepeat = useMemo(() => {
    if (!selectedMovie) return undefined;
    const baseKey = normalizeSearchText(selectedMovie.title);
    const curStart = new Date(selectedMovie.startTime).getTime();
    return showtimes.find(
      (s) =>
        s.id !== selectedMovie.id &&
        normalizeSearchText(s.title) === baseKey &&
        new Date(s.startTime).getTime() > curStart
    );
  }, [selectedMovie, showtimes]);

  const premieresList = useMemo(() => {
    const seen = new Set<string>();
    return filteredShows
      .filter((s) => {
        if (!s.isPremiere || seen.has(s.title)) return false;
        seen.add(s.title);
        return true;
      })
      .slice(0, 8);
  }, [filteredShows]);

  const watchlistedShows = useMemo(() => {
    const set = new Set(watchlistIds);
    return showtimes.filter((s) => set.has(s.id));
  }, [showtimes, watchlistIds]);

  const recentlyViewedShows = useMemo(() => {
    const map = new Map(showtimes.map((s) => [s.id, s]));
    return recentlyViewedIds
      .map((id) => map.get(id))
      .filter((s): s is MovieShowtime => Boolean(s));
  }, [showtimes, recentlyViewedIds]);

  const reminderList = useMemo(() => {
    return Object.values(reminders).sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }, [reminders]);

  const dayTabs = [
    { offset: 0, label: t.today },
    { offset: 1, label: t.tomorrow },
    { offset: 2, label: t.dayAfterTomorrow },
  ];

  const confidenceBadge = useMemo(() => {
    if (confidence === 'confirmed-live') {
      return { color: '#22C55E', label: t.confirmedLive };
    }
    if (confidence === 'hybrid-epg') {
      return { color: '#F59E0B', label: t.hybridEpg };
    }
    return { color: '#94A3B8', label: t.demoEpg };
  }, [confidence, t]);

  const appBg = isLightMode ? '#F1F5F9' : activeTheme.background;
  const surfaceBg = isLightMode ? '#FFFFFF' : activeTheme.surface;
  const borderCol = isLightMode ? '#E2E8F0' : activeTheme.surfaceBorder;
  const textPrimary = isLightMode ? '#0F172A' : '#FFFFFF';
  const textMuted = isLightMode ? '#64748B' : '#94A3B8';

  const taglineText =
    t.networkTaglines[selectedNetwork] || activeTheme.tagline;

  return (
    <SafeAreaView style={[styles.outerBg, { backgroundColor: appBg }]} edges={['top']}>
      <StatusBar style="light" />
      <View style={[styles.container, { backgroundColor: appBg }]}>
        {/* Animated In-App Notification Banner (hidden behind modal; modal renders its own top banner) */}
        {!selectedMovie && (
          <InAppNotificationBanner
            notification={bannerNotification}
            theme={activeTheme}
            isRTL={isRTL}
            onDismiss={() => setBannerNotification(null)}
          />
        )}
        {/* Animated Dynamic Brand Hero Header */}
        <LinearGradient
          colors={activeTheme.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroHeader}
        >
          <Animated.View
            style={[
              styles.heroRow,
              {
                flexDirection: rowDir,
                opacity: heroFade,
                transform: [{ translateY: heroSlide }],
              },
            ]}
          >
            <View
              style={[
                styles.heroLeft,
                { alignItems: isRTL ? 'flex-end' : 'flex-start' },
              ]}
            >
              <BrandLogo network={selectedNetwork} size="md" animated />
              <MarqueeText
                text={taglineText}
                isRTL={isRTL}
                style={styles.heroTagline}
                containerStyle={{ marginTop: 6 }}
              />
            </View>

            <View style={[styles.heroActions, { flexDirection: rowDir }]}>
              {/* Unified Settings ⚙️ Gear Button (Language, Dark/Light, Live-Only, Categories, Updates) */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setCategoryModalVisible(true)}
                accessibilityLabel="Open Settings"
                style={[
                  styles.settingsGearBtn,
                  { borderColor: `${activeTheme.secondary}55` },
                ]}
              >
                <Ionicons
                  name="settings-outline"
                  size={21}
                  color={activeTheme.secondary}
                />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Honest Data Confidence Strip */}
          <View style={[styles.statusStrip, { flexDirection: rowDir }]}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: confidenceBadge.color },
              ]}
            />
            <Text
              style={[styles.statusText, { textAlign: alignText }]}
              numberOfLines={1}
            >
              {t.channelsActive(visibleChannels.length)} • {confidenceBadge.label}
              {lastUpdated
                ? ` • ${t.updatedAt(formatShowTime(lastUpdated, lang))}`
                : ''}
            </Text>
          </View>
        </LinearGradient>

        {(activeTab === 'now' || activeTab === 'timeline') && (
          <>
            {/* Search Bar */}
            <View
              style={[
                styles.searchWrap,
                {
                  flexDirection: rowDir,
                  backgroundColor: surfaceBg,
                  borderColor: borderCol,
                },
              ]}
            >
              <Ionicons name="search" size={18} color={textMuted} />
              <TextInput
                value={searchInput}
                onChangeText={setSearchInput}
                placeholder={t.searchPlaceholder}
                placeholderTextColor={textMuted}
                style={[
                  styles.searchInput,
                  { color: textPrimary, textAlign: alignText },
                ]}
              />
              {searchInput.length > 0 && (
                <TouchableOpacity onPress={() => setSearchInput('')}>
                  <Ionicons name="close-circle" size={18} color={textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Network Brand Switcher */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[
                styles.pillsRow,
                { flexDirection: rowDir },
              ]}
              style={styles.pillsScroll}
            >
              {NETWORK_LIST.map((net) => {
                const active = selectedNetwork === net.id;
                const label = isRTL ? net.arabicName : net.name;
                return (
                  <TouchableOpacity
                    key={net.id}
                    activeOpacity={0.85}
                    onPress={() => handleSelectNetwork(net.id)}
                    style={[
                      styles.networkPill,
                      {
                        flexDirection: rowDir,
                        backgroundColor: active ? net.primary : surfaceBg,
                        borderColor: active ? net.secondary : borderCol,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.networkDot,
                        { backgroundColor: active ? net.onPrimary : net.primary },
                      ]}
                    />
                    <Text
                      style={[
                        styles.networkPillText,
                        { color: isLightMode ? '#1E293B' : '#E2E8F0' },
                        active && { color: net.onPrimary, fontWeight: '900' },
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Quick Discovery & Channel Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[
                styles.channelsRow,
                { flexDirection: rowDir },
              ]}
              style={styles.channelsScroll}
            >
              <TouchableOpacity
                onPress={() => setFavoritesOnly((prev) => !prev)}
                style={[
                  styles.channelChip,
                  {
                    flexDirection: rowDir,
                    borderColor: borderCol,
                    backgroundColor: surfaceBg,
                  },
                  favoritesOnly && {
                    backgroundColor: '#FBBF24',
                    borderColor: '#FBBF24',
                  },
                ]}
              >
                <Ionicons
                  name={favoritesOnly ? 'star' : 'star-outline'}
                  size={12}
                  color={favoritesOnly ? '#0B0F1A' : '#FBBF24'}
                />
                <Text
                  style={[
                    styles.channelChipText,
                    { color: textMuted },
                    favoritesOnly && { color: '#0B0F1A', fontWeight: '900' },
                  ]}
                >
                  {t.favorites}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setTonightOnly((prev) => !prev)}
                style={[
                  styles.channelChip,
                  {
                    flexDirection: rowDir,
                    borderColor: borderCol,
                    backgroundColor: surfaceBg,
                  },
                  tonightOnly && {
                    backgroundColor: '#E11D48',
                    borderColor: '#E11D48',
                  },
                ]}
              >
                <Ionicons
                  name="moon"
                  size={12}
                  color={tonightOnly ? '#FFFFFF' : '#FB7185'}
                />
                <Text
                  style={[
                    styles.channelChipText,
                    { color: textMuted },
                    tonightOnly && { color: '#FFFFFF', fontWeight: '900' },
                  ]}
                >
                  {t.tonight}
                </Text>
              </TouchableOpacity>

              {CATEGORIES.filter((c) => enabledCategories.includes(c.id)).map(
                (cat) => {
                  const active = selectedCategoryFilter === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => {
                        setSelectedCategoryFilter(active ? 'all' : cat.id);
                        setSelectedChannelId(null);
                      }}
                      style={[
                        styles.channelChip,
                        {
                          flexDirection: rowDir,
                          borderColor: borderCol,
                          backgroundColor: surfaceBg,
                        },
                        active && {
                          backgroundColor: `${cat.accentColor}2A`,
                          borderColor: cat.accentColor,
                        },
                      ]}
                    >
                      <Ionicons
                        name={cat.icon as keyof typeof Ionicons.glyphMap}
                        size={12}
                        color={cat.accentColor}
                      />
                      <Text
                        style={[
                          styles.channelChipText,
                          { color: active ? textPrimary : textMuted },
                        ]}
                      >
                        {isRTL ? cat.arabicName : cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}

              {visibleChannels.map((ch) => {
                const active = selectedChannelId === ch.id;
                return (
                  <TouchableOpacity
                    key={ch.id}
                    onPress={() => setSelectedChannelId(active ? null : ch.id)}
                    style={[
                      styles.channelChip,
                      { borderColor: borderCol, backgroundColor: surfaceBg },
                      active && {
                        backgroundColor: ch.brandBg,
                        borderColor: ch.brandBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.channelChipText,
                        { color: textMuted },
                        active && { color: ch.brandText, fontWeight: '900' },
                      ]}
                    >
                      {ch.shortName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Day Switcher for Timeline Tab */}
            {activeTab === 'timeline' && (
              <View
                style={[
                  styles.dayRow,
                  {
                    flexDirection: rowDir,
                    backgroundColor: surfaceBg,
                    borderColor: borderCol,
                  },
                ]}
              >
                {dayTabs.map((d) => {
                  const active = selectedDayOffset === d.offset;
                  return (
                    <TouchableOpacity
                      key={d.offset}
                      onPress={() => setSelectedDayOffset(d.offset)}
                      style={[
                        styles.dayBtn,
                        active && { backgroundColor: activeTheme.primary },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          { color: textMuted },
                          active && { color: activeTheme.onPrimary },
                        ]}
                      >
                        {d.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </>
        )}

        {/* Main View Switcher */}
        {activeTab === 'timeline' ? (
          <View style={{ flex: 1, marginTop: 10 }}>
            <TimelineView
              channels={
                selectedChannelId
                  ? visibleChannels.filter((c) => c.id === selectedChannelId)
                  : visibleChannels
              }
              favoriteChannelIds={favoriteChannelIds}
              showtimes={filteredShows}
              now={now}
              dayOffset={selectedDayOffset}
              lang={lang}
              theme={activeTheme}
              isLightMode={isLightMode}
              reminders={reminders}
              onSelectShow={handleOpenMovie}
              onToggleFavoriteChannel={handleToggleFavoriteChannel}
            />
          </View>
        ) : activeTab === 'categories' ? (
          <ScrollView
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            <Text
              style={[
                styles.sectionHeading,
                { color: textPrimary, textAlign: alignText },
              ]}
            >
              {t.customizeCategoriesTitle}
            </Text>
            <Text
              style={[
                styles.sectionSub,
                { color: textMuted, textAlign: alignText },
              ]}
            >
              {t.customizeCategoriesSub}
            </Text>

            {CATEGORIES.map((cat) => {
              const catChannels = CHANNELS.filter((c) => c.category === cat.id);
              const isEnabled = enabledCategories.includes(cat.id);
              const catName = isRTL ? cat.arabicName : cat.name;
              return (
                <View
                  key={cat.id}
                  style={[
                    styles.categoryCard,
                    {
                      backgroundColor: surfaceBg,
                      borderColor: isEnabled ? cat.accentColor : borderCol,
                    },
                  ]}
                >
                  <View
                    style={[styles.categoryHeader, { flexDirection: rowDir }]}
                  >
                    <View
                      style={[
                        styles.catIconBox,
                        { backgroundColor: `${cat.accentColor}26` },
                      ]}
                    >
                      <Ionicons
                        name={cat.icon as keyof typeof Ionicons.glyphMap}
                        size={24}
                        color={cat.accentColor}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.catTitle,
                          { color: textPrimary, textAlign: alignText },
                        ]}
                      >
                        {catName}
                      </Text>
                      <Text
                        style={[
                          styles.catCount,
                          { color: textMuted, textAlign: alignText },
                        ]}
                      >
                        {t.channelCount(catChannels.length)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleToggleEnabledCategory(cat.id)}
                      style={[
                        styles.togglePill,
                        {
                          backgroundColor: isEnabled
                            ? cat.accentColor
                            : borderCol,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.togglePillText,
                          { color: isEnabled ? '#0B0F1A' : textMuted },
                        ]}
                      >
                        {isEnabled ? t.enabled : t.hidden}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View
                    style={[styles.catChannelsWrap, { flexDirection: rowDir }]}
                  >
                    {catChannels.map((ch) => {
                      const isFav = favoriteChannelIds.includes(ch.id);
                      return (
                        <TouchableOpacity
                          key={ch.id}
                          onPress={() => {
                            if (!isEnabled) handleToggleEnabledCategory(cat.id);
                            setSelectedCategoryFilter(cat.id);
                            setSelectedNetwork(ch.network);
                            setSelectedChannelId(ch.id);
                            triggerBrandMotion();
                            setActiveTab('timeline');
                          }}
                          onLongPress={() => handleToggleFavoriteChannel(ch.id)}
                          style={[
                            styles.miniChannelBadge,
                            { backgroundColor: ch.brandBg },
                          ]}
                        >
                          <Text
                            style={[
                              styles.miniChannelText,
                              { color: ch.brandText },
                            ]}
                          >
                            {isFav ? '★ ' : ''}
                            {ch.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <TouchableOpacity
                    onPress={() => {
                      if (!isEnabled) handleToggleEnabledCategory(cat.id);
                      setSelectedCategoryFilter(cat.id);
                      setSelectedNetwork(
                        cat.id === 'kids'
                          ? 'kids'
                          : cat.id === 'documentaries'
                          ? 'docs'
                          : 'all'
                      );
                      setSelectedChannelId(null);
                      triggerBrandMotion();
                      setActiveTab('timeline');
                    }}
                    style={[
                      styles.openTimelineBtn,
                      {
                        flexDirection: rowDir,
                        borderColor: `${cat.accentColor}66`,
                      },
                    ]}
                  >
                    <Ionicons
                      name="git-commit-outline"
                      size={16}
                      color={cat.accentColor}
                    />
                    <Text
                      style={[
                        styles.openTimelineText,
                        { color: cat.accentColor },
                      ]}
                    >
                      {t.openCategoryTimeline(catName)}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
        ) : activeTab === 'reminders' ? (
          <ScrollView
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Reminders Section */}
            <Text
              style={[
                styles.sectionHeading,
                { color: textPrimary, textAlign: alignText, marginBottom: 10 },
              ]}
            >
              {t.myRemindersSection}
            </Text>

            {reminderList.length === 0 ? (
              <View
                style={[
                  styles.emptyCompactBox,
                  { backgroundColor: surfaceBg, borderColor: borderCol },
                ]}
              >
                <Ionicons
                  name="notifications-off-outline"
                  size={34}
                  color={textMuted}
                />
                <Text style={[styles.emptyTitle, { color: textPrimary }]}>
                  {t.noRemindersTitle}
                </Text>
                <Text style={[styles.emptySub, { color: textMuted }]}>
                  {t.noRemindersSub}
                </Text>
              </View>
            ) : (
              reminderList.map((item) => (
                <View
                  key={item.showtimeId}
                  style={[
                    styles.reminderCard,
                    {
                      flexDirection: rowDir,
                      backgroundColor: surfaceBg,
                      borderColor: borderCol,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.reminderTitle,
                        { color: textPrimary, textAlign: alignText },
                      ]}
                    >
                      {item.movieTitle}
                    </Text>
                    <Text
                      style={[
                        styles.reminderMeta,
                        { color: textMuted, textAlign: alignText },
                      ]}
                    >
                      {item.channelName} • {formatShowTime(item.startTime, lang)}
                    </Text>
                    <View
                      style={[styles.reminderTags, { flexDirection: rowDir }]}
                    >
                      <View style={styles.reminderTag}>
                        <Ionicons
                          name="notifications"
                          size={12}
                          color={activeTheme.primary}
                        />
                        <Text style={styles.reminderTagText}>
                          {t.beforeMins(item.remindMinutesBefore)}
                        </Text>
                      </View>
                      {item.calendarEventId || item.exportedIcs ? (
                        <View style={styles.reminderTag}>
                          <Ionicons name="calendar" size={12} color="#10B981" />
                          <Text style={styles.reminderTagText}>
                            {item.exportedIcs ? t.icsFileTag : t.inCalendarTag}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleCancelReminder(item.showtimeId)}
                    style={styles.deleteRemBtn}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))
            )}

            {/* Watchlist Section */}
            <Text
              style={[
                styles.sectionHeading,
                {
                  color: textPrimary,
                  textAlign: alignText,
                  marginTop: 22,
                  marginBottom: 10,
                },
              ]}
            >
              {t.myWatchlistSection}
            </Text>

            {watchlistedShows.length === 0 ? (
              <View
                style={[
                  styles.emptyCompactBox,
                  { backgroundColor: surfaceBg, borderColor: borderCol },
                ]}
              >
                <Ionicons name="bookmark-outline" size={34} color={textMuted} />
                <Text style={[styles.emptyTitle, { color: textPrimary }]}>
                  {t.noWatchlistTitle}
                </Text>
                <Text style={[styles.emptySub, { color: textMuted }]}>
                  {t.noWatchlistSub}
                </Text>
              </View>
            ) : (
              watchlistedShows.map((show, idx) => (
                <MovieCard
                  key={show.id}
                  show={show}
                  now={now}
                  index={idx}
                  lang={lang}
                  theme={activeTheme}
                  isLightMode={isLightMode}
                  reminder={reminders[show.id]}
                  isWatchlisted
                  onPress={handleOpenMovie}
                  onQuickRemind={handleQuickRemind}
                />
              ))
            )}

            {/* Recently Viewed Section */}
            {recentlyViewedShows.length > 0 && (
              <>
                <Text
                  style={[
                    styles.sectionHeading,
                    {
                      color: textPrimary,
                      textAlign: alignText,
                      marginTop: 22,
                      marginBottom: 10,
                    },
                  ]}
                >
                  {t.recentlyViewedSection}
                </Text>
                {recentlyViewedShows.map((show, idx) => (
                  <MovieCard
                    key={`recent-${show.id}`}
                    show={show}
                    now={now}
                    index={idx}
                    lang={lang}
                    theme={activeTheme}
                    isLightMode={isLightMode}
                    reminder={reminders[show.id]}
                    isWatchlisted={watchlistIds.includes(show.id)}
                    onPress={handleOpenMovie}
                    onQuickRemind={handleQuickRemind}
                  />
                ))}
              </>
            )}
          </ScrollView>
        ) : isLoading ? (
          <View style={styles.listContent}>
            {[0, 1, 2, 3].map((k) => (
              <SkeletonCard
                key={k}
                isLightMode={isLightMode}
                surfaceBg={surfaceBg}
                borderCol={borderCol}
              />
            ))}
          </View>
        ) : useChannelNowNextGrid ? (
          <FlatList
            data={channelNowNextItems}
            keyExtractor={(item) => item.channel.id}
            contentContainerStyle={styles.listContent}
            initialNumToRender={8}
            maxToRenderPerBatch={8}
            windowSize={7}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={activeTheme.primary}
              />
            }
            ListHeaderComponent={
              startingSoonList.length > 0 ? (
                <View style={styles.premieresWrap}>
                  <View
                    style={[
                      styles.premieresHeader,
                      { flexDirection: rowDir },
                    ]}
                  >
                    <Ionicons name="alarm" size={16} color={activeTheme.primary} />
                    <Text
                      style={[
                        styles.premieresHeading,
                        { color: textPrimary },
                      ]}
                    >
                      {t.startingSoonTitle}
                    </Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={[
                      styles.premieresRow,
                      { flexDirection: rowDir },
                    ]}
                  >
                    {startingSoonList.map((p) => {
                      const ch = CHANNEL_MAP[p.channelId];
                      return (
                        <TouchableOpacity
                          key={`soon-${p.id}`}
                          activeOpacity={0.85}
                          onPress={() => handleOpenMovie(p)}
                        >
                          <LinearGradient
                            colors={[p.posterColor, '#0B0F1A']}
                            style={[
                              styles.premiereCard,
                              { borderColor: ch?.accentColor ?? p.posterAccent },
                            ]}
                          >
                            <View
                              style={[
                                styles.premiereChTag,
                                { backgroundColor: ch?.brandBg ?? '#E11D48' },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.premiereChText,
                                  { color: ch?.brandText ?? '#FFFFFF' },
                                ]}
                                numberOfLines={1}
                              >
                                {ch?.shortName}
                              </Text>
                            </View>
                            <MarqueeText
                              text={p.title}
                              isRTL={/[\u0600-\u06FF]/.test(p.title)}
                              style={styles.premiereCardTitle}
                            />
                            <Text
                              style={[
                                styles.premiereCardTime,
                                { textAlign: alignText },
                              ]}
                            >
                              {formatShowTime(p.startTime, lang)}
                            </Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="film-outline" size={48} color={textMuted} />
                <Text style={[styles.emptyTitle, { color: textPrimary }]}>
                  {t.noMatchesTitle}
                </Text>
                <Text style={[styles.emptySub, { color: textMuted }]}>
                  {t.noMatchesSub}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <ChannelNowNextRow
                channel={item.channel}
                liveShow={item.liveShow}
                nextShow={item.nextShow}
                now={now}
                lang={lang}
                theme={activeTheme}
                isLightMode={isLightMode}
                isFavorite={favoriteChannelIds.includes(item.channel.id)}
                nextReminder={
                  item.nextShow ? reminders[item.nextShow.id] : undefined
                }
                onSelectShow={handleOpenMovie}
                onQuickRemind={handleQuickRemind}
                onToggleFavorite={handleToggleFavoriteChannel}
              />
            )}
          />
        ) : (
          <FlatList
            data={filteredShows}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={7}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={activeTheme.primary}
              />
            }
            ListHeaderComponent={
              startingSoonList.length > 0 ? (
                <View style={styles.premieresWrap}>
                  <View
                    style={[
                      styles.premieresHeader,
                      { flexDirection: rowDir },
                    ]}
                  >
                    <Ionicons name="alarm" size={16} color={activeTheme.primary} />
                    <Text
                      style={[
                        styles.premieresHeading,
                        { color: textPrimary },
                      ]}
                    >
                      {t.startingSoonTitle}
                    </Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={[
                      styles.premieresRow,
                      { flexDirection: rowDir },
                    ]}
                  >
                    {startingSoonList.map((p) => {
                      const ch = CHANNEL_MAP[p.channelId];
                      return (
                        <TouchableOpacity
                          key={`soon-${p.id}`}
                          activeOpacity={0.85}
                          onPress={() => handleOpenMovie(p)}
                        >
                          <LinearGradient
                            colors={[p.posterColor, '#0B0F1A']}
                            style={[
                              styles.premiereCard,
                              { borderColor: ch?.accentColor ?? p.posterAccent },
                            ]}
                          >
                            <View
                              style={[
                                styles.premiereChTag,
                                { backgroundColor: ch?.brandBg ?? '#E11D48' },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.premiereChText,
                                  { color: ch?.brandText ?? '#FFFFFF' },
                                ]}
                                numberOfLines={1}
                              >
                                {ch?.shortName}
                              </Text>
                            </View>
                            <MarqueeText
                              text={p.title}
                              isRTL={/[\u0600-\u06FF]/.test(p.title)}
                              style={styles.premiereCardTitle}
                            />
                            <Text
                              style={[
                                styles.premiereCardTime,
                                { textAlign: alignText },
                              ]}
                            >
                              {formatShowTime(p.startTime, lang)}
                            </Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="film-outline" size={48} color={textMuted} />
                <Text style={[styles.emptyTitle, { color: textPrimary }]}>
                  {t.noMatchesTitle}
                </Text>
                <Text style={[styles.emptySub, { color: textMuted }]}>
                  {t.noMatchesSub}
                </Text>
              </View>
            }
            renderItem={({ item, index }) => (
              <MovieCard
                show={item}
                now={now}
                index={index}
                lang={lang}
                theme={activeTheme}
                isLightMode={isLightMode}
                reminder={reminders[item.id]}
                isWatchlisted={watchlistIds.includes(item.id)}
                onPress={handleOpenMovie}
                onQuickRemind={handleQuickRemind}
              />
            )}
          />
        )}

        {/* Bottom Tab Bar (Safe-Area Solid above Android Back/Home bar) */}
        <View
          style={[
            styles.tabBar,
            {
              flexDirection: rowDir,
              backgroundColor: surfaceBg,
              borderTopColor: borderCol,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => setActiveTab('now')}
          >
            <Ionicons
              name={activeTab === 'now' ? 'flame' : 'flame-outline'}
              size={21}
              color={activeTab === 'now' ? activeTheme.primary : textMuted}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTab === 'now' ? activeTheme.primary : textMuted },
              ]}
            >
              {t.tabNow}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => setActiveTab('timeline')}
          >
            <Ionicons
              name={activeTab === 'timeline' ? 'time' : 'time-outline'}
              size={21}
              color={activeTab === 'timeline' ? activeTheme.primary : textMuted}
            />
            <Text
              style={[
                styles.tabLabel,
                {
                  color:
                    activeTab === 'timeline' ? activeTheme.primary : textMuted,
                },
              ]}
            >
              {t.tabTimeline}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => setActiveTab('categories')}
          >
            <Ionicons
              name={activeTab === 'categories' ? 'grid' : 'grid-outline'}
              size={21}
              color={
                activeTab === 'categories' ? activeTheme.primary : textMuted
              }
            />
            <Text
              style={[
                styles.tabLabel,
                {
                  color:
                    activeTab === 'categories'
                      ? activeTheme.primary
                      : textMuted,
                },
              ]}
            >
              {t.tabCategories}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabItem}
            onPress={() => setActiveTab('reminders')}
          >
            <View>
              <Ionicons
                name={
                  activeTab === 'reminders'
                    ? 'bookmarks'
                    : 'bookmarks-outline'
                }
                size={21}
                color={
                  activeTab === 'reminders' ? activeTheme.primary : textMuted
                }
              />
              {reminderList.length + watchlistIds.length > 0 && (
                <View
                  style={[
                    styles.badgeDot,
                    { backgroundColor: activeTheme.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeDotText,
                      { color: activeTheme.onPrimary },
                    ]}
                  >
                    {reminderList.length + watchlistIds.length}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.tabLabel,
                {
                  color:
                    activeTab === 'reminders' ? activeTheme.primary : textMuted,
                },
              ]}
            >
              {t.tabReminders}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Modals */}
        <MovieDetailModal
          show={selectedMovie}
          now={now}
          lang={lang}
          theme={activeTheme}
          isLightMode={isLightMode}
          reminder={selectedMovie ? reminders[selectedMovie.id] : undefined}
          nextRepeat={selectedMovieNextRepeat}
          isWatchlisted={
            selectedMovie ? watchlistIds.includes(selectedMovie.id) : false
          }
          bannerNotification={bannerNotification}
          onDismissBanner={() => setBannerNotification(null)}
          onClose={() => setSelectedMovie(null)}
          onToggleWatchlist={handleToggleWatchlist}
          onSetReminder={handleSetReminder}
          onCancelReminder={handleCancelReminder}
        />

        <SettingsModal
          visible={categoryModalVisible}
          lang={lang}
          isLightMode={isLightMode}
          liveOnly={liveOnly}
          enabledCategories={enabledCategories}
          theme={activeTheme}
          onToggleLanguage={handleToggleLanguage}
          onToggleLightMode={handleToggleLightMode}
          onToggleLiveOnly={toggleLiveOnly}
          onToggleCategory={handleToggleEnabledCategory}
          onClose={() => setCategoryModalVisible(false)}
        />
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MoviesGuideApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerBg: {
    flex: 1,
    alignItems: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 960,
  },
  heroHeader: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  heroRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroLeft: {
    flex: 1,
  },
  heroTagline: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
    fontWeight: '600',
  },
  heroActions: {
    alignItems: 'center',
    gap: 7,
  },
  langTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.34)',
    borderRadius: 12,
    padding: 3,
    borderWidth: 1.2,
    gap: 2,
  },
  langSegment: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9,
    minWidth: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langCharAr: {
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 17,
  },
  langCharEn: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  settingsGearBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusStrip: {
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  searchWrap: {
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
  },
  pillsScroll: {
    height: 52,
    flexGrow: 0,
    flexShrink: 0,
    marginTop: 10,
  },
  pillsRow: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    alignItems: 'center',
  },
  networkPill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    minHeight: 38,
    borderRadius: 999,
    borderWidth: 1.2,
    gap: 7,
  },
  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  networkPillText: {
    fontSize: 13,
    fontWeight: '800',
    includeFontPadding: false,
  },
  channelsScroll: {
    height: 46,
    flexGrow: 0,
    flexShrink: 0,
    marginTop: 4,
  },
  channelsRow: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    gap: 8,
    alignItems: 'center',
  },
  channelChip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    paddingVertical: 7,
    minHeight: 34,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  channelChipText: {
    fontSize: 12,
    fontWeight: '700',
    includeFontPadding: false,
  },
  dayRow: {
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
  },
  dayBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
  },
  dayText: {
    fontSize: 12,
    fontWeight: '800',
  },
  premieresWrap: {
    marginBottom: 14,
  },
  premieresHeader: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  premieresHeading: {
    fontSize: 14,
    fontWeight: '800',
  },
  premieresRow: {
    gap: 10,
  },
  premiereCard: {
    width: 146,
    height: 92,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1.2,
    justifyContent: 'space-between',
  },
  premiereChTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  premiereChText: {
    fontSize: 10,
    fontWeight: '900',
  },
  premiereCardTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  premiereCardTime: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionSub: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 14,
  },
  categoryCard: {
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1.2,
  },
  categoryHeader: {
    alignItems: 'center',
    gap: 12,
  },
  catIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  catCount: {
    fontSize: 12,
    marginTop: 2,
  },
  togglePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  togglePillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  catChannelsWrap: {
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },
  miniChannelBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  miniChannelText: {
    fontSize: 11,
    fontWeight: '800',
  },
  openTimelineBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  openTimelineText: {
    fontSize: 12,
    fontWeight: '800',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  emptyCompactBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 19,
  },
  reminderCard: {
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    gap: 12,
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  reminderMeta: {
    fontSize: 12,
    marginTop: 3,
  },
  reminderTags: {
    gap: 8,
    marginTop: 8,
  },
  reminderTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  reminderTagText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
  },
  deleteRemBtn: {
    padding: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderRadius: 10,
  },
  tabBar: {
    borderTopWidth: 1,
    paddingTop: 10,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeDot: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeDotText: {
    fontSize: 10,
    fontWeight: '900',
  },
});
