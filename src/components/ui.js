// Small shared pieces of the Ojakh interface.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { tintIndexFor } from '../theme/colors';
import { CategoryArt } from './ornaments';
import { FadeIn, PressScale } from './motion';

// The recipe photo, or a drawing for its category when there is no photo.
export const RecipeCover = ({ uri, category, height = 110, radius = 16, style }) => {
  const { colors } = useTheme();
  const tint = colors.tints[tintIndexFor(category)];
  return (
    <View style={[{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: tint }, style]}>
      {uri ? (
        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} accessibilityIgnoresInvertColors />
      ) : (
        <CategoryArt category={category} background={tint} line={colors.tintLine} height={height} />
      )}
    </View>
  );
};

// A pill-shaped choice, used for categories.
export const Chip = ({ label, selected, onPress }) => {
  const { colors, fonts } = useTheme();
  return (
    <PressScale
      onPress={onPress}
      accessibilityRole='button'
      accessibilityState={{ selected: !!selected }}
      scaleTo={0.92}
      style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.sunk }]}>
      <Text
        style={[
          styles.chipText,
          { color: selected ? colors.onPrimary : colors.text, fontFamily: fonts.body },
        ]}>
        {label}
      </Text>
    </PressScale>
  );
};

// Sun / moon button that switches light and dark.
export const ThemeToggle = ({ color }) => {
  const { scheme, toggleTheme } = useTheme();
  const toDark = scheme !== 'dark';
  return (
    <Pressable
      onPress={toggleTheme}
      hitSlop={10}
      accessibilityRole='button'
      accessibilityLabel={toDark ? 'Միացնել մուգ ռեժիմը' : 'Միացնել բաց ռեժիմը'}
      style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }]}>
      <MaterialCommunityIcons name={toDark ? 'weather-night' : 'white-balance-sunny'} size={22} color={color} />
    </Pressable>
  );
};

// The main action, floating above the tab bar.
export const FloatingButton = ({ label, icon = 'plus', onPress, muted = false }) => {
  const { colors, fonts } = useTheme();
  return (
    <FadeIn delay={250} distance={30} duration={460} style={styles.fabWrap}>
    <PressScale
      onPress={onPress}
      accessibilityRole='button'
      style={[styles.fab, styles.fabInWrap, { backgroundColor: muted ? colors.sunk : colors.primary }]}>
      <MaterialCommunityIcons name={icon} size={20} color={muted ? colors.text : colors.onPrimary} />
      <Text style={[styles.fabText, { color: muted ? colors.text : colors.onPrimary, fontFamily: fonts.body }]}>
        {label}
      </Text>
    </PressScale>
    </FadeIn>
  );
};

// A full-width button.
export const Button = ({ label, onPress, kind = 'primary', icon, disabled, style }) => {
  const { colors, fonts } = useTheme();
  const palette = {
    primary: { bg: colors.primary, fg: colors.onPrimary },
    secondary: { bg: colors.sunk, fg: colors.text },
    ghost: { bg: 'transparent', fg: colors.text },
    danger: { bg: 'transparent', fg: colors.danger },
  }[kind];
  return (
    <PressScale
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityState={{ disabled: !!disabled }}
      scaleTo={0.96}
      style={[styles.button, { backgroundColor: palette.bg, opacity: disabled ? 0.6 : 1 }, style]}>
      {icon ? <MaterialCommunityIcons name={icon} size={18} color={palette.fg} /> : null}
      <Text style={[styles.buttonText, { color: palette.fg, fontFamily: fonts.body }]}>{label}</Text>
    </PressScale>
  );
};

// Bottom space so lists clear the tab bar and the floating button.
export const BOTTOM_SPACE = 180;

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    marginRight: 8,
  },
  chipText: { fontSize: 15, fontWeight: '500' },
  iconButton: { padding: 6 },
  fabWrap: { position: 'absolute', right: 16, bottom: 100, zIndex: 9 },
  fabInWrap: { position: 'relative', right: 0, bottom: 0 },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 999,
    zIndex: 9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  fabText: { fontSize: 15, fontWeight: '600' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 999,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
