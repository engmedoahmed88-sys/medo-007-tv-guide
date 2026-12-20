import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

interface MarqueeTextProps {
  text: string;
  isRTL: boolean;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  speedPxPerSec?: number;
  pauseMs?: number;
}

/**
 * Smooth direction-aware scrolling text (Marquee).
 * Only animates when the text overflows its container width.
 * - LTR (English): scrolls smoothly to the left to reveal overflow.
 * - RTL (Arabic): scrolls smoothly to the right (natural Arabic reading flow).
 */
export const MarqueeText: React.FC<MarqueeTextProps> = ({
  text,
  isRTL,
  style,
  containerStyle,
  speedPxPerSec = 32,
  pauseMs = 1400,
}) => {
  const [containerWidth, setContainerWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const overflow = Math.max(0, textWidth - containerWidth);
  const shouldScroll = containerWidth > 0 && overflow > 3;

  useEffect(() => {
    translateX.stopAnimation();
    translateX.setValue(0);

    if (!shouldScroll) return;

    const distance = overflow + 10;
    const duration = Math.max(1200, Math.round((distance / speedPxPerSec) * 1000));
    // In LTR, text starts at left (0) and shifts left (-distance) to reveal right tail.
    // In RTL, text starts aligned right (0) and shifts right (+distance) to reveal left tail.
    const targetX = isRTL ? distance : -distance;

    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(pauseMs),
        Animated.timing(translateX, {
          toValue: targetX,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(pauseMs),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    anim.start();
    return () => anim.stop();
  }, [shouldScroll, overflow, isRTL, speedPxPerSec, pauseMs, text, translateX]);

  const onContainerLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - containerWidth) > 1) {
      setContainerWidth(w);
    }
  };

  const onTextLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - textWidth) > 1) {
      setTextWidth(w);
    }
  };

  return (
    <View
      onLayout={onContainerLayout}
      style={[
        styles.clip,
        { alignItems: isRTL ? 'flex-end' : 'flex-start' },
        containerStyle,
      ]}
    >
      {/* Hidden single-line measurer to get true unconstrained text width */}
      <View style={styles.measurerWrap} pointerEvents="none">
        <Text
          numberOfLines={1}
          onLayout={onTextLayout}
          style={[style, styles.measurerText]}
        >
          {text}
        </Text>
      </View>

      {/* Visible animated text */}
      <Animated.View
        style={{
          transform: [{ translateX }],
          width: shouldScroll ? textWidth + 12 : '100%',
        }}
      >
        <Text
          numberOfLines={1}
          style={[
            style,
            { textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {text}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
    width: '100%',
    justifyContent: 'center',
  },
  measurerWrap: {
    position: 'absolute',
    opacity: 0,
    left: 0,
    top: 0,
    flexDirection: 'row',
    width: 2000,
  },
  measurerText: {
    flexShrink: 0,
  },
});
