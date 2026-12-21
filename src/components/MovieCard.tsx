import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo, useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CHANNEL_MAP } from '../data/channels';
import { AppLanguage, TRANSLATIONS, translateGenre } from '../i18n/translations';
import {
  formatCountdown,
  formatShowTime,
  getLiveProgress,
  getShowtimeStatus,
} from '../services/scheduleService';
import { BrandTheme, MovieShowtime, SavedReminder } from '../types/schedule';
import { MarqueeText } from './MarqueeText';

interface MovieCardProps {
  show: MovieShowtime;
  now: Date;
  index?: number;
  lang: AppLanguage;
  theme: BrandTheme;
  isLightMode?: boolean;
  reminder?: SavedReminder;
  isWatchlisted?: boolean;
  onPress: (show: MovieShowtime) => void;
  onQuickRemind: (show: MovieShowtime) => void;
}

const MovieCardInner: React.FC<MovieCardProps> = ({
  show,
  now,
  index = 0,
  lang,
  theme,
  isLightMode = false,
  reminder,
  isWatchlisted = false,
  onPress,
  onQuickRemind,
}) => {
  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';
  const channel = CHANNEL_MAP[show.channelId];
  const status = getShowtimeStatus(show, now);
  const progress = status === 'live' ? getLiveProgress(show, now) : 0;

  const entryAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    entryAnim.setValue(0);
    Animated.timing(entryAnim, {
      toValue: 1,
      duration: 240,
      delay: Math.min(index, 6) * 30,
      useNativeDriver: true,
    }).start();
  }, [entryAnim, index, theme.id]);

  const translateY = entryAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  const cardBg = isLightMode ? '#FFFFFF' : theme.surface;
  const borderCol = isLightMode ? '#E2E8F0' : theme.surfaceBorder;
  const textPrimary = isLightMode ? '#0F172A' : '#FFFFFF';
  const textSecondary = isLightMode ? '#475569' : '#CBD5E1';
  const textMuted = isLightMode ? '#64748B' : '#94A3B8';

  const rowDir = isRTL ? 'row-reverse' : 'row';
  const alignText = isRTL ? 'right' : 'left';

  return (
    <Animated.View
      style={{
        opacity: entryAnim,
        transform: [{ translateY }],
      }}
    >
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={() => onPress(show)}
        style={[
          styles.card,
          {
            flexDirection: rowDir,
            backgroundColor: cardBg,
            borderColor: borderCol,
          },
        ]}
      >
        {/* Poster Thumbnail (Real TMDB Poster if available, else sleek cinema gradient) */}
        {show.posterUrl ? (
          <View
            style={[
              styles.posterImgWrap,
              {
                borderColor: show.posterAccent,
                marginRight: isRTL ? 0 : 12,
                marginLeft: isRTL ? 12 : 0,
              },
            ]}
          >
            <Image
              source={{ uri: show.posterUrl }}
              style={styles.posterImg}
              resizeMode="cover"
            />
            <View style={styles.posterImgBadge}>
              <Ionicons name="star" size={10} color="#FBBF24" />
              <Text style={styles.ratingText}>{show.rating.toFixed(1)}</Text>
            </View>
          </View>
        ) : (
          <LinearGradient
            colors={[show.posterColor, '#0B0F1A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.poster,
              {
                borderColor: show.posterAccent,
                marginRight: isRTL ? 0 : 12,
                marginLeft: isRTL ? 12 : 0,
              },
            ]}
          >
            <View style={[styles.posterTopRow, { flexDirection: rowDir }]}>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={10} color="#FBBF24" />
                <Text style={styles.ratingText}>{show.rating.toFixed(1)}</Text>
              </View>
              {show.isPremiere ? (
                <View style={styles.premierePill}>
                  <Text style={styles.premierePillText}>{t.premiereShort}</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.posterInitials} numberOfLines={2}>
              {show.title}
            </Text>

            <View style={[styles.posterBottomRow, { flexDirection: rowDir }]}>
              <Text style={styles.posterYear}>{show.year}</Text>
              {isWatchlisted ? (
                <Ionicons name="bookmark" size={12} color="#FBBF24" />
              ) : null}
            </View>
          </LinearGradient>
        )}

        {/* Info Body */}
        <View style={styles.body}>
          <View style={[styles.topRow, { flexDirection: rowDir }]}>
            <View
              style={[
                styles.channelBadge,
                { backgroundColor: channel?.brandBg ?? theme.primary },
              ]}
            >
              <Text
                style={[
                  styles.channelText,
                  { color: channel?.brandText ?? '#FFFFFF' },
                ]}
                numberOfLines={1}
              >
                {channel?.name ?? show.channelId}
              </Text>
            </View>

            {status === 'live' ? (
              <View style={[styles.liveBadge, { flexDirection: rowDir }]}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>{t.liveNow}</Text>
              </View>
            ) : (
              <Text style={[styles.timeText, { color: textPrimary }]}>
                {formatShowTime(show.startTime, lang)}
              </Text>
            )}
          </View>

          <MarqueeText
            text={show.title}
            isRTL={/[\u0600-\u06FF]/.test(show.title)}
            style={[styles.title, { color: textPrimary }]}
            containerStyle={{ marginTop: 5 }}
          />
          <MarqueeText
            text={show.director}
            isRTL={/[\u0600-\u06FF]/.test(show.director)}
            style={[styles.arabicTitle, { color: textSecondary }]}
            containerStyle={{ marginTop: 1 }}
          />

          <View style={styles.metaRow}>
            <Text
              style={[
                styles.metaText,
                { color: textMuted, textAlign: alignText },
              ]}
              numberOfLines={1}
            >
              {show.episodeLabel ? `${show.episodeLabel} • ` : ''}
              {show.genre
                .slice(0, 2)
                .map((g) => translateGenre(g, lang))
                .join(' • ')}{' '}
              • {show.durationMinutes} {t.minutesUnit}
            </Text>
          </View>

          {/* Bottom Row */}
          <View style={[styles.bottomRow, { flexDirection: rowDir }]}>
            {status === 'live' ? (
              <View style={styles.progressContainer}>
                <View
                  style={[
                    styles.progressTrack,
                    {
                      backgroundColor: isLightMode
                        ? '#E2E8F0'
                        : 'rgba(255,255,255,0.12)',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(progress * 100)}%`,
                        backgroundColor: theme.primary,
                        alignSelf: isRTL ? 'flex-end' : 'flex-start',
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.progressLabel,
                    { color: textMuted, textAlign: alignText },
                  ]}
                >
                  {t.endsAt(formatShowTime(show.endTime, lang))}
                </Text>
              </View>
            ) : (
              <View style={[styles.countdownRow, { flexDirection: rowDir }]}>
                <Ionicons name="time-outline" size={14} color={textMuted} />
                <Text style={[styles.countdownText, { color: textMuted }]}>
                  {formatCountdown(show.startTime, now, lang)}
                </Text>
              </View>
            )}

            {status === 'upcoming' && (
              <TouchableOpacity
                onPress={() => onQuickRemind(show)}
                style={[
                  styles.remindBtn,
                  {
                    borderColor: borderCol,
                    backgroundColor: isLightMode
                      ? '#F1F5F9'
                      : 'rgba(255,255,255,0.08)',
                  },
                  reminder && {
                    backgroundColor: theme.primary,
                    borderColor: theme.primary,
                  },
                ]}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={reminder ? 'notifications' : 'notifications-outline'}
                  size={15}
                  color={reminder ? theme.onPrimary : textPrimary}
                />
                {reminder?.calendarEventId || reminder?.exportedIcs ? (
                  <Ionicons
                    name="calendar"
                    size={13}
                    color={theme.onPrimary}
                    style={{ marginLeft: 3 }}
                  />
                ) : null}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export const MovieCard = memo(MovieCardInner);

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  poster: {
    width: 84,
    height: 120,
    borderRadius: 12,
    padding: 7,
    justifyContent: 'space-between',
    borderWidth: 1.2,
  },
  posterImgWrap: {
    width: 84,
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1.2,
    position: 'relative',
  },
  posterImg: {
    width: '100%',
    height: '100%',
  },
  posterImgBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 7,
    gap: 2,
  },
  posterTopRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 3,
  },
  posterBottomRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.68)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 7,
    gap: 2,
  },
  ratingText: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '700',
  },
  premierePill: {
    backgroundColor: '#E11D48',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
  },
  premierePillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  posterInitials: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 14,
  },
  posterYear: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  channelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    maxWidth: '65%',
  },
  channelText: {
    fontSize: 11,
    fontWeight: '900',
  },
  liveBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.22)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  liveText: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: '800',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 5,
  },
  arabicTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  metaRow: {
    marginTop: 4,
  },
  metaText: {
    fontSize: 11,
  },
  bottomRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 10,
  },
  progressContainer: {
    flex: 1,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressLabel: {
    fontSize: 10,
    marginTop: 4,
  },
  countdownRow: {
    alignItems: 'center',
    gap: 5,
  },
  countdownText: {
    fontSize: 12,
    fontWeight: '600',
  },
  remindBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
});
