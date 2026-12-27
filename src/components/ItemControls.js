/** @format */

// Move up / move down / remove buttons for one item of an editable list.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const ControlButton = ({ icon, label, onPress, disabled, color }) => (
	<Pressable
		onPress={disabled ? undefined : onPress}
		accessibilityRole='button'
		accessibilityLabel={label}
		accessibilityState={{ disabled: !!disabled }}
		hitSlop={4}
		style={({ pressed }) => [styles.button, { opacity: disabled ? 0.25 : pressed ? 0.6 : 1 }]}>
		<MaterialCommunityIcons name={icon} size={22} color={color} />
	</Pressable>
);

const ItemControls = ({ index, count, onMove, onRemove, name, canRemove = true }) => {
	const { colors } = useTheme();
	return (
		<View style={styles.row}>
			<ControlButton
				icon='chevron-up'
				label={`${name}՝ վեր`}
				onPress={() => onMove(index, -1)}
				disabled={index === 0}
				color={colors.text}
			/>
			<ControlButton
				icon='chevron-down'
				label={`${name}՝ վար`}
				onPress={() => onMove(index, 1)}
				disabled={index === count - 1}
				color={colors.text}
			/>
			{canRemove ? (
				<ControlButton icon='close' label={`Հեռացնել ${name}`} onPress={() => onRemove(index)} color={colors.muted} />
			) : null}
		</View>
	);
};

// Returns the list with item `index` moved by `dir` (-1 up, +1 down).
export const moveItem = (list, index, dir) => {
	const to = index + dir;
	if (to < 0 || to >= list.length) return list;
	const next = [...list];
	[next[index], next[to]] = [next[to], next[index]];
	return next;
};

// Stable keys so inputs keep their text and focus while items move.
let counter = 0;
export const withKey = (item) => ({ ...item, _key: item._key || `k${++counter}` });
export const withoutKey = ({ _key, ...item }) => item;

const styles = StyleSheet.create({
	row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
	button: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});

export default ItemControls;
