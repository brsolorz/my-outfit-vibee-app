import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  SafeAreaView,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { theme } from '../theme/tokens';

export function FadeInView({
  children,
  delay = 0,
  distance = 16,
  style,
}: {
  children: ReactNode;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(distance);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 320,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, distance, opacity, translateY]);

  return <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export function StepTransitionView({
  children,
  stepKey,
  style,
}: {
  children: ReactNode;
  stepKey: string;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateX.setValue(20);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, stepKey, translateX]);

  return <Animated.View style={[style, { opacity, transform: [{ translateX }] }]}>{children}</Animated.View>;
}

function VibeeLoadingWord() {
  const letters = 'vibee.id'.split('');
  const wave = useRef(letters.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    wave.forEach((value) => value.setValue(0));

    const animation = Animated.stagger(
      90,
      wave.map((value) =>
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 420,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 420,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      )
    );

    animation.start();
    return () => {
      animation.stop();
    };
  }, [wave]);

  return (
    <View style={styles.loadingWordRow}>
      {letters.map((letter, index) => (
        <Animated.Text
          key={`${letter}-${index}`}
          style={[
            styles.loadingWordLetter,
            {
              opacity: wave[index].interpolate({
                inputRange: [0, 1],
                outputRange: [0.45, 1],
              }),
              transform: [
                {
                  translateY: wave[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, -10],
                  }),
                },
              ],
            },
          ]}
        >
          {letter}
        </Animated.Text>
      ))}
    </View>
  );
}

export function LoadingScreen() {
  return (
    <SafeAreaView style={styles.loadingScreen}>
      <VibeeLoadingWord />
    </SafeAreaView>
  );
}

export function SectionHeader({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.sectionHeadingRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
    </View>
  );
}

export function GlassPanel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.glassPanel, style]}>{children}</View>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryActionButton,
        style,
        pressed && !disabled && styles.pressableLift,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text style={styles.primaryActionText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryActionButton, style, pressed && styles.pressableSoft]}>
      <Text style={styles.secondaryActionText}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryGhostButton, style, pressed && styles.pressableSoft]}>
      <Text style={styles.secondaryGhostButtonText}>{label}</Text>
    </Pressable>
  );
}

export function BackPillButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.backButton, pressed && styles.pressableSoft]}>
      <Text style={styles.backButtonText}>{label}</Text>
    </Pressable>
  );
}

export function CloseCircleButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.closeButton, pressed && styles.pressableSoft]}>
      <Text style={styles.closeButtonText}>×</Text>
    </Pressable>
  );
}

export function IconPillButton({
  icon,
  label,
  onPress,
  primary = false,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.reviewActionPill, primary && styles.reviewActionPrimary, pressed && styles.pressableLift]}
    >
      <Text style={[styles.reviewActionIcon, primary && styles.reviewActionIconPrimary]}>{icon}</Text>
      <Text style={[styles.reviewActionText, primary && styles.reviewActionTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    backgroundColor: theme.colors.canvas,
  },
  loadingWordRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1,
  },
  loadingWordLetter: {
    color: theme.colors.text,
    fontFamily: theme.fonts.display,
    fontSize: theme.type.hero.fontSize,
    letterSpacing: 0.6,
  },
  sectionHeadingRow: {
    gap: 6,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.display,
    fontSize: theme.type.section.fontSize,
    lineHeight: theme.type.section.lineHeight,
    letterSpacing: -0.3,
  },
  sectionHint: {
    color: theme.colors.textSoft,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.bodySmall.fontSize,
    lineHeight: theme.type.bodySmall.lineHeight,
    letterSpacing: 0.1,
  },
  glassPanel: {
    backgroundColor: theme.colors.glass,
    borderRadius: theme.radii.md,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  primaryActionButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radii.sm,
    paddingVertical: 16,
    alignItems: 'center',
    ...theme.shadows.soft,
  },
  primaryActionText: {
    color: theme.colors.canvas,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 16,
    letterSpacing: -0.1,
  },
  secondaryActionButton: {
    borderRadius: theme.radii.sm,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceSoft,
  },
  secondaryActionText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyBold,
    fontSize: theme.type.body.fontSize,
    letterSpacing: 0,
  },
  secondaryGhostButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceSoft,
  },
  secondaryGhostButtonText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyBold,
    fontSize: theme.type.bodySmall.fontSize,
    letterSpacing: 0.1,
  },
  reviewActionPill: {
    minWidth: 92,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceSoft,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  reviewActionPrimary: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  reviewActionIcon: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 17,
  },
  reviewActionText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyBold,
    fontSize: theme.type.bodySmall.fontSize,
    letterSpacing: 0.1,
  },
  reviewActionTextPrimary: {
    color: theme.colors.canvas,
  },
  reviewActionIconPrimary: {
    color: theme.colors.canvas,
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.surfaceSoft,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  backButtonText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyBold,
    fontSize: theme.type.bodySmall.fontSize,
    letterSpacing: 0.1,
  },
  closeButton: {
    alignSelf: 'flex-start',
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.colors.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  closeButtonText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 26,
    lineHeight: 28,
  },
  pressableLift: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  pressableSoft: {
    opacity: 0.82,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
