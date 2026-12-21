import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { NetworkId } from '../types/schedule';

const APP_LOGO = require('../../assets/icon.png');

interface BrandLogoProps {
  network: NetworkId;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

/**
 * Crisp, native-rendered brand emblems for beIN (Red & White), OSN, MBC, Mix & 5,
 * Kids (Spacetoon/CN), and Documentaries (NatGeo frame) with spring motion graphics.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  network,
  size = 'md',
  animated = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(animated ? 0.78 : 1)).current;
  const fadeAnim = useRef(new Animated.Value(animated ? 0 : 1)).current;

  useEffect(() => {
    if (!animated) return;
    scaleAnim.setValue(0.8);
    fadeAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 95,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [network, animated, scaleAnim, fadeAnim]);

  const scaleFactor = size === 'sm' ? 0.78 : size === 'lg' ? 1.18 : 1;

  const renderMark = () => {
    switch (network) {
      case 'bein':
        return (
          <View style={[styles.beinOuter, { transform: [{ scale: scaleFactor }] }]}>
            <View style={styles.beinWhiteBox}>
              <Text style={styles.beinBe}>be</Text>
              <Text style={styles.beinIn}>IN</Text>
            </View>
            <View style={styles.beinRedTag}>
              <Text style={styles.beinMoviesText}>MOVIES</Text>
            </View>
          </View>
        );

      case 'osn':
        return (
          <View style={[styles.osnOuter, { transform: [{ scale: scaleFactor }] }]}>
            <View style={styles.osnRing}>
              <Text style={styles.osnText}>OSN</Text>
            </View>
            <View style={styles.osnTcmPill}>
              <Text style={styles.osnTcmText}>MOVIES</Text>
            </View>
          </View>
        );

      case 'rotana':
        return (
          <View style={[styles.rotanaOuter, { transform: [{ scale: scaleFactor }] }]}>
            <View style={styles.rotanaDot} />
            <Text style={styles.rotanaText}>ROTANA</Text>
          </View>
        );

      case 'mbc':
        return (
          <View style={[styles.mbcOuter, { transform: [{ scale: scaleFactor }] }]}>
            <View style={styles.mbcCube}>
              <Text style={styles.mbcText}>mbc</Text>
            </View>
            <View style={styles.mbcSub}>
              <Text style={styles.mbcSubText}>2 • 3</Text>
            </View>
          </View>
        );

      case 'kids':
        return (
          <View style={[styles.kidsOuter, { transform: [{ scale: scaleFactor }] }]}>
            <Ionicons name="planet" size={16} color="#FACC15" />
            <Text style={styles.kidsText}>KIDS</Text>
          </View>
        );

      case 'docs':
        return (
          <View style={[styles.docsOuter, { transform: [{ scale: scaleFactor }] }]}>
            <View style={styles.natGeoFrame} />
            <Text style={styles.docsText}>DOC</Text>
          </View>
        );

      default:
        return (
          <View style={[styles.allOuter, { transform: [{ scale: scaleFactor }] }]}>
            <Image source={APP_LOGO} style={styles.medoLogoImg} />
            <View>
              <Text style={styles.medoTitle}>MEDO 007</Text>
              <Text style={styles.medoSub}>TV GUIDE</Text>
            </View>
          </View>
        );
    }
  };

  return (
    <Animated.View
      style={{
        direction: 'ltr',
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }],
      }}
    >
      {renderMark()}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  // beIN Red & White Emblem
  beinOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D90429',
    borderRadius: 10,
    padding: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  beinWhiteBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 7,
  },
  beinBe: {
    color: '#D90429',
    fontSize: 13,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  beinIn: {
    color: '#D90429',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  beinRedTag: {
    paddingHorizontal: 6,
  },
  beinMoviesText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // OSN + TCM Emblem (Lavender / Violet Purple)
  osnOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  osnRing: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
  },
  osnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  osnTcmPill: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  osnTcmText: {
    color: '#4C1D95',
    fontSize: 10,
    fontWeight: '900',
  },

  // MBC Emblem
  mbcOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    borderRadius: 10,
    padding: 3,
    borderWidth: 1.5,
    borderColor: '#FEF3C7',
  },
  mbcCube: {
    backgroundColor: '#0B0F1A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 7,
  },
  mbcText: {
    color: '#FBBF24',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  mbcSub: {
    paddingHorizontal: 6,
  },
  mbcSubText: {
    color: '#0B0F1A',
    fontSize: 11,
    fontWeight: '900',
  },

  // Mix & 5 Emblem
  mixOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 5,
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
  },
  mixText: {
    color: '#042F2E',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  fiveBadge: {
    backgroundColor: '#042F2E',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fiveText: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '900',
  },

  // Rotana Emblem (Signature Green)
  rotanaOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    gap: 5,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
  },
  rotanaDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  rotanaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // Kids Emblem
  kidsOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284C7',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    gap: 5,
    borderWidth: 1.5,
    borderColor: '#FACC15',
  },
  kidsText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // Docs Emblem (NatGeo Yellow Rectangle)
  docsOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1C0C',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 6,
    borderWidth: 1.5,
    borderColor: '#FACC15',
  },
  natGeoFrame: {
    width: 11,
    height: 16,
    borderWidth: 2.5,
    borderColor: '#FACC15',
    borderRadius: 2,
  },
  docsText: {
    color: '#FACC15',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // Default MEDO 007 Emblem
  allOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(11, 15, 26, 0.72)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 8,
    borderWidth: 1.2,
    borderColor: '#FBBF24',
  },
  medoLogoImg: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#FBBF24',
  },
  medoTitle: {
    color: '#FBBF24',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  medoSub: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
});
