import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import {
  formatHourLabel,
  formatShowTime,
  getShowtimeStatus,
} from '../services/scheduleService';
import { BrandTheme, Channel, MovieShowtime, SavedReminder } from '../types/schedule';
import { MarqueeText } from './MarqueeText';

interface TimelineViewProps {
  channels: Channel[];
  favoriteChannelIds: string[];
  showtimes: MovieShowtime[];
  now: Date;
  dayOffset: number;
  lang: AppLanguage;
  theme: BrandTheme;
  isLightMode?: boolean;
  reminders: Record<string, SavedReminder>;
  onSelectShow: (show: MovieShowtime) => void;
  onToggleFavoriteChannel: (channelId: string) => void;
}

const PIXELS_PER_HOUR = 175;
const HOURS_COUNT = 24;
const ROW_HEIGHT = 80;
const CHANNEL_COL_WIDTH = 114;

export const TimelineView: React.FC<TimelineViewProps> = ({
  channels,
  favoriteChannelIds,
  showtimes,
  now,
  dayOffset,
  lang,
  theme,
  isLightMode = false,
  reminders,
  onSelectShow,
  onToggleFavoriteChannel,
}) => {
  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';
  const rowDir = isRTL ? 'row-reverse' : 'row';

  const pulseAnim = useRef(new Animated.Value(0.45)).current;
  const hScrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  // Anchor timeline to exact 00:00 of the selected day (full 24-hour EPG)
  const timelineStart = useMemo(() => {
    const base = new Date(now);
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + dayOffset);
    return base;
  }, [now, dayOffset]);

  const timelineStartMs = timelineStart.getTime();
  const totalWidth = HOURS_COUNT * PIXELS_PER_HOUR;

  const hourMarks = useMemo(() => {
    const list: Date[] = [];
    for (let i = 0; i < HOURS_COUNT; i++) {
      list.push(new Date(timelineStartMs + i * 3600 * 1000));
    }
    return list;
  }, [timelineStartMs]);

  const nowOffsetX = useMemo(() => {
    if (dayOffset !== 0) return -1;
    const diffHours = (now.getTime() - timelineStartMs) / (3600 * 1000);
    if (diffHours < 0 || diffHours > HOURS_COUNT) return -1;
    return diffHours * PIXELS_PER_HOUR;
  }, [now, dayOffset, timelineStartMs]);

  const jumpToNow = useCallback(
    (animated: boolean = true) => {
      if (nowOffsetX >= 0 && hScrollRef.current) {
        const targetX = Math.max(0, nowOffsetX - 75);
        hScrollRef.current.scrollTo({ x: targetX, animated });
      }
    },
    [nowOffsetX]
  );

  useEffect(() => {
    if (dayOffset === 0 && nowOffsetX >= 0) {
      const timer = setTimeout(() => jumpToNow(true), 180);
      return () => clearTimeout(timer);
    }
  }, [dayOffset, nowOffsetX, jumpToNow]);

  // Preserve exact package order: MBC -> beIN 1-4 -> OSN+TCM -> Mix -> 5 Movies -> Kids -> Docs
  const orderedChannels = channels;

  const showsByChannel = useMemo(() => {
    const map: Record<string, MovieShowtime[]> = {};
    for (const s of showtimes) {
      if (!map[s.channelId]) map[s.channelId] = [];
      map[s.channelId].push(s);
    }
    return map;
  }, [showtimes]);

  const surfaceBg = isLightMode ? '#FFFFFF' : theme.surface;
  const borderCol = isLightMode ? '#E2E8F0' : theme.surfaceBorder;
  const textPrimary = isLightMode ? '#0F172A' : '#FFFFFF';
  const textSecondary = isLightMode ? '#475569' : '#CBD5E1';
  const textMuted = isLightMode ? '#64748B' : '#94A3B8';

  return (
    <View style={styles.wrapper}>
      {dayOffset === 0 && nowOffsetX >= 0 && (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => jumpToNow(true)}
          style={[
            styles.jumpNowBtn,
            {
              flexDirection: rowDir,
              backgroundColor: theme.primary,
              right: isRTL ? undefined : 16,
              left: isRTL ? 16 : undefined,
            },
          ]}
        >
          <Ionicons name="radio" size={14} color={theme.onPrimary} />
          <Text style={[styles.jumpNowText, { color: theme.onPrimary }]}>
            {t.jumpToNow}
          </Text>
        </TouchableOpacity>
      )}

      <ScrollView
        style={styles.verticalScroll}
        contentContainerStyle={{ paddingBottom: 38 }}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
      >
        <View style={[styles.gridRow, { flexDirection: rowDir }]}>
          {/* Fixed Channel Column (Right in RTL, Left in LTR!) */}
          <View
            style={[
              styles.channelColumn,
              {
                borderRightWidth: isRTL ? 0 : 1,
                borderLeftWidth: isRTL ? 1 : 0,
                borderColor: borderCol,
              },
            ]}
          >
            <View
              style={[
                styles.cornerHeader,
                {
                  flexDirection: rowDir,
                  backgroundColor: surfaceBg,
                  borderBottomColor: borderCol,
                },
              ]}
            >
              <Ionicons name="time-outline" size={14} color={theme.primary} />
              <Text style={[styles.cornerText, { color: theme.primary }]}>
                {t.hours24}
              </Text>
            </View>

            {orderedChannels.map((ch) => {
              const isFav = favoriteChannelIds.includes(ch.id);
              return (
                <View
                  key={ch.id}
                  style={[
                    styles.channelCell,
                    {
                      backgroundColor: surfaceBg,
                      borderBottomColor: borderCol,
                    },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => onToggleFavoriteChannel(ch.id)}
                    style={[
                      styles.favStarBtn,
                      {
                        right: isRTL ? undefined : 6,
                        left: isRTL ? 6 : undefined,
                      },
                    ]}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    <Ionicons
                      name={isFav ? 'star' : 'star-outline'}
                      size={13}
                      color={isFav ? '#FBBF24' : textMuted}
                    />
                  </TouchableOpacity>

                  <View
                    style={[
                      styles.channelLogoChip,
                      { backgroundColor: ch.brandBg },
                    ]}
                  >
                    <Text
                      style={[styles.channelLogoText, { color: ch.brandText }]}
                      numberOfLines={1}
                    >
                      {ch.shortName}
                    </Text>
                  </View>
                  <MarqueeText
                    text={ch.subCategory}
                    isRTL={false}
                    style={[styles.channelSub, { color: textMuted }]}
                    containerStyle={{ marginTop: 4 }}
                  />
                </View>
              );
            })}
          </View>

          {/* Horizontal Scrollable 24h Time Grid */}
          <ScrollView
            ref={hScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            <View style={{ width: totalWidth }}>
              {/* Time Ruler */}
              <View
                style={[
                  styles.rulerRow,
                  {
                    backgroundColor: surfaceBg,
                    borderBottomColor: borderCol,
                  },
                ]}
              >
                {hourMarks.map((date, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.hourSlot,
                      { borderLeftColor: borderCol },
                    ]}
                  >
                    <Text style={[styles.hourLabel, { color: textSecondary }]}>
                      {formatHourLabel(date, lang)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Channel Timeline Tracks */}
              <View style={{ position: 'relative' }}>
                {orderedChannels.map((ch) => {
                  const chShows = showsByChannel[ch.id] || [];
                  return (
                    <View
                      key={ch.id}
                      style={[
                        styles.trackRow,
                        { borderBottomColor: borderCol },
                      ]}
                    >
                      {hourMarks.map((_, idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.gridLine,
                            {
                              left: idx * PIXELS_PER_HOUR,
                              backgroundColor: `${borderCol}80`,
                            },
                          ]}
                        />
                      ))}

                      {chShows.length === 0 ? (
                        <View
                          style={[
                            styles.noSourceTrack,
                            {
                              borderColor: borderCol,
                              backgroundColor: isLightMode
                                ? '#F8FAFC'
                                : 'rgba(255,255,255,0.03)',
                            },
                          ]}
                        >
                          <Ionicons
                            name="cloud-offline-outline"
                            size={14}
                            color={textMuted}
                          />
                          <Text style={[styles.noSourceTrackText, { color: textMuted }]}>
                            {t.noSourceAvailable}
                          </Text>
                        </View>
                      ) : null}

                      {chShows.map((show) => {
                        const startMs = new Date(show.startTime).getTime();
                        const endMs = new Date(show.endTime).getTime();
                        const endTimelineMs =
                          timelineStartMs + HOURS_COUNT * 3600 * 1000;

                        if (endMs <= timelineStartMs || startMs >= endTimelineMs) {
                          return null;
                        }

                        const clampedStart = Math.max(startMs, timelineStartMs);
                        const clampedEnd = Math.min(endMs, endTimelineMs);
                        const left =
                          ((clampedStart - timelineStartMs) / (3600 * 1000)) *
                          PIXELS_PER_HOUR;
                        const width = Math.max(
                          76,
                          ((clampedEnd - clampedStart) / (3600 * 1000)) *
                            PIXELS_PER_HOUR -
                            4
                        );

                        const status = getShowtimeStatus(show, now);
                        const isLive = status === 'live';
                        const hasReminder = !!reminders[show.id];

                        const primaryTitle = show.title;
                        const secondaryTitle = show.genre.slice(0, 2).join(' • ');
                        const titleIsArabic = /[\u0600-\u06FF]/.test(primaryTitle);

                        return (
                          <TouchableOpacity
                            key={show.id}
                            activeOpacity={0.85}
                            onPress={() => onSelectShow(show)}
                            style={[
                              styles.showBlock,
                              {
                                left,
                                width,
                                backgroundColor: isLive
                                  ? `${ch.accentColor}28`
                                  : surfaceBg,
                                borderColor: isLive
                                  ? ch.accentColor
                                  : borderCol,
                              },
                            ]}
                          >
                            <View
                              style={[styles.blockTop, { flexDirection: rowDir }]}
                            >
                              <Text
                                style={[
                                  styles.blockTime,
                                  { color: textMuted },
                                  isLive && { color: ch.accentColor },
                                ]}
                                numberOfLines={1}
                              >
                                {isLive
                                  ? t.nowShort
                                  : formatShowTime(show.startTime, lang)}
                              </Text>
                              <View style={styles.blockIcons}>
                                {show.isPremiere ? (
                                  <View style={styles.premiereMini}>
                                    <Text style={styles.premiereMiniText}>
                                      {t.premiereShort}
                                    </Text>
                                  </View>
                                ) : null}
                                {hasReminder ? (
                                  <Ionicons
                                    name="notifications"
                                    size={12}
                                    color="#FBBF24"
                                  />
                                ) : null}
                              </View>
                            </View>

                            <MarqueeText
                              text={primaryTitle}
                              isRTL={titleIsArabic}
                              style={[styles.blockTitle, { color: textPrimary }]}
                            />
                            <MarqueeText
                              text={secondaryTitle}
                              isRTL={isRTL}
                              style={[styles.blockSub, { color: textSecondary }]}
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  );
                })}

                {/* Animated Live Now-Line */}
                {nowOffsetX >= 0 && (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.nowLine,
                      {
                        left: nowOffsetX,
                        opacity: pulseAnim,
                      },
                    ]}
                  >
                    <View style={styles.nowDot} />
                  </Animated.View>
                )}
              </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    position: 'relative',
  },
  jumpNowBtn: {
    position: 'absolute',
    bottom: 14,
    zIndex: 20,
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    gap: 5,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
  },
  jumpNowText: {
    fontSize: 12,
    fontWeight: '900',
  },
  verticalScroll: {
    flex: 1,
  },
  gridRow: {
    alignItems: 'flex-start',
  },
  channelColumn: {
    width: CHANNEL_COL_WIDTH,
    zIndex: 5,
  },
  cornerHeader: {
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderBottomWidth: 1,
  },
  cornerText: {
    fontSize: 11,
    fontWeight: '800',
  },
  channelCell: {
    height: ROW_HEIGHT,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    position: 'relative',
  },
  favStarBtn: {
    position: 'absolute',
    top: 5,
    zIndex: 4,
  },
  channelLogoChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    maxWidth: '94%',
    marginTop: 6,
  },
  channelLogoText: {
    fontSize: 11,
    fontWeight: '900',
  },
  channelSub: {
    fontSize: 9,
  },
  rulerRow: {
    height: 38,
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  hourSlot: {
    width: PIXELS_PER_HOUR,
    justifyContent: 'center',
    paddingLeft: 8,
    borderLeftWidth: 1,
  },
  hourLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  trackRow: {
    height: ROW_HEIGHT,
    position: 'relative',
    borderBottomWidth: 1,
  },
  gridLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  showBlock: {
    position: 'absolute',
    top: 7,
    bottom: 7,
    borderRadius: 11,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderWidth: 1.2,
    justifyContent: 'space-between',
  },
  blockTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  blockIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  premiereMini: {
    backgroundColor: '#E11D48',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  premiereMiniText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
  },
  blockTime: {
    fontSize: 10,
    fontWeight: '800',
  },
  blockTitle: {
    fontSize: 12,
    fontWeight: '800',
  },
  blockSub: {
    fontSize: 10,
  },
  nowLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#EF4444',
    zIndex: 10,
  },
  nowDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    position: 'absolute',
    top: -4,
    left: -4,
  },
  noSourceTrack: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: 14,
    bottom: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  noSourceTrackText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
