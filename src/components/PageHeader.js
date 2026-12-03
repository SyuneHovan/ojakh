// The teal journal header with line art and a torn-paper bottom edge.
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Dragonfly, Fern, Sparkle, WaveEdge } from './ornaments';
import { ThemeToggle } from './ui';

const PageHeader = ({ eyebrow, title, subtitle, children, compact = false }) => {
  const { colors, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, Platform.OS === 'web' ? 12 : 8);

  return (
    <View>
      <View style={[styles.band, { backgroundColor: colors.band, paddingTop: top + 8 }]}>
        <Fern color={colors.onBandMuted} size={compact ? 70 : 96} style={styles.fern} />
        <Dragonfly color={colors.bandGold} size={compact ? 48 : 64} style={styles.dragonfly} />
        <Sparkle color={colors.bandGold} size={10} style={styles.sparkleA} />
        <Sparkle color={colors.bandGold} size={7} style={styles.sparkleB} />

        <View style={styles.topRow}>
          <Text style={[styles.eyebrow, { color: colors.onBandMuted, fontFamily: fonts.body }]}>{eyebrow}</Text>
          <ThemeToggle color={colors.onBand} />
        </View>
        <Text
          accessibilityRole='header'
          style={[
            styles.title,
            compact && styles.titleCompact,
            { color: colors.onBand, fontFamily: fonts.display },
          ]}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.onBandMuted, fontFamily: fonts.body }]}>{subtitle}</Text>
        ) : null}
        {children}
      </View>
      <WaveEdge color={colors.background} style={[styles.edge, { backgroundColor: colors.band }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  band: { paddingHorizontal: 20, paddingBottom: 18, overflow: 'hidden' },
  edge: { marginTop: -1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontSize: 13, letterSpacing: 1 },
  title: { fontSize: 48, lineHeight: 56, fontWeight: '600', marginTop: 6 },
  titleCompact: { fontSize: 36, lineHeight: 44 },
  subtitle: { fontSize: 15, lineHeight: 22, marginTop: 2, maxWidth: 260 },
  fern: { position: 'absolute', right: 18, bottom: -6, opacity: 0.55 },
  dragonfly: { position: 'absolute', right: 70, top: 46, transform: [{ rotate: '-24deg' }] },
  sparkleA: { position: 'absolute', right: 150, top: 40 },
  sparkleB: { position: 'absolute', right: 40, top: 110 },
});

export default PageHeader;
