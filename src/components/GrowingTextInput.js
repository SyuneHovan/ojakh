/** @format */

import { useLayoutEffect, useRef, useState } from 'react';
import { Platform, TextInput } from 'react-native';

// A multi-line text box that grows with its text instead of scrolling inside.
const GrowingTextInput = ({ style, minHeight = 96, value, onContentSizeChange, ...props }) => {
	const ref = useRef(null);
	const [height, setHeight] = useState(minHeight);

	// Web: measure the real <textarea> after every change.
	useLayoutEffect(() => {
		if (Platform.OS !== 'web') return;
		const node = ref.current;
		if (!node || !node.style) return;
		node.style.height = 'auto';
		const next = Math.max(minHeight, node.scrollHeight + 2);
		node.style.height = `${next}px`;
		setHeight(next);
	}, [value, minHeight]);

	return (
		<TextInput
			ref={ref}
			multiline
			scrollEnabled={false}
			value={value}
			onContentSizeChange={(e) => {
				if (Platform.OS !== 'web') {
					setHeight(Math.max(minHeight, Math.ceil(e.nativeEvent.contentSize.height) + 24));
				}
				onContentSizeChange?.(e);
			}}
			style={[style, { height, overflow: 'hidden' }]}
			{...props}
		/>
	);
};

export default GrowingTextInput;
