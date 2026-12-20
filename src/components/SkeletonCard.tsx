import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

interface SkeletonCardProps {
  isLightMode?: boolean;
  surfaceBg: string;
  borderCol: string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  isLightMode = false,
  surfaceBg,
  borderCol,
}) => {
  const shimmer = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 0.8,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [shimmer]);

  const blockColor = isLightMode ? '#E2E8F0' : 'rgba(255,255,255,0.09)';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: surfaceBg, borderColor: borderCol },
      ]}
    >
      <Animated.View
        style={[
          styles.poster,
          { backgroundColor: blockColor, opacity: shimmer },
        ]}
      />
      <View style={styles.body}>
        <Animated.View
          style={[
            styles.lineSm,
            { backgroundColor: blockColor, opacity: shimmer },
          ]}
        />
        <Animated.View
          style={[
            styles.lineLg,
            { backgroundColor: blockColor, opacity: shimmer },
          ]}
        />
        <Animated.View
          style={[
            styles.lineMd,
            { backgroundColor: blockColor, opacity: shimmer },
          ]}
        />
        <Animated.View
          style={[
            styles.lineBar,
            { backgroundColor: blockColor, opacity: shimmer },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    gap: 12,
  },
  poster: {
    width: 84,
    height: 118,
    borderRadius: 12,
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  lineSm: {
    height: 14,
    width: '45%',
    borderRadius: 6,
  },
  lineLg: {
    height: 18,
    width: '82%',
    borderRadius: 6,
  },
  lineMd: {
    height: 13,
    width: '62%',
    borderRadius: 6,
  },
  lineBar: {
    height: 10,
    width: '90%',
    borderRadius: 5,
  },
});
