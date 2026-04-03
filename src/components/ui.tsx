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

export type NoticeTone = 'info' | 'success' | 'warning' | 'error';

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

export function EmptyStateCard({
  title,
  body,
  style,
}: {
  title: string;
  body: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <GlassPanel style={style}>
      <View style={styles.emptyStateStack}>
        <Text style={styles.emptyStateTitle}>{title}</Text>
        <Text style={styles.emptyStateBody}>{body}</Text>
      </View>
    </GlassPanel>
  );
}

export function NoticeCard({
  tone = 'info',
  title,
  body,
  style,
}: {
  tone?: NoticeTone;
  title: string;
  body: string;
  style?: StyleProp<ViewStyle>;
}) {
  const toneStyle =
    tone === 'success'
      ? styles.noticeSuccess
      : tone === 'warning'
        ? styles.noticeWarning
        : tone === 'error'
          ? styles.noticeError
          : styles.noticeInfo;

  return (
    <View style={[styles.noticeCard, toneStyle, style]}>
      <Text style={styles.noticeTitle}>{title}</Text>
      <Text style={styles.noticeBody}>{body}</Text>
    </View>
  );
}

export function ToastBanner({
  tone = 'info',
  title,
  body,
}: {
  tone?: NoticeTone;
  title: string;
  body?: string;
}) {
  const toneStyle =
    tone === 'success'
      ? styles.noticeSuccess
      : tone === 'warning'
        ? styles.noticeWarning
        : tone === 'error'
          ? styles.noticeError
          : styles.noticeInfo;

  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <View style={[styles.toastCard, toneStyle]}>
        <Text style={styles.toastTitle}>{title}</Text>
        {body ? <Text style={styles.toastBody}>{body}</Text> : null}
      </View>
    </View>
  );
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
    backgroundColor: theme.colors.surfaceGlass,
    borderRadius: theme.radii.md,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.soft,
  },
  emptyStateStack: {
    gap: 8,
    alignItems: 'center',
  },
  emptyStateTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  emptyStateBody: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.body.fontSize,
    lineHeight: theme.type.body.lineHeight,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  noticeCard: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    gap: 4,
    ...theme.shadows.soft,
  },
  noticeInfo: {
    backgroundColor: 'rgba(240, 201, 167, 0.10)',
    borderColor: 'rgba(240, 201, 167, 0.24)',
  },
  noticeSuccess: {
    backgroundColor: 'rgba(125, 199, 165, 0.12)',
    borderColor: 'rgba(125, 199, 165, 0.26)',
  },
  noticeWarning: {
    backgroundColor: 'rgba(198, 138, 82, 0.14)',
    borderColor: 'rgba(198, 138, 82, 0.28)',
  },
  noticeError: {
    backgroundColor: 'rgba(242, 155, 155, 0.12)',
    borderColor: 'rgba(242, 155, 155, 0.22)',
  },
  noticeTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    lineHeight: 19,
    letterSpacing: -0.1,
  },
  noticeBody: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  toastWrap: {
    position: 'absolute',
    top: 12,
    left: 20,
    right: 20,
    zIndex: 50,
  },
  toastCard: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    gap: 4,
    ...theme.shadows.glass,
  },
  toastTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    lineHeight: 19,
    letterSpacing: -0.1,
  },
  toastBody: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  primaryActionButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radii.sm,
    minHeight: 54,
    paddingHorizontal: 20,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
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
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceGlass,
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
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceGlass,
  },
  secondaryGhostButtonText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyBold,
    fontSize: theme.type.bodySmall.fontSize,
    letterSpacing: 0.1,
  },
  reviewActionPill: {
    minWidth: 98,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surfaceGlass,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
  },
  reviewActionPrimary: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  reviewActionIcon: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 16,
    lineHeight: 16,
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
    backgroundColor: theme.colors.surfaceGlass,
    borderRadius: 999,
    minHeight: 42,
    paddingHorizontal: 15,
    paddingVertical: 9,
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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surfaceGlass,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.soft,
  },
  closeButtonText: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 24,
    lineHeight: 24,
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
