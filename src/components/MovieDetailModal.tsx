import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CHANNEL_MAP } from '../data/channels';
import { AppLanguage, TRANSLATIONS, translateGenre } from '../i18n/translations';
import { REMIND_MINUTES_BEFORE } from '../services/reminderService';
import { formatShowTime, getShowtimeStatus } from '../services/scheduleService';
import { BrandTheme, MovieShowtime, SavedReminder } from '../types/schedule';
import {
  InAppNotificationBanner,
  InAppNotificationPayload,
} from './InAppNotificationBanner';

interface MovieDetailModalProps {
  show: MovieShowtime | null;
  now: Date;
  lang: AppLanguage;
  theme: BrandTheme;
  isLightMode?: boolean;
  reminder?: SavedReminder;
  nextRepeat?: MovieShowtime;
  isWatchlisted: boolean;
  bannerNotification?: InAppNotificationPayload | null;
  onDismissBanner?: () => void;
  onClose: () => void;
  onToggleWatchlist: (show: MovieShowtime) => void;
  onSetReminder: (show: MovieShowtime) => void;
  onCancelReminder: (showtimeId: string) => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  show,
  now,
  lang,
  theme,
  isLightMode = false,
  reminder,
  nextRepeat,
  isWatchlisted,
  bannerNotification,
  onDismissBanner,
  onClose,
  onToggleWatchlist,
  onSetReminder,
  onCancelReminder,
}) => {
  if (!show) return null;

  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';
  const rowDir = isRTL ? 'row-reverse' : 'row';
  const alignText = isRTL ? 'right' : 'left';

  const channel = CHANNEL_MAP[show.channelId];
  const status = getShowtimeStatus(show, now);
  const isWeb = Platform.OS === 'web';

  const sheetBg = isLightMode ? '#FFFFFF' : theme.surface;
  const cardBg = isLightMode ? '#F1F5F9' : theme.background;
  const borderCol = isLightMode ? '#E2E8F0' : theme.surfaceBorder;
  const textPrimary = isLightMode ? '#0F172A' : '#F8FAFC';
  const textBody = isLightMode ? '#334155' : '#CBD5E1';
  const textMuted = isLightMode ? '#64748B' : '#94A3B8';

  const suffix = reminder?.calendarEventId
    ? t.addedToCalendarSuffix
    : reminder?.exportedIcs
    ? t.exportedIcsSuffix
    : '';

  return (
    <Modal
      visible={!!show}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        {bannerNotification && onDismissBanner ? (
          <InAppNotificationBanner
            notification={bannerNotification}
            theme={theme}
            isRTL={isRTL}
            onDismiss={onDismissBanner}
          />
        ) : null}
        <View style={[styles.sheet, { backgroundColor: sheetBg }]}>
          <LinearGradient
            colors={[theme.heroGradient[0], show.posterColor, sheetBg]}
            style={styles.headerBanner}
          >
            <View style={[styles.bannerTopBar, { flexDirection: rowDir }]}>
              <TouchableOpacity
                onPress={() => onToggleWatchlist(show)}
                style={[
                  styles.watchlistChip,
                  { flexDirection: rowDir },
                  isWatchlisted && { backgroundColor: '#FBBF24' },
                ]}
              >
                <Ionicons
                  name={isWatchlisted ? 'bookmark' : 'bookmark-outline'}
                  size={15}
                  color={isWatchlisted ? '#0B0F1A' : '#F8FAFC'}
                />
                <Text
                  style={[
                    styles.watchlistText,
                    isWatchlisted && { color: '#0B0F1A' },
                  ]}
                >
                  {isWatchlisted ? t.inWatchlist : t.addToWatchlist}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#F8FAFC" />
              </TouchableOpacity>
            </View>

            <View style={[styles.badgeLine, { flexDirection: rowDir }]}>
              <View
                style={[
                  styles.channelPill,
                  { backgroundColor: channel?.brandBg ?? theme.primary },
                ]}
              >
                <Text
                  style={[
                    styles.channelPillText,
                    { color: channel?.brandText ?? theme.onPrimary },
                  ]}
                >
                  {channel?.name ?? show.channelId}
                </Text>
              </View>

              {show.isPremiere ? (
                <View style={[styles.premiereBadge, { flexDirection: rowDir }]}>
                  <Ionicons name="sparkles" size={11} color="#FFFFFF" />
                  <Text style={styles.premiereText}>{t.premiereBadge}</Text>
                </View>
              ) : null}

              {show.isRepeat ? (
                <View style={styles.repeatBadge}>
                  <Text style={styles.repeatText}>{t.repeatBadge}</Text>
                </View>
              ) : null}

              {show.episodeLabel ? (
                <View style={styles.repeatBadge}>
                  <Text style={styles.repeatText}>{show.episodeLabel}</Text>
                </View>
              ) : null}
            </View>

            <Text style={[styles.title, { textAlign: alignText }]}>
              {show.title}
            </Text>

            <View style={[styles.statsRow, { flexDirection: rowDir }]}>
              <View style={styles.statChip}>
                <Ionicons name="star" size={14} color="#FBBF24" />
                <Text style={styles.statText}>{show.rating.toFixed(1)}</Text>
              </View>
              <View style={styles.statChip}>
                <Text style={styles.statText}>{show.year}</Text>
              </View>
              <View style={styles.statChip}>
                <Text style={styles.statText}>
                  {show.durationMinutes} {t.minutesUnit}
                </Text>
              </View>
              <View style={styles.statChip}>
                <Text style={styles.statText}>{show.ageRating}</Text>
              </View>
            </View>
          </LinearGradient>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Showtime Box */}
            <View
              style={[
                styles.timeCard,
                {
                  flexDirection: rowDir,
                  backgroundColor: cardBg,
                  borderColor: borderCol,
                },
              ]}
            >
              <Ionicons name="tv-outline" size={20} color={theme.primary} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.timeCardLabel,
                    { color: textMuted, textAlign: alignText },
                  ]}
                >
                  {t.showtimeLabel}
                </Text>
                <Text
                  style={[
                    styles.timeCardValue,
                    { color: textPrimary, textAlign: alignText },
                  ]}
                >
                  {formatShowTime(show.startTime, lang)} —{' '}
                  {formatShowTime(show.endTime, lang)}
                </Text>
              </View>
              {status === 'live' ? (
                <View style={styles.liveTag}>
                  <Text style={styles.liveTagText}>{t.liveNow}</Text>
                </View>
              ) : null}
            </View>

            {/* Next Repeat Airing (if found in schedule) */}
            {nextRepeat ? (
              <View
                style={[
                  styles.repeatCard,
                  {
                    flexDirection: rowDir,
                    backgroundColor: cardBg,
                    borderColor: `${theme.primary}55`,
                  },
                ]}
              >
                <Ionicons name="repeat" size={18} color={theme.primary} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.timeCardLabel,
                      { color: textMuted, textAlign: alignText },
                    ]}
                  >
                    {t.nextRepeatTitle}
                  </Text>
                  <Text
                    style={[
                      styles.timeCardValue,
                      { color: textPrimary, textAlign: alignText, fontSize: 13 },
                    ]}
                  >
                    {CHANNEL_MAP[nextRepeat.channelId]?.name ?? nextRepeat.channelId} •{' '}
                    {formatShowTime(nextRepeat.startTime, lang)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => onSetReminder(nextRepeat)}
                  style={[
                    styles.repeatRemindBtn,
                    { backgroundColor: theme.primary },
                  ]}
                >
                  <Ionicons
                    name="notifications"
                    size={15}
                    color={theme.onPrimary}
                  />
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Genres */}
            <View style={[styles.genreRow, { flexDirection: rowDir }]}>
              {show.genre.map((g) => (
                <View
                  key={g}
                  style={[
                    styles.genreChip,
                    { backgroundColor: cardBg, borderColor: borderCol },
                  ]}
                >
                  <Text style={[styles.genreText, { color: textBody }]}>
                    {translateGenre(g, lang)}
                  </Text>
                </View>
              ))}
            </View>

            {/* Synopsis */}
            <Text
              style={[
                styles.sectionTitle,
                { color: textPrimary, textAlign: alignText },
              ]}
            >
              {t.synopsisTitle}
            </Text>
            <Text
              style={[styles.synopsis, { color: textBody, textAlign: alignText }]}
            >
              {show.synopsis}
            </Text>

            {/* Director & Cast */}
            <Text
              style={[
                styles.sectionTitle,
                { color: textPrimary, textAlign: alignText },
              ]}
            >
              {t.castAndDirectorTitle}
            </Text>
            <Text
              style={[
                styles.metaDetail,
                { color: textMuted, textAlign: alignText },
              ]}
            >
              {t.directorLabel}: {show.director}
            </Text>
            <Text
              style={[
                styles.metaDetail,
                { color: textMuted, textAlign: alignText },
              ]}
            >
              {t.castLabel}: {show.cast.join(isRTL ? '، ' : ', ')}
            </Text>

            {/* Reminder & Calendar Actions */}
            {status === 'upcoming' ? (
              <View style={styles.actionsBox}>
                {reminder ? (
                  <View style={styles.activeReminderBox}>
                    <View
                      style={[
                        styles.activeReminderHeader,
                        { flexDirection: rowDir },
                      ]}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#10B981"
                      />
                      <Text
                        style={[
                          styles.activeReminderText,
                          { textAlign: alignText },
                        ]}
                      >
                        {t.reminderActiveText(REMIND_MINUTES_BEFORE, suffix)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.cancelBtn, { flexDirection: rowDir }]}
                      onPress={() => onCancelReminder(show.id)}
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                      <Text style={styles.cancelBtnText}>
                        {t.cancelReminderBtn}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.primaryBtn,
                      { flexDirection: rowDir, backgroundColor: theme.primary },
                    ]}
                    onPress={() => onSetReminder(show)}
                  >
                    <Ionicons
                      name="notifications"
                      size={19}
                      color={theme.onPrimary}
                    />
                    <Text
                      style={[
                        styles.primaryBtnText,
                        { color: theme.onPrimary },
                      ]}
                    >
                      {t.dualReminderBtn}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View
                style={[
                  styles.infoNote,
                  {
                    flexDirection: rowDir,
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                  },
                ]}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={18}
                  color={textMuted}
                />
                <Text
                  style={[
                    styles.infoNoteText,
                    { color: textMuted, textAlign: alignText },
                  ]}
                >
                  {status === 'live' ? t.currentlyAiringNote : t.endedNote}
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.74)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 680,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  headerBanner: {
    padding: 20,
    paddingTop: 18,
  },
  bannerTopBar: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  watchlistChip: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.38)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 5,
  },
  watchlistText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '800',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLine: {
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  channelPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  channelPillText: {
    fontSize: 12,
    fontWeight: '900',
  },
  premiereBadge: {
    alignItems: 'center',
    backgroundColor: '#E11D48',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  premiereText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  repeatBadge: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  repeatText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 10,
  },
  arabicTitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    marginTop: 2,
  },
  statsRow: {
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  statText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    padding: 20,
  },
  timeCard: {
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  repeatCard: {
    alignItems: 'center',
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
    gap: 10,
    borderWidth: 1.2,
  },
  repeatRemindBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeCardLabel: {
    fontSize: 11,
  },
  timeCardValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  liveTag: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  liveTagText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '800',
  },
  genreRow: {
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  genreChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  genreText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 18,
    marginBottom: 6,
  },
  synopsis: {
    fontSize: 14,
    lineHeight: 22,
  },
  metaDetail: {
    fontSize: 13,
    marginBottom: 4,
  },
  actionsBox: {
    marginTop: 22,
    marginBottom: 28,
    gap: 10,
  },
  primaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '900',
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 14,
    gap: 8,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  activeReminderBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    gap: 12,
  },
  activeReminderHeader: {
    alignItems: 'center',
    gap: 8,
  },
  activeReminderText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  cancelBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  cancelBtnText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '700',
  },
  infoNote: {
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    marginBottom: 28,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoNoteText: {
    fontSize: 13,
    flex: 1,
  },
});
