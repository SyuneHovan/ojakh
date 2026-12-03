// The teal journal header: line art, and a torn paper edge at the bottom.
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hover } from './motion';
import { useTheme } from '../context/ThemeContext';
import { Dragonfly, Sparkle, Sprig, TornEdge } from './ornaments';
import { ThemeToggle } from './ui';

const PageHeader = ({ eyebrow, title, subtitle, compact = false }) => {
  const { colors, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, Platform.OS === 'web' ? 10 : 6);

  return (
    <View>
      <View style={[styles.band, { backgroundColor: colors.band, paddingTop: top + 6 }]}>
        <Sprig color={colors.onBandMuted} size={compact ? 58 : 76} flip style={styles.sprig} />
        <Hover style={styles.dragonflyPos}>
          <Dragonfly color={colors.bandGold} size={compact ? 44 : 56} style={styles.dragonfly} />
        </Hover>
        <Sparkle color={colors.bandGold} size={9} style={styles.sparkle} />

        <View style={styles.topRow}>
          <Text numberOfLines={1} style={[styles.eyebrow, { color: colors.onBandMuted, fontFamily: fonts.body }]}>
            {eyebrow}
          </Text>
          <ThemeToggle color={colors.onBand} />
        </View>
        <Text
          accessibilityRole='header'
          numberOfLines={2}
          style={[styles.title, compact && styles.titleCompact, { color: colors.onBand, fontFamily: fonts.display }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={2} style={[styles.subtitle, { color: colors.onBandMuted, fontFamily: fonts.body }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <TornEdge from={colors.band} to={colors.background} fringe={colors.fringe} height={14} style={styles.edge} />
    </View>
  );
};

const styles = StyleSheet.create({
  band: { paddingHorizontal: 20, paddingBottom: 14, overflow: 'hidden' },
  edge: { marginTop: -1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontSize: 14, flexShrink: 1 },
  title: { fontSize: 40, lineHeight: 48, fontWeight: '600', marginTop: 2, maxWidth: '72%' },
  titleCompact: { fontSize: 30, lineHeight: 38 },
  subtitle: { fontSize: 15, lineHeight: 21, marginTop: 2, maxWidth: '68%' },
  sprig: { position: 'absolute', right: 6, bottom: 0, opacity: 0.7 },
  dragonflyPos: { position: 'absolute', right: 74, top: 44 },
  dragonfly: { transform: [{ rotate: '-20deg' }] },
  sparkle: { position: 'absolute', right: 150, top: 52 },
});

export default PageHeader;
