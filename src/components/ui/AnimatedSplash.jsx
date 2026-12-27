import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { Logo } from './Logo';
import { colors } from '../../theme/colors';

// Keep the native splash up until the animated opening can take over.
SplashScreen.preventAutoHideAsync().catch(() => {});

/**
 * App opening animation: native splash hands off to the FilePilot logo
 * scaling/fading in with the wordmark, then the whole overlay fades out
 * into the first screen.
 */
export function AnimatedSplash() {
  const [visible, setVisible] = useState(true);
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textShift = useRef(new Animated.Value(10)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await SplashScreen.hideAsync().catch(() => {});
      if (cancelled) return;
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoOpacity, {
            toValue: 1,
            duration: 380,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(logoScale, {
            toValue: 1,
            friction: 7,
            tension: 60,
            useNativeDriver: true,
          }),
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: 420,
            delay: 140,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(textShift, {
            toValue: 0,
            duration: 420,
            delay: 140,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(420),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 320,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished && !cancelled) setVisible(false);
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [logoOpacity, logoScale, overlayOpacity, textOpacity, textShift]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]} pointerEvents="none">
      <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: logoScale }] }}>
        <Logo size={112} />
      </Animated.View>
      <Animated.View
        style={{ opacity: textOpacity, transform: [{ translateY: textShift }] }}
      >
        <Text style={styles.wordmark}>FilePilot</Text>
        <Text style={styles.tagline}>Remote Manager</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    backgroundColor: colors.surfaceDim,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  wordmark: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.onSurface,
    textAlign: 'center',
  },
  tagline: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
    textAlign: 'center',
  },
});
