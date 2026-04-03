import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { theme } from '../theme/tokens';
import type { OutfitRecord, StyleProfile } from '../types/outfit';
import { FadeInView, GlassPanel, SectionHeader } from './ui';

const LOOKBOOK_BACKGROUND_URI =
  'https://images.pexels.com/photos/10526896/pexels-photo-10526896.jpeg?cs=srgb&dl=pexels-ron-lach-10526896.jpg&fm=jpg';

function IdentityReveal({
  aesthetics,
  colors,
  refreshKey,
}: {
  aesthetics: string[];
  colors: string[];
  refreshKey: number;
}) {
  const paletteSlots = [0, 1, 2, 3];
  const flipValues = useRef(paletteSlots.map(() => new Animated.Value(0))).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslate = useRef(new Animated.Value(16)).current;
  const secondaryOpacities = useRef([new Animated.Value(0), new Animated.Value(0)]).current;
  const secondaryTranslates = useRef([new Animated.Value(12), new Animated.Value(12)]).current;

  useEffect(() => {
    if (refreshKey === 0) {
      flipValues.forEach((value) => value.setValue(1));
      heroOpacity.setValue(1);
      heroTranslate.setValue(0);
      secondaryOpacities.forEach((value) => value.setValue(1));
      secondaryTranslates.forEach((value) => value.setValue(0));
      return;
    }

    flipValues.forEach((value) => value.setValue(0));
    heroOpacity.setValue(0);
    heroTranslate.setValue(16);
    secondaryOpacities.forEach((value) => value.setValue(0));
    secondaryTranslates.forEach((value) => value.setValue(12));

    Animated.parallel([
      Animated.stagger(
        110,
        flipValues.map((value) =>
          Animated.timing(value, {
            toValue: 1,
            duration: 260,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          })
        )
      ),
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 780,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroTranslate, {
        toValue: 0,
        duration: 780,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const timeout = setTimeout(() => {
      Animated.stagger(
        120,
        secondaryOpacities.map((opacity, index) =>
          Animated.parallel([
            Animated.timing(opacity, {
              toValue: 1,
              duration: 260,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(secondaryTranslates[index], {
              toValue: 0,
              duration: 260,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ])
        )
      ).start();
    }, 780);

    return () => {
      clearTimeout(timeout);
    };
  }, [colors, flipValues, heroOpacity, heroTranslate, refreshKey, secondaryOpacities, secondaryTranslates]);

  return (
    <>
      <Animated.View style={{ opacity: heroOpacity, transform: [{ translateY: heroTranslate }] }}>
        <Text adjustsFontSizeToFit minimumFontScale={0.72} numberOfLines={1} style={styles.identityHero}>
          {aesthetics[0] ?? 'Your vibee is forming'}
        </Text>
      </Animated.View>

      <View style={styles.paletteCircleRow}>
        {paletteSlots.map((index) => (
          <Animated.View
            key={`${colors[index] ?? 'empty'}-${index}`}
            style={[
              styles.paletteCircle,
              {
                backgroundColor: colors[index] ?? theme.colors.surfaceAlt,
                transform: [
                  { perspective: 800 },
                  {
                    rotateY: flipValues[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: ['88deg', '0deg'],
                    }),
                  },
                  {
                    scaleX: flipValues[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.2, 1],
                    }),
                  },
                ],
                opacity: flipValues[index].interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 1],
                }),
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.identitySubAesthetics}>
        {aesthetics.slice(1, 3).map((aesthetic, index) => (
          <Animated.Text
            key={aesthetic}
            style={[
              styles.identitySubAesthetic,
              {
                opacity: secondaryOpacities[index],
                transform: [{ translateY: secondaryTranslates[index] }],
              },
            ]}
          >
            {aesthetic}
          </Animated.Text>
        ))}
      </View>
    </>
  );
}

export function HomeIdentitySection({
  outfitsCount,
  profile,
  refreshKey,
}: {
  outfitsCount: number;
  profile: StyleProfile;
  refreshKey: number;
}) {
  return (
    <FadeInView delay={40} style={styles.identityCard}>
      {outfitsCount === 0 ? (
        <View style={styles.emptyIdentityState}>
          <Text style={styles.emptyIdentityTitle}>No vibee yet</Text>
          <Text style={styles.emptyIdentityCopy}>
            Find out your color palette and aesthetic to complete your vibee.id :)
          </Text>
        </View>
      ) : (
        <IdentityReveal
          aesthetics={profile.aesthetics}
          colors={profile.colorPalettes[0]?.colors ?? []}
          refreshKey={refreshKey}
        />
      )}
    </FadeInView>
  );
}

function OutfitLookbookImage({ uri, rotation, index }: { uri: string; rotation: number; index: number }) {
  const [aspectRatio, setAspectRatio] = useState(4 / 6);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    let isActive = true;

    Image.getSize(
      uri,
      (width, height) => {
        if (!isActive || height === 0) {
          return;
        }
        setAspectRatio(Math.min(1, Math.max(0.56, width / height)));
      },
      () => {
        if (isActive) {
          setAspectRatio(4 / 6);
        }
      }
    );

    return () => {
      isActive = false;
    };
  }, [uri]);

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(18);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 340,
        delay: 110 + index * 45,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 420,
        delay: 110 + index * 45,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY, uri]);

  return (
    <Animated.View
      style={[
        styles.lookbookPhotoShell,
        { opacity, transform: [{ translateY }, { rotate: `${rotation}deg` }] },
      ]}
    >
      <Image source={{ uri }} style={[styles.lookbookPhoto, { aspectRatio }]} />
    </Animated.View>
  );
}

export function RecentOutfitsSection({
  outfits,
  onSelectOutfit,
}: {
  outfits: OutfitRecord[];
  onSelectOutfit: (id: string) => void;
}) {
  return (
    <FadeInView delay={90} style={styles.section}>
      <SectionHeader
        title="Recent outfits"
        hint={outfits.length > 0 ? 'Tap a look to open the breakdown.' : 'Your saved looks will appear here.'}
      />

      {outfits.length === 0 ? (
        <GlassPanel>
          <Text style={styles.cardCopy}>No outfits yet. Upload one below to start your carousel.</Text>
        </GlassPanel>
      ) : (
        <ImageBackground source={{ uri: LOOKBOOK_BACKGROUND_URI }} imageStyle={styles.lookbookBackgroundImage} style={styles.lookbookSurface}>
          <View style={styles.lookbookSurfaceOverlay} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.lookbookRow}>
            {outfits.slice(0, 12).map((outfit, index) => (
              <Pressable key={outfit.id} onPress={() => onSelectOutfit(outfit.id)} style={({ pressed }) => [styles.carouselCard, pressed && styles.lookbookPressed]}>
                {outfit.processedImageUri || outfit.imageUri ? (
                  <OutfitLookbookImage
                    uri={outfit.processedImageUri ?? outfit.imageUri!}
                    rotation={index % 3 === 0 ? -3 : index % 3 === 1 ? 2 : -1}
                    index={index}
                  />
                ) : (
                  <View style={styles.carouselPlaceholder}>
                    <Text style={styles.carouselPlaceholderText}>{outfit.source}</Text>
                  </View>
                )}
              </Pressable>
            ))}
          </ScrollView>
        </ImageBackground>
      )}
    </FadeInView>
  );
}

export function LovedPiecesSection({ profile }: { profile: StyleProfile }) {
  return (
    <FadeInView delay={140} style={styles.section}>
      <SectionHeader title="Most loved pieces" />
      {profile.lovedPieces.length === 0 ? (
        <GlassPanel>
          <Text style={styles.cardCopy}>Once you save a few outfits, your most repeated pieces will show up here.</Text>
        </GlassPanel>
      ) : (
        <GlassPanel style={styles.insightCard}>
          {profile.lovedPieces.map((piece) => (
            <View key={piece.name} style={styles.lovedPieceRow}>
              <View>
                <Text style={styles.listTitle}>{piece.name}</Text>
                <Text style={styles.listMeta}>{piece.reason}</Text>
              </View>
              <Text style={styles.countPill}>{piece.appearances} looks</Text>
            </View>
          ))}
        </GlassPanel>
      )}
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  identityCard: {
    paddingVertical: 16,
    gap: 18,
    alignItems: 'center',
  },
  emptyIdentityState: {
    gap: 10,
    alignItems: 'center',
  },
  emptyIdentityTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.display,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  emptyIdentityCopy: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.body.fontSize,
    lineHeight: theme.type.body.lineHeight,
    letterSpacing: 0.1,
    textAlign: 'center',
    maxWidth: 280,
  },
  identityHero: {
    color: theme.colors.text,
    fontFamily: theme.fonts.display,
    fontSize: theme.type.hero.fontSize,
    lineHeight: theme.type.hero.lineHeight,
    letterSpacing: -1.15,
    textAlign: 'center',
  },
  paletteCircleRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paletteCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 3,
    borderColor: theme.colors.canvas,
  },
  identitySubAesthetics: {
    gap: 6,
    alignItems: 'center',
  },
  identitySubAesthetic: {
    color: theme.colors.textSoft,
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 19,
    letterSpacing: 0.35,
    textAlign: 'center',
  },
  lookbookSurface: {
    borderRadius: 18,
    paddingVertical: 10,
    paddingLeft: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  lookbookBackgroundImage: {
    borderRadius: 18,
    opacity: 0.8,
  },
  lookbookSurfaceOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.paperOverlay,
  },
  lookbookRow: {
    gap: 2,
    paddingRight: 4,
    alignItems: 'flex-end',
  },
  carouselCard: {
    backgroundColor: 'transparent',
  },
  lookbookPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.985 }],
  },
  lookbookPhotoShell: {
    width: 178,
    backgroundColor: 'transparent',
  },
  lookbookPhoto: {
    width: '100%',
    resizeMode: 'contain',
    backgroundColor: 'transparent',
  },
  carouselPlaceholder: {
    width: 150,
    height: 220,
    borderRadius: 12,
    backgroundColor: '#E9D5C4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselPlaceholderText: {
    color: '#7C2D12',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  cardCopy: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.body.fontSize,
    lineHeight: theme.type.body.lineHeight,
    letterSpacing: 0.1,
  },
  insightCard: {
    gap: 14,
    ...theme.shadows.soft,
  },
  lovedPieceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  listTitle: {
    color: theme.colors.text,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  listMeta: {
    color: theme.colors.textMuted,
    fontFamily: theme.fonts.body,
    fontSize: theme.type.bodySmall.fontSize,
    lineHeight: theme.type.bodySmall.lineHeight,
    letterSpacing: 0.1,
    textTransform: 'capitalize',
  },
  countPill: {
    color: theme.colors.text,
    backgroundColor: theme.colors.surfaceAlt,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: theme.fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.2,
    overflow: 'hidden',
  },
});
