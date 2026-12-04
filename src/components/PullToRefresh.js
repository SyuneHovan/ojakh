/** @format */

// Pull down from the top of the page to reload it, on the web.
// The page scrolls inside the app, not the browser window, so the browser's own
// pull-to-refresh never fires; this puts it back. (Phones use RefreshControl.)
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const TRIGGER = 70; // how far (after damping) the finger must pull
const MAX = 110;

// True if the touch started inside something already scrolled down
// (then the finger is scrolling back up, not pulling to refresh).
const startsInScrolledArea = (target) => {
	for (let el = target; el && el !== document.body; el = el.parentElement) {
		if (el.scrollTop > 0) return true;
		const tag = el.tagName;
		if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return true;
	}
	return (document.scrollingElement?.scrollTop || 0) > 0;
};

const PullToRefresh = ({ onRefresh, top = 0 }) => {
	const { colors } = useTheme();
	const isFocused = useIsFocused();
	const [pull, setPull] = useState(0);
	const [refreshing, setRefreshing] = useState(false);
	const state = useRef({ startX: 0, startY: 0, active: false, pull: 0, busy: false });
	const refreshRef = useRef(onRefresh);
	refreshRef.current = onRefresh;

	useEffect(() => {
		if (Platform.OS !== 'web' || !isFocused || typeof document === 'undefined') return;
		const s = state.current;

		const onStart = (e) => {
			if (s.busy || e.touches.length !== 1) return;
			s.active = !startsInScrolledArea(e.target);
			s.startX = e.touches[0].clientX;
			s.startY = e.touches[0].clientY;
			s.pull = 0;
		};
		const onMove = (e) => {
			if (!s.active) return;
			const dy = e.touches[0].clientY - s.startY;
			const dx = e.touches[0].clientX - s.startX;
			if (dy <= 0 || Math.abs(dx) > dy) {
				if (s.pull) setPull((s.pull = 0));
				if (dy < -4) s.active = false; // scrolling down: leave it alone
				return;
			}
			s.pull = Math.min(MAX, dy * 0.5);
			setPull(s.pull);
			if (s.pull > 8 && e.cancelable) e.preventDefault(); // keep the page still while pulling
		};
		const onEnd = async () => {
			if (!s.active) return;
			s.active = false;
			const pulled = s.pull;
			if (pulled < TRIGGER) {
				setPull((s.pull = 0));
				return;
			}
			s.busy = true;
			setRefreshing(true);
			setPull(TRIGGER);
			try {
				await refreshRef.current?.();
			} finally {
				s.busy = false;
				setRefreshing(false);
				setPull((s.pull = 0));
			}
		};

		document.addEventListener('touchstart', onStart, { passive: true });
		document.addEventListener('touchmove', onMove, { passive: false });
		document.addEventListener('touchend', onEnd);
		document.addEventListener('touchcancel', onEnd);
		return () => {
			document.removeEventListener('touchstart', onStart);
			document.removeEventListener('touchmove', onMove);
			document.removeEventListener('touchend', onEnd);
			document.removeEventListener('touchcancel', onEnd);
		};
	}, [isFocused]);

	if (Platform.OS !== 'web' || (!pull && !refreshing)) return null;
	const ready = pull >= TRIGGER;
	return (
		<View pointerEvents='none' style={[styles.wrap, { top: top + pull - 46 }]}>
			<View
				style={[
					styles.bubble,
					{ backgroundColor: colors.surface, borderColor: ready ? colors.primary : colors.sunk },
				]}>
				{refreshing ? (
					<ActivityIndicator size='small' color={colors.primary} />
				) : (
					<MaterialCommunityIcons
						name='refresh'
						size={22}
						color={ready ? colors.primary : colors.muted}
						style={{ transform: [{ rotate: `${(pull / TRIGGER) * 270}deg` }] }}
					/>
				)}
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 50 },
	bubble: {
		width: 42,
		height: 42,
		borderRadius: 21,
		borderWidth: 2,
		alignItems: 'center',
		justifyContent: 'center',
		shadowColor: '#000',
		shadowOpacity: 0.18,
		shadowRadius: 8,
		shadowOffset: { width: 0, height: 3 },
		elevation: 4,
	},
});

export default PullToRefresh;
