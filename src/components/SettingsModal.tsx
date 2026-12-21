import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CATEGORIES, CHANNELS } from '../data/channels';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import { BrandTheme, CategoryId } from '../types/schedule';

const CURRENT_APP_VERSION = '2.0.0';
const GITHUB_RELEASES_API =
  'https://api.github.com/repos/engmedoahmed88-sys/medo-007-tv-guide/releases/latest';

interface SettingsModalProps {
  visible: boolean;
  lang: AppLanguage;
  isLightMode: boolean;
  liveOnly: boolean;
  enabledCategories: CategoryId[];
  theme: BrandTheme;
  onToggleLanguage: () => void;
  onToggleLightMode: () => void;
  onToggleLiveOnly: () => void;
  onToggleCategory: (cat: CategoryId) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  lang,
  isLightMode,
  liveOnly,
  enabledCategories,
  theme,
  onToggleLanguage,
  onToggleLightMode,
  onToggleLiveOnly,
  onToggleCategory,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';
  const rowDir = isRTL ? 'row-reverse' : 'row';
  const alignText = isRTL ? 'right' : 'left';

  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<{
    text: string;
    url?: string;
  } | null>(null);

  const cardBg = isLightMode ? '#FFFFFF' : theme.surface;
  const subBg = isLightMode ? '#F1F5F9' : 'rgba(0,0,0,0.28)';
  const borderCol = isLightMode ? '#E2E8F0' : theme.surfaceBorder;
  const textPrimary = isLightMode ? '#0F172A' : '#FFFFFF';
  const textMuted = isLightMode ? '#64748B' : '#94A3B8';

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateStatus(null);
    try {
      const res = await fetch(GITHUB_RELEASES_API);
      if (!res.ok) {
        setUpdateStatus({ text: t.upToDateMsg });
      } else {
        const data = (await res.json()) as {
          tag_name?: string;
          html_url?: string;
        };
        const latest = (data.tag_name || '').replace(/^v/i, '');
        if (latest && latest !== CURRENT_APP_VERSION) {
          setUpdateStatus({
            text: t.newUpdateAvailable(data.tag_name || latest),
            url: data.html_url,
          });
        } else {
          setUpdateStatus({ text: t.upToDateMsg });
        }
      }
    } catch {
      setUpdateStatus({ text: t.upToDateMsg });
    } finally {
      setCheckingUpdate(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: cardBg, borderColor: borderCol },
          ]}
        >
          <View style={[styles.header, { flexDirection: rowDir }]}>
            <View style={[styles.headerTitleRow, { flexDirection: rowDir }]}>
              <Ionicons name="settings" size={20} color={theme.primary} />
              <Text style={[styles.title, { color: textPrimary }]}>
                {t.settingsTitle}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* 1. Language Toggle (ع | EN) */}
            <View
              style={[
                styles.settingRow,
                { flexDirection: rowDir, backgroundColor: subBg, borderColor: borderCol },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.rowLabel,
                    { color: textPrimary, textAlign: alignText },
                  ]}
                >
                  {t.languageLabel}
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onToggleLanguage}
                style={[styles.segmented, { borderColor: borderCol }]}
              >
                <View
                  style={[
                    styles.segItem,
                    lang === 'ar' && { backgroundColor: theme.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      { color: lang === 'ar' ? theme.onPrimary : textMuted },
                    ]}
                  >
                    ع
                  </Text>
                </View>
                <View
                  style={[
                    styles.segItem,
                    lang === 'en' && { backgroundColor: theme.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      { color: lang === 'en' ? theme.onPrimary : textMuted },
                    ]}
                  >
                    EN
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* 2. Appearance (Dark / Light) */}
            <View
              style={[
                styles.settingRow,
                { flexDirection: rowDir, backgroundColor: subBg, borderColor: borderCol },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.rowLabel,
                    { color: textPrimary, textAlign: alignText },
                  ]}
                >
                  {t.appearanceLabel}
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onToggleLightMode}
                style={[styles.segmented, { borderColor: borderCol }]}
              >
                <View
                  style={[
                    styles.segItem,
                    !isLightMode && { backgroundColor: theme.primary },
                  ]}
                >
                  <Ionicons
                    name="moon"
                    size={13}
                    color={!isLightMode ? theme.onPrimary : textMuted}
                  />
                  <Text
                    style={[
                      styles.segText,
                      { color: !isLightMode ? theme.onPrimary : textMuted },
                    ]}
                  >
                    {t.darkMode}
                  </Text>
                </View>
                <View
                  style={[
                    styles.segItem,
                    isLightMode && { backgroundColor: theme.primary },
                  ]}
                >
                  <Ionicons
                    name="sunny"
                    size={13}
                    color={isLightMode ? theme.onPrimary : textMuted}
                  />
                  <Text
                    style={[
                      styles.segText,
                      { color: isLightMode ? theme.onPrimary : textMuted },
                    ]}
                  >
                    {t.lightMode}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* 3. Live Channels Only Switch */}
            <View
              style={[
                styles.settingRow,
                { flexDirection: rowDir, backgroundColor: subBg, borderColor: borderCol },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.rowLabel,
                    { color: textPrimary, textAlign: alignText },
                  ]}
                >
                  {t.liveOnlyLabel}
                </Text>
                <Text
                  style={[
                    styles.rowSub,
                    { color: textMuted, textAlign: alignText },
                  ]}
                >
                  {t.liveOnlySub}
                </Text>
              </View>
              <Switch
                value={liveOnly}
                onValueChange={onToggleLiveOnly}
                trackColor={{ false: '#334155', true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* 4. Categories */}
            <Text
              style={[
                styles.sectionLabel,
                { color: textPrimary, textAlign: alignText },
              ]}
            >
              {t.categoryModalTitle}
            </Text>
            <View style={styles.catList}>
              {CATEGORIES.map((cat) => {
                const active = enabledCategories.includes(cat.id);
                const count = CHANNELS.filter((c) => c.category === cat.id).length;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    activeOpacity={0.85}
                    onPress={() => onToggleCategory(cat.id)}
                    style={[
                      styles.catItem,
                      {
                        flexDirection: rowDir,
                        borderColor: active ? cat.accentColor : borderCol,
                        backgroundColor: active
                          ? `${cat.accentColor}1E`
                          : subBg,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={cat.accentColor}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.catTitle,
                          { color: textPrimary, textAlign: alignText },
                        ]}
                      >
                        {isRTL ? cat.arabicName : cat.name} ({t.channelCount(count)})
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={active ? cat.accentColor : textMuted}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 5. In-App Update Checker */}
            <TouchableOpacity
              onPress={handleCheckUpdate}
              disabled={checkingUpdate}
              style={[
                styles.updateBtn,
                { flexDirection: rowDir, backgroundColor: subBg, borderColor: borderCol },
              ]}
            >
              {checkingUpdate ? (
                <ActivityIndicator size="small" color={theme.primary} />
              ) : (
                <Ionicons
                  name="cloud-download-outline"
                  size={18}
                  color={theme.primary}
                />
              )}
              <Text style={[styles.updateBtnText, { color: textPrimary }]}>
                {t.checkUpdateBtn}
              </Text>
            </TouchableOpacity>

            {updateStatus ? (
              <TouchableOpacity
                disabled={!updateStatus.url}
                onPress={() =>
                  updateStatus.url && Linking.openURL(updateStatus.url)
                }
                style={styles.updateResult}
              >
                <Text
                  style={[
                    styles.updateResultText,
                    { color: updateStatus.url ? theme.primary : '#10B981' },
                  ]}
                >
                  {updateStatus.text}
                </Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              onPress={onClose}
              style={[styles.doneBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.doneText, { color: theme.onPrimary }]}>
                {t.saveAndApply}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '88%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    borderWidth: 1,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTitleRow: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
  },
  closeBtn: {
    padding: 4,
  },
  settingRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  rowSub: {
    fontSize: 11,
    marginTop: 2,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 2,
    gap: 2,
  },
  segItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  segText: {
    fontSize: 12,
    fontWeight: '800',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 8,
  },
  catList: {
    gap: 8,
  },
  catItem: {
    alignItems: 'center',
    padding: 11,
    borderRadius: 12,
    borderWidth: 1.2,
    gap: 10,
  },
  catTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  updateBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 14,
    gap: 8,
  },
  updateBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  updateResult: {
    marginTop: 8,
    alignItems: 'center',
  },
  updateResultText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  doneBtn: {
    marginTop: 16,
    marginBottom: 10,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  doneText: {
    fontSize: 14,
    fontWeight: '900',
  },
});
