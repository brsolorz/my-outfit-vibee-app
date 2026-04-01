import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { mvpProfile } from './src/data/mvpData';

const uploadMethods = [
  {
    title: 'Link photo posts',
    description: 'Paste Instagram or TikTok photo post links to turn social content into outfits.',
    badge: 'MVP',
  },
  {
    title: 'Upload from phone',
    description: 'Select mirror selfies, event photos, or full-look shots from your camera roll.',
    badge: 'MVP',
  },
];

export default function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>Style Profile MVP</Text>
          <Text style={styles.title}>Turn outfit uploads into a living style profile.</Text>
          <Text style={styles.subtitle}>
            Start with photo-based uploads, then surface palettes, aesthetics, favorite pieces,
            recent looks, and per-outfit breakdowns.
          </Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{mvpProfile.recentOutfits.length}</Text>
              <Text style={styles.heroStatLabel}>Recent outfits</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{mvpProfile.aesthetics.length}</Text>
              <Text style={styles.heroStatLabel}>Style labels</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{mvpProfile.lovedPieces.length}</Text>
              <Text style={styles.heroStatLabel}>Loved pieces</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upload outfits</Text>
          <Text style={styles.sectionCopy}>
            The MVP accepts photo-based outfit inputs only. Video parsing can come later once the
            image pipeline is stable.
          </Text>
          {uploadMethods.map((method) => (
            <View key={method.title} style={styles.uploadCard}>
              <View style={styles.uploadCardHeader}>
                <Text style={styles.cardTitle}>{method.title}</Text>
                <Text style={styles.badge}>{method.badge}</Text>
              </View>
              <Text style={styles.cardCopy}>{method.description}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile insights</Text>
          <Text style={styles.sectionCopy}>
            Once at least one outfit exists, the app begins shaping a recognizable style identity.
          </Text>

          <View style={styles.insightCard}>
            <Text style={styles.cardTitle}>Color palettes</Text>
            <View style={styles.paletteRow}>
              {mvpProfile.colorPalettes.map((palette) => (
                <View key={palette.name} style={styles.paletteCard}>
                  <View style={styles.paletteSwatches}>
                    {palette.colors.map((color) => (
                      <View
                        key={`${palette.name}-${color}`}
                        style={[styles.swatch, { backgroundColor: color }]}
                      />
                    ))}
                  </View>
                  <Text style={styles.paletteName}>{palette.name}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.insightCard}>
            <Text style={styles.cardTitle}>Aesthetic names</Text>
            <View style={styles.tagRow}>
              {mvpProfile.aesthetics.map((aesthetic) => (
                <Text key={aesthetic} style={styles.tag}>
                  {aesthetic}
                </Text>
              ))}
            </View>
          </View>

          <View style={styles.insightCard}>
            <Text style={styles.cardTitle}>Most loved pieces</Text>
            {mvpProfile.lovedPieces.map((piece) => (
              <View key={piece.name} style={styles.lovedPieceRow}>
                <View>
                  <Text style={styles.listTitle}>{piece.name}</Text>
                  <Text style={styles.listMeta}>{piece.reason}</Text>
                </View>
                <Text style={styles.countPill}>{piece.appearances} looks</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent outfits</Text>
          <Text style={styles.sectionCopy}>
            Each upload creates a recent look card and a deeper outfit breakdown entry.
          </Text>
          {mvpProfile.recentOutfits.map((outfit) => (
            <View key={outfit.id} style={styles.outfitCard}>
              <View style={styles.outfitHeader}>
                <View>
                  <Text style={styles.cardTitle}>{outfit.title}</Text>
                  <Text style={styles.listMeta}>
                    {outfit.source} • {outfit.date}
                  </Text>
                </View>
                <Text style={styles.sourcePill}>{outfit.sourceLabel}</Text>
              </View>
              <Text style={styles.cardCopy}>{outfit.notes}</Text>
              <View style={styles.tagRow}>
                {outfit.vibeTags.map((tag) => (
                  <Text key={`${outfit.id}-${tag}`} style={styles.outfitTag}>
                    {tag}
                  </Text>
                ))}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Outfit breakdown</Text>
          <Text style={styles.sectionCopy}>
            Selecting an outfit reveals the full piece-by-piece parse built from the uploaded photo.
          </Text>
          <View style={styles.breakdownCard}>
            <View style={styles.outfitHeader}>
              <View>
                <Text style={styles.cardTitle}>{mvpProfile.selectedOutfit.title}</Text>
                <Text style={styles.listMeta}>{mvpProfile.selectedOutfit.context}</Text>
              </View>
              <Text style={styles.badge}>Selected</Text>
            </View>

            {mvpProfile.selectedOutfit.pieces.map((piece) => (
              <View key={piece.name} style={styles.breakdownRow}>
                <View style={styles.breakdownCopy}>
                  <Text style={styles.listTitle}>{piece.name}</Text>
                  <Text style={styles.listMeta}>{piece.category}</Text>
                </View>
                <Text style={styles.breakdownDescriptor}>{piece.descriptor}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F1EA',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 20,
  },
  heroCard: {
    backgroundColor: '#1F2937',
    borderRadius: 28,
    padding: 24,
    gap: 14,
  },
  eyebrow: {
    color: '#F4C95D',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#FFF9F2',
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
  },
  subtitle: {
    color: '#D7DBE0',
    fontSize: 16,
    lineHeight: 24,
  },
  heroStats: {
    flexDirection: 'row',
    gap: 12,
  },
  heroStat: {
    flex: 1,
    backgroundColor: '#2D3748',
    borderRadius: 18,
    padding: 14,
    gap: 4,
  },
  heroStatValue: {
    color: '#FFF9F2',
    fontSize: 26,
    fontWeight: '700',
  },
  heroStatLabel: {
    color: '#D7DBE0',
    fontSize: 13,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    color: '#18212F',
    fontSize: 24,
    fontWeight: '700',
  },
  sectionCopy: {
    color: '#566173',
    fontSize: 15,
    lineHeight: 22,
  },
  uploadCard: {
    backgroundColor: '#FFF9F2',
    borderRadius: 20,
    padding: 18,
    gap: 8,
  },
  uploadCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  insightCard: {
    backgroundColor: '#FFF9F2',
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  cardTitle: {
    color: '#18212F',
    fontSize: 18,
    fontWeight: '700',
  },
  cardCopy: {
    color: '#566173',
    fontSize: 15,
    lineHeight: 22,
  },
  badge: {
    color: '#7C2D12',
    backgroundColor: '#FED7AA',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  paletteRow: {
    gap: 12,
  },
  paletteCard: {
    gap: 8,
  },
  paletteSwatches: {
    flexDirection: 'row',
    gap: 8,
  },
  swatch: {
    flex: 1,
    height: 52,
    borderRadius: 14,
  },
  paletteName: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    color: '#124559',
    backgroundColor: '#D7EEF4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  lovedPieceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  listTitle: {
    color: '#18212F',
    fontSize: 16,
    fontWeight: '600',
  },
  listMeta: {
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
  },
  countPill: {
    color: '#3F3F46',
    backgroundColor: '#E7E5E4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  outfitCard: {
    backgroundColor: '#FFF9F2',
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  outfitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  sourcePill: {
    color: '#14532D',
    backgroundColor: '#DCFCE7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  outfitTag: {
    color: '#7C2D12',
    backgroundColor: '#FFEDD5',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  breakdownCard: {
    backgroundColor: '#FFF9F2',
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#ECE7DF',
    paddingTop: 14,
  },
  breakdownCopy: {
    flex: 1,
    gap: 2,
  },
  breakdownDescriptor: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
});
