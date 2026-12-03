/** @format */

// Bottom navigation: a teal paper strip with a torn top edge.
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import PantryIcon from './icons/PantryIcon';
import RecipeIcon from './icons/RecipeIcon';
import { TornEdge } from './ornaments';
import { Pop } from './motion';

const LABELS = { Recipes: 'Բաղադրատոմսեր', 'My Pantry': 'Մառան' };

// Height of the bar without the safe area, used to keep content clear of it.
export const TAB_BAR_HEIGHT = 74;

const WavyTabBar = ({ state, navigation }) => {
	const { colors, fonts } = useTheme();
	const insets = useSafeAreaInsets();

	return (
		<View style={styles.container} pointerEvents='box-none'>
			<TornEdge to={colors.band} fringe={colors.fringe} height={12} />
			<View
				style={[
					styles.bar,
					{ backgroundColor: colors.band, paddingBottom: Math.max(insets.bottom, 8) },
				]}>
				{state.routes.map((route, index) => {
					const isFocused = state.index === index;
					const label = LABELS[route.name] || route.name;
					const tint = isFocused ? colors.onBand : colors.onBandMuted;

					const onPress = () => {
						const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
						if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
					};

					return (
						<TouchableOpacity
							key={route.key}
							onPress={onPress}
							accessibilityRole='tab'
							accessibilityState={{ selected: isFocused }}
							accessibilityLabel={label}
							style={styles.tab}>
							<Pop active={isFocused}>
								{route.name === 'Recipes' ? (
									<RecipeIcon color={tint} size={26} />
								) : (
									<PantryIcon color={tint} size={26} />
								)}
							</Pop>
							<Text
								numberOfLines={1}
								style={[
									styles.label,
									{ color: tint, fontFamily: fonts.body, fontWeight: isFocused ? '600' : '400' },
								]}>
								{label}
							</Text>
							<View style={[styles.dot, { backgroundColor: isFocused ? colors.bandGold : 'transparent' }]} />
						</TouchableOpacity>
					);
				})}
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 8 },
	bar: { flexDirection: 'row', paddingTop: 4 },
	tab: { flex: 1, alignItems: 'center', paddingVertical: 4 },
	label: { fontSize: 13, marginTop: 2 },
	dot: { width: 5, height: 5, borderRadius: 3, marginTop: 3 },
});

export default WavyTabBar;
