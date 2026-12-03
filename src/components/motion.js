/** @format */

// Small, gentle animations built on React Native's Animated API, so they work the
// same on the web and on phones. All of them stand still when the device asks
// for reduced motion.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet } from 'react-native';

const native = Platform.OS !== 'web';

export const useReducedMotion = () => {
	const [reduced, setReduced] = useState(false);
	useEffect(() => {
		let active = true;
		AccessibilityInfo.isReduceMotionEnabled?.()
			.then((value) => active && setReduced(!!value))
			.catch(() => {});
		const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (value) => setReduced(!!value));
		return () => {
			active = false;
			sub?.remove?.();
		};
	}, []);
	return reduced;
};

// Adds to a style's own transform instead of replacing it (keeps a tilt, say).
const withTransform = (style, ...extra) => {
	const flat = StyleSheet.flatten(style) || {};
	return [flat, { transform: [...(flat.transform || []), ...extra] }];
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// A Pressable that sinks a little under the finger and springs back.
export const PressScale = ({ style, children, scaleTo = 0.95, onPressIn, onPressOut, disabled, ...props }) => {
	const reduced = useReducedMotion();
	const scale = useRef(new Animated.Value(1)).current;
	const to = (value) =>
		Animated.spring(scale, { toValue: value, useNativeDriver: native, speed: 40, bounciness: value === 1 ? 10 : 0 }).start();
	return (
		<AnimatedPressable
			{...props}
			disabled={disabled}
			onPressIn={(e) => {
				if (!reduced && !disabled) to(scaleTo);
				onPressIn?.(e);
			}}
			onPressOut={(e) => {
				to(1);
				onPressOut?.(e);
			}}
			style={withTransform(style, { scale })}>
			{children}
		</AnimatedPressable>
	);
};

// Fades and slides its content in when it first appears. `delay` staggers lists.
export const FadeIn = ({ delay = 0, distance = 14, duration = 380, style, children }) => {
	const reduced = useReducedMotion();
	const progress = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		const anim = Animated.timing(progress, {
			toValue: 1,
			duration: reduced ? 0 : duration,
			delay: reduced ? 0 : delay,
			easing: Easing.out(Easing.cubic),
			useNativeDriver: native,
		});
		anim.start();
		return () => anim.stop();
	}, [progress, delay, duration, reduced]);
	const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
	return <Animated.View style={[withTransform(style, { translateY }), { opacity: progress }]}>{children}</Animated.View>;
};

// Gives a little pop every time `active` turns on (a tick, a selection).
// `appear` also pops it when it first shows up.
export const Pop = ({ active, appear = false, style, children }) => {
	const reduced = useReducedMotion();
	const scale = useRef(new Animated.Value(1)).current;
	const first = useRef(true);
	useEffect(() => {
		if (first.current) {
			first.current = false;
			if (!appear) return;
		}
		if (reduced || !active) return;
		scale.setValue(0.6);
		Animated.spring(scale, { toValue: 1, useNativeDriver: native, speed: 18, bounciness: 14 }).start();
	}, [active, reduced, scale]);
	return <Animated.View style={withTransform(style, { scale })}>{children}</Animated.View>;
};

// A slow, endless drift up and down with a slight sway: for the dragonfly.
export const Hover = ({ style, children, range = 5, duration = 2600 }) => {
	const reduced = useReducedMotion();
	const t = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		if (reduced) return;
		const loop = Animated.loop(
			Animated.sequence([
				Animated.timing(t, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
				Animated.timing(t, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
			])
		);
		loop.start();
		return () => loop.stop();
	}, [t, reduced, duration]);
	const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [0, -range] });
	const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '3deg'] });
	return <Animated.View style={withTransform(style, { translateY }, { rotate })}>{children}</Animated.View>;
};
