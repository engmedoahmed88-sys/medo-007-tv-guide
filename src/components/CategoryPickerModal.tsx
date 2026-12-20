import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CATEGORIES, CHANNELS } from '../data/channels';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import { BrandTheme, CategoryId } from '../types/schedule';

interface CategoryPickerModalProps {
  visible: boolean;
  lang: AppLanguage;
  enabledCategories: CategoryId[];
  theme: BrandTheme;
  isLightMode?: boolean;
  onToggleCategory: (cat: CategoryId) => void;
  onClose: () => void;
}

export const CategoryPickerModal: React.FC<CategoryPickerModalProps> = ({
  visible,
  lang,
  enabledCategories,
  theme,
  isLightMode = false,
  onToggleCategory,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';
  const rowDir = isRTL ? 'row-reverse' : 'row';
  const alignText = isRTL ? 'right' : 'left';

  const cardBg = isLightMode ? '#FFFFFF' : theme.surface;
  const borderCol = isLightMode ? '#E2E8F0' : theme.surfaceBorder;
  const textPrimary = isLightMode ? '#0F172A' : '#FFFFFF';
  const textMuted = isLightMode ? '#64748B' : '#94A3B8';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: cardBg,
              borderColor: borderCol,
            },
          ]}
        >
          <View style={[styles.header, { flexDirection: rowDir }]}>
            <Text style={[styles.title, { color: textPrimary }]}>
              {t.categoryModalTitle}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={textPrimary} />
            </TouchableOpacity>
          </View>

          <Text
            style={[styles.subtitle, { color: textMuted, textAlign: alignText }]}
          >
            {t.categoryModalSub}
          </Text>

          <View style={styles.list}>
            {CATEGORIES.map((cat) => {
              const active = enabledCategories.includes(cat.id);
              const count = CHANNELS.filter((c) => c.category === cat.id).length;
              const catLabel = isRTL ? cat.arabicName : cat.name;
              return (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.85}
                  onPress={() => onToggleCategory(cat.id)}
                  style={[
                    styles.item,
                    {
                      flexDirection: rowDir,
                      borderColor: active ? cat.accentColor : borderCol,
                      backgroundColor: active
                        ? `${cat.accentColor}1E`
                        : isLightMode
                        ? '#F8FAFC'
                        : 'rgba(0,0,0,0.22)',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: `${cat.accentColor}26` },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={cat.accentColor}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.itemTitle,
                        { color: textPrimary, textAlign: alignText },
                      ]}
                    >
                      {catLabel} ({t.channelCount(count)})
                    </Text>
                    <Text
                      style={[
                        styles.itemDesc,
                        { color: textMuted, textAlign: alignText },
                      ]}
                      numberOfLines={2}
                    >
                      {cat.description}
                    </Text>
                  </View>

                  <Ionicons
                    name={active ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={active ? cat.accentColor : textMuted}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            onPress={onClose}
            style={[styles.doneBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.doneText, { color: theme.onPrimary }]}>
              {t.saveAndApply}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 6,
    marginBottom: 14,
  },
  list: {
    gap: 10,
  },
  item: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.4,
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  itemDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  doneBtn: {
    marginTop: 18,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  doneText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
