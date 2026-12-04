/** @format */

// Frame the cover photo: drag it to move, buttons to zoom in and out.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import CoverImage, { DEFAULT_POSITION, normalizePosition } from './CoverImage';

const ZOOM_STEP = 0.25;

const CoverEditor = ({ uri, position, onChange, onReplace, height = 220 }) => {
	const { colors, fonts } = useTheme();
	const styles = makeStyles(colors, fonts);
	const pos = normalizePosition(position);
	const [size, setSize] = useState({ w: 1, h: 1 });
	const [dragging, setDragging] = useState(false);

	// Keep the latest values for the gesture handlers, which are made once.
	const latest = useRef({ pos, size, onChange });
	latest.current = { pos, size, onChange };
	const start = useRef(pos);

	const pan = useRef(
		PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponderCapture: () => true,
			onPanResponderTerminationRequest: () => false,
			onPanResponderGrant: () => {
				start.current = latest.current.pos;
				setDragging(true);
			},
			onPanResponderMove: (_, g) => {
				const { size: s, onChange: change } = latest.current;
				const p = start.current;
				// Dragging right shows more of the left side, so x goes down.
				const k = 100 / p.zoom;
				change(
					normalizePosition({
						x: p.x - (g.dx / s.w) * k,
						y: p.y - (g.dy / s.h) * k,
						zoom: p.zoom,
					})
				);
			},
			onPanResponderRelease: () => setDragging(false),
			onPanResponderTerminate: () => setDragging(false),
		})
	).current;

	const zoomBy = (d) => onChange(normalizePosition({ ...pos, zoom: Math.round((pos.zoom + d) * 100) / 100 }));
	const isDefault = pos.x === 50 && pos.y === 50 && pos.zoom === 1;

	return (
		<View>
			<View
				style={[styles.frame, { height }, Platform.OS === 'web' && { touchAction: 'none', cursor: dragging ? 'grabbing' : 'grab' }]}
				onLayout={(e) => setSize({ w: e.nativeEvent.layout.width || 1, h: e.nativeEvent.layout.height || 1 })}
				accessibilityLabel='Լուսանկարի դիրքը. քաշիր՝ տեղաշարժելու համար'
				{...pan.panHandlers}>
				<CoverImage uri={uri} position={pos} />
				{!dragging ? (
					<View style={styles.dragHint} pointerEvents='none'>
						<MaterialCommunityIcons name='cursor-move' size={16} color='#FFF8EE' />
						<Text style={styles.dragHintText}>Քաշիր՝ տեղաշարժելու</Text>
					</View>
				) : null}
			</View>

			<View style={styles.toolbar}>
				<View style={styles.group}>
					<ToolButton icon='magnify-minus-outline' label='Փոքրացնել' onPress={() => zoomBy(-ZOOM_STEP)} disabled={pos.zoom <= 1} styles={styles} colors={colors} />
					<Text style={styles.zoomText}>{Math.round(pos.zoom * 100)}%</Text>
					<ToolButton icon='magnify-plus-outline' label='Մեծացնել' onPress={() => zoomBy(ZOOM_STEP)} disabled={pos.zoom >= 3} styles={styles} colors={colors} />
				</View>
				<View style={styles.group}>
					<ToolButton icon='restore' label='Սկզբնական դիրք' onPress={() => onChange(DEFAULT_POSITION)} disabled={isDefault} styles={styles} colors={colors} />
					<ToolButton icon='camera-outline' label='Փոխել լուսանկարը' text='Փոխել' onPress={onReplace} styles={styles} colors={colors} />
				</View>
			</View>
		</View>
	);
};

const ToolButton = ({ icon, label, text, onPress, disabled, styles, colors }) => (
	<Pressable
		onPress={disabled ? undefined : onPress}
		accessibilityRole='button'
		accessibilityLabel={label}
		accessibilityState={{ disabled: !!disabled }}
		hitSlop={4}
		style={({ pressed }) => [styles.tool, text && styles.toolWide, { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
		<MaterialCommunityIcons name={icon} size={20} color={colors.text} />
		{text ? <Text style={styles.toolText}>{text}</Text> : null}
	</Pressable>
);

const makeStyles = (colors, fonts) =>
	StyleSheet.create({
		frame: { borderRadius: 22, overflow: 'hidden', backgroundColor: colors.sunk },
		dragHint: {
			position: 'absolute',
			left: 12,
			bottom: 12,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			paddingVertical: 5,
			paddingHorizontal: 10,
			borderRadius: 999,
			backgroundColor: 'rgba(20, 20, 16, 0.55)',
		},
		dragHintText: { color: '#FFF8EE', fontSize: 13, fontFamily: fonts.body },
		toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 18 },
		group: { flexDirection: 'row', alignItems: 'center', gap: 8 },
		tool: {
			minWidth: 44,
			height: 44,
			borderRadius: 22,
			backgroundColor: colors.sunk,
			alignItems: 'center',
			justifyContent: 'center',
			flexDirection: 'row',
			gap: 6,
		},
		toolWide: { paddingHorizontal: 14 },
		toolText: { color: colors.text, fontSize: 15, fontFamily: fonts.body },
		zoomText: { color: colors.muted, fontSize: 14, minWidth: 44, textAlign: 'center', fontFamily: fonts.body },
	});

export default CoverEditor;
