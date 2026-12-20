import { Ionicons } from '@expo/vector-icons';
import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppLanguage, TRANSLATIONS, translateGenre } from '../i18n/translations';
import {
  formatCountdown,
  formatShowTime,
  getLiveProgress,
} from '../services/scheduleService';
import {
  BrandTheme,
  Channel,
  MovieShowtime,
  SavedReminder,
} from '../types/schedule';
import { MarqueeText } from './MarqueeText';

interface ChannelNowNextRowProps {
  channel: Channel;
  liveShow?: MovieShowtime;
  nextShow?: MovieShowtime;
  now: Date;
  lang: AppLanguage;
  theme: BrandTheme;
  isLightMode?: boolean;
  isFavorite: boolean;
  nextReminder?: SavedReminder;
  onSelectShow: (show: MovieShowtime) => void;
  onQuickRemind: (show: MovieShowtime) => void;
  onToggleFavorite: (channelId: string) => void;
}

const ChannelNowNextRowInner: React.FC<ChannelNowNextRowProps> = ({
  channel,
  liveShow,
  nextShow,
  now,
  lang,
  theme,
  isLightMode = false,
  isFavorite,
  nextReminder,
  onSelectShow,
  onQuickRemind,
  onToggleFavorite,
}) => {
  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';
  const rowDir = isRTL ? 'row-reverse' : 'row';
  const alignText = isRTL ? 'right' : 'left';

  const cardBg = isLightMode ? '#FFFFFF' : theme.surface;
  const subCardBg = isLightMode ? '#F8FAFC' : 'rgba(0,0,0,0.28)';
  const borderCol = isLightMode ? '#E2E8F0' : theme.surfaceBorder;
  const textPrimary = isLightMode ? '#0F172A' : '#FFFFFF';
  const textMuted = isLightMode ? '#64748B' : '#94A3B8';

  const progress = liveShow ? getLiveProgress(liveShow, now) : 0;

  return (
    <View
      style={[
        styles.rowCard,
        { backgroundColor: cardBg, borderColor: borderCol },
      ]}
    >
      {/* Channel Strip Header */}
      <View style={[styles.channelHeader, { flexDirection: rowDir }]}>
        <View style={[styles.channelLeft, { flexDirection: rowDir }]}>
          <View
            style={[
              styles.channelBadge,
              { backgroundColor: channel.brandBg },
            ]}
          >
            <Text
              style={[styles.channelBadgeText, { color: channel.brandText }]}
              numberOfLines={1}
            >
              {channel.name}
            </Text>
          </View>
          <Text style={[styles.subCat, { color: textMuted }]} numberOfLines={1}>
            {channel.subCategory}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => onToggleFavorite(channel.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={isFavorite ? 'star' : 'star-outline'}
            size={18}
            color={isFavorite ? '#FBBF24' : textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* Side-by-Side LIVE NOW + UP NEXT Timeline Row (or Honest No-Source State) */}
      {!liveShow && !nextShow ? (
        <View
          style={[
            styles.noSourceBox,
            {
              flexDirection: rowDir,
              backgroundColor: subCardBg,
              borderColor: borderCol,
            },
          ]}
        >
          <Ionicons name="cloud-offline-outline" size={18} color={textMuted} />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.noSourceTitle,
                { color: textPrimary, textAlign: alignText },
              ]}
            >
              {t.noSourceAvailable}
            </Text>
            <Text
              style={[
                styles.noSourceSub,
                { color: textMuted, textAlign: alignText },
              ]}
            >
              {t.noSourceSub}
            </Text>
          </View>
        </View>
      ) : (
      <View style={[styles.dualRow, { flexDirection: rowDir }]}>
        {/* LIVE NOW Slot */}
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!liveShow}
          onPress={() => liveShow && onSelectShow(liveShow)}
          style={[
            styles.slotCard,
            {
              backgroundColor: liveShow
                ? `${channel.accentColor}1A`
                : subCardBg,
              borderColor: liveShow ? channel.accentColor : borderCol,
            },
          ]}
        >
          <View style={[styles.slotTop, { flexDirection: rowDir }]}>
            <View style={[styles.livePill, { flexDirection: rowDir }]}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillText}>{t.liveNow}</Text>
            </View>
            {liveShow ? (
              <View style={styles.ratingMini}>
                <Ionicons name="star" size={10} color="#FBBF24" />
                <Text style={[styles.ratingMiniText, { color: textMuted }]}>
                  {liveShow.rating.toFixed(1)}
                </Text>
              </View>
            ) : null}
          </View>

          {liveShow ? (
            <>
              <MarqueeText
                text={liveShow.title}
                isRTL={/[\u0600-\u06FF]/.test(liveShow.title)}
                style={[styles.showTitle, { color: textPrimary }]}
                containerStyle={{ marginTop: 6 }}
              />
              <Text
                style={[
                  styles.genreLine,
                  { color: textMuted, textAlign: alignText },
                ]}
                numberOfLines={1}
              >
                {liveShow.episodeLabel ? `${liveShow.episodeLabel} • ` : ''}
                {liveShow.genre
                  .slice(0, 2)
                  .map((g) => translateGenre(g, lang))
                  .join(' • ')}
              </Text>

              <View style={styles.progressWrap}>
                <View
                  style={[
                    styles.progressTrack,
                    {
                      backgroundColor: isLightMode
                        ? '#E2E8F0'
                        : 'rgba(255,255,255,0.14)',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(progress * 100)}%`,
                        backgroundColor: channel.accentColor,
                        alignSelf: isRTL ? 'flex-end' : 'flex-start',
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.timeFoot,
                    { color: textMuted, textAlign: alignText },
                  ]}
                >
                  {t.endsAt(formatShowTime(liveShow.endTime, lang))}
                </Text>
              </View>
            </>
          ) : (
            <Text style={[styles.emptySlot, { color: textMuted }]}>—</Text>
          )}
        </TouchableOpacity>

        {/* Connector Arrow */}
        <View style={styles.connector}>
          <Ionicons
            name={isRTL ? 'chevron-back' : 'chevron-forward'}
            size={15}
            color={textMuted}
          />
        </View>

        {/* UP NEXT Slot */}
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!nextShow}
          onPress={() => nextShow && onSelectShow(nextShow)}
          style={[
            styles.slotCard,
            {
              backgroundColor: subCardBg,
              borderColor: borderCol,
            },
          ]}
        >
          <View style={[styles.slotTop, { flexDirection: rowDir }]}>
            <View
              style={[
                styles.nextPill,
                { backgroundColor: `${theme.primary}26` },
              ]}
            >
              <Text style={[styles.nextPillText, { color: theme.primary }]}>
                {t.upNextLabel}
              </Text>
            </View>
            {nextShow ? (
              <Text style={[styles.nextStartTime, { color: textPrimary }]}>
                {formatShowTime(nextShow.startTime, lang)}
              </Text>
            ) : null}
          </View>

          {nextShow ? (
            <>
              <MarqueeText
                text={nextShow.title}
                isRTL={/[\u0600-\u06FF]/.test(nextShow.title)}
                style={[styles.showTitle, { color: textPrimary }]}
                containerStyle={{ marginTop: 6 }}
              />
              <Text
                style={[
                  styles.genreLine,
                  { color: textMuted, textAlign: alignText },
                ]}
                numberOfLines={1}
              >
                {nextShow.episodeLabel ? `${nextShow.episodeLabel} • ` : ''}
                {nextShow.genre
                  .slice(0, 2)
                  .map((g) => translateGenre(g, lang))
                  .join(' • ')}
              </Text>

              <View style={[styles.nextFooter, { flexDirection: rowDir }]}>
                <Text
                  style={[
                    styles.countdownMini,
                    { color: textMuted, textAlign: alignText },
                  ]}
                  numberOfLines={1}
                >
                  {formatCountdown(nextShow.startTime, now, lang)}
                </Text>

                <TouchableOpacity
                  onPress={() => onQuickRemind(nextShow)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={[
                    styles.bellMini,
                    {
                      borderColor: borderCol,
                      backgroundColor: isLightMode
                        ? '#FFFFFF'
                        : 'rgba(255,255,255,0.08)',
                    },
                    nextReminder && {
                      backgroundColor: theme.primary,
                      borderColor: theme.primary,
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      nextReminder ? 'notifications' : 'notifications-outline'
                    }
                    size={13}
                    color={nextReminder ? theme.onPrimary : textPrimary}
                  />
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <Text style={[styles.emptySlot, { color: textMuted }]}>—</Text>
          )}
        </TouchableOpacity>
      </View>
      )}
    </View>
  );
};

export const ChannelNowNextRow = memo(ChannelNowNextRowInner);

const styles = StyleSheet.create({
  rowCard: {
    borderRadius: 16,
    padding: 11,
    marginBottom: 12,
    borderWidth: 1,
  },
  channelHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 9,
    gap: 8,
  },
  channelLeft: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  channelBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  channelBadgeText: {
    fontSize: 11,
    fontWeight: '900',
  },
  subCat: {
    fontSize: 11,
    fontWeight: '600',
    flexShrink: 1,
  },
  dualRow: {
    alignItems: 'stretch',
    gap: 6,
  },
  slotCard: {
    flex: 1,
    borderRadius: 12,
    padding: 9,
    borderWidth: 1.1,
    justifyContent: 'space-between',
    minHeight: 102,
  },
  connector: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 14,
  },
  slotTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  livePill: {
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    gap: 4,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  livePillText: {
    color: '#EF4444',
    fontSize: 9,
    fontWeight: '900',
  },
  ratingMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingMiniText: {
    fontSize: 10,
    fontWeight: '700',
  },
  nextPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  nextPillText: {
    fontSize: 9,
    fontWeight: '900',
  },
  nextStartTime: {
    fontSize: 11,
    fontWeight: '800',
  },
  showTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  genreLine: {
    fontSize: 10,
    marginTop: 2,
  },
  progressWrap: {
    marginTop: 8,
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
  timeFoot: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '600',
  },
  nextFooter: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 6,
  },
  countdownMini: {
    fontSize: 10,
    fontWeight: '700',
    flex: 1,
  },
  bellMini: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySlot: {
    fontSize: 12,
    textAlign: 'center',
    marginVertical: 14,
  },
  noSourceBox: {
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: 10,
  },
  noSourceTitle: {
    fontSize: 12,
    fontWeight: '800',
  },
  noSourceSub: {
    fontSize: 10,
    marginTop: 2,
  },
});
