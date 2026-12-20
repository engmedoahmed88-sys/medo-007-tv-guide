import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BrandTheme } from '../types/schedule';

export interface InAppNotificationPayload {
  id: string;
  title: string;
  body: string;
  type?: 'info' | 'reminder' | 'warning';
}

interface InAppNotificationBannerProps {
  notification: InAppNotificationPayload | null;
  theme: BrandTheme;
  isRTL: boolean;
  onDismiss: () => void;
}

export const InAppNotificationBanner: React.FC<InAppNotificationBannerProps> = ({
  notification,
  theme,
  isRTL,
  onDismiss,
}) => {
  const slideY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!notification) return;

    slideY.setValue(-120);
    opacity.setValue(0);

    Animated.parallel([
      Animated.spring(slideY, {
        toValue: 0,
        friction: 7,
        tension: 85,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(slideY, {
          toValue: -120,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => onDismiss());
    }, 4200);

    return () => clearTimeout(timer);
  }, [notification, slideY, opacity, onDismiss]);

  if (!notification) return null;

  const rowDir = isRTL ? 'row-reverse' : 'row';
  const alignText = isRTL ? 'right' : 'left';
  const accent =
    notification.type === 'warning'
      ? '#EF4444'
      : notification.type === 'reminder'
      ? '#10B981'
      : theme.primary;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity,
          transform: [{ translateY: slideY }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={onDismiss}
        style={[
          styles.banner,
          {
            flexDirection: rowDir,
            backgroundColor: theme.surface,
            borderColor: accent,
          },
        ]}
      >
        <View style={[styles.iconBox, { backgroundColor: `${accent}26` }]}>
          <Ionicons
            name={
              notification.type === 'warning'
                ? 'alert-circle'
                : 'notifications'
            }
            size={20}
            color={accent}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={[styles.title, { textAlign: alignText }]}
            numberOfLines={1}
          >
            {notification.title}
          </Text>
          <Text
            style={[styles.body, { textAlign: alignText }]}
            numberOfLines={2}
          >
            {notification.body}
          </Text>
        </View>

        <Ionicons name="close" size={18} color="#94A3B8" />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    zIndex: 999,
    alignItems: 'center',
  },
  banner: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 12,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  body: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
});
