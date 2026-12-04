/** @format */

// A recipe photo framed by a saved position: which part of the photo shows
// (x, y in %) and how close it is (zoom, 1–3). Fills its parent.
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

export const DEFAULT_POSITION = { x: 50, y: 50, zoom: 1 };

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const normalizePosition = (p) => ({
	x: clamp(Number(p?.x ?? 50) || 0, 0, 100),
	y: clamp(Number(p?.y ?? 50) || 0, 0, 100),
	zoom: clamp(Number(p?.zoom ?? 1) || 1, 1, 3),
});

const CoverImage = ({ uri, position }) => {
	const { x, y, zoom } = normalizePosition(position);
	return (
		<View style={StyleSheet.absoluteFill} pointerEvents='none'>
			<Image
				source={{ uri }}
				contentFit='cover'
				contentPosition={{ left: `${x}%`, top: `${y}%` }}
				transition={200}
				accessibilityIgnoresInvertColors
				style={{
					position: 'absolute',
					width: `${zoom * 100}%`,
					height: `${zoom * 100}%`,
					left: `${-(zoom - 1) * x}%`,
					top: `${-(zoom - 1) * y}%`,
				}}
			/>
		</View>
	);
};

export default CoverImage;
