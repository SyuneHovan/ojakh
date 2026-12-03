/** @format */

import {
	Dimensions,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import PantryIcon from './icons/PantryIcon';
import RecipeIcon from './icons/RecipeIcon';
import TabBarWaveSvg from './TabBarWaveSvg';

const { width } = Dimensions.get('window');

const LABELS = { Recipes: 'Բաղադրատոմսեր', 'My Pantry': 'Մառան' };

const WavyTabBar = ({ state, descriptors, navigation }) => {
	const { colors, fonts } = useTheme();
	const styles = getStyles(colors);

	return (
		<View style={styles.container}  pointerEvents="box-none">
			<View style={{ width: width+1, height: 175 }} pointerEvents="none">
        <TabBarWaveSvg width={width+1} height={175} color={colors.band}/>
			</View>

			<View style={styles.tabContainer}>
				{state.routes.map((route, index) => {
					const { options } = descriptors[route.key];
					const isFocused = state.index === index;

					const onPress = () => {
						const event = navigation.emit({
							type: 'tabPress',
							target: route.key,
							canPreventDefault: true,
						});

						if (!isFocused && !event.defaultPrevented) {
							navigation.navigate(route.name);
						}
					};

					const label = LABELS[route.name] || route.name;
					const tint = isFocused ? colors.onBand : colors.onBandMuted;

					return (
						<TouchableOpacity
							key={route.key}
							onPress={onPress}
							accessibilityRole='tab'
							accessibilityState={{ selected: isFocused }}
							accessibilityLabel={label}
							style={styles.tabButton}>
							{route.name === 'Recipes' ? (
								<RecipeIcon color={tint} />
							) : (
								<PantryIcon color={tint} />
							)}
							<Text
								style={[
									styles.tabLabel,
									{ color: tint, fontFamily: fonts.body, fontWeight: isFocused ? '600' : '400' },
								]}>
								{label}
							</Text>
							<View
								style={[
									styles.dot,
									{ backgroundColor: isFocused ? colors.bandGold : 'transparent' },
								]}
							/>
						</TouchableOpacity>
					);
				})}
			</View>
		</View>
	);
};

const getStyles = (colors) =>
	StyleSheet.create({
		container: {
			position: 'absolute',
			bottom: -25,
			width: '100%',
			zIndex: 8
		},
		tabContainer: {
			flexDirection: 'row',
			position: 'absolute',
			bottom: 40,
			width: '100%',
			height: 80, // Standard tab bar height
			justifyContent: 'space-around',
			alignItems: 'center',
		},
		tabButton: {
			alignItems: 'center',
		},
		tabLabel: {
			marginTop: 4,
			fontSize: 13,
		},
		dot: { width: 5, height: 5, borderRadius: 3, marginTop: 4 },
	});

export default WavyTabBar;
