/** @format */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
	ActivityIndicator,
	Platform,
	Animated,
	RefreshControl,
	StyleSheet,
	Text,
	View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import apiClient, { EditCancelledError } from '../api/client';
import { Divider, Sparkle, Sprig, Tape, TornEdge } from '../components/ornaments';
import { BOTTOM_SPACE, Button, RecipeCover } from '../components/ui';
import { tagsOf } from '../utils/categories';
import { FadeIn, Pop, PressScale, useReducedMotion } from '../components/motion';
import PullToRefresh from '../components/PullToRefresh';
import { useTheme } from '../context/ThemeContext';
import { confirmAction, describeError, showAlert } from '../utils/dialogs';

const pad = (n) => String(n).padStart(2, '0');

const RecipeViewScreen = ({ route, navigation }) => {
	const { recipeId } = route.params;
	const { colors, fonts } = useTheme();
	const styles = useMemo(() => getStyles(colors, fonts), [colors, fonts]);
	const insets = useSafeAreaInsets();
	const reduced = useReducedMotion();
	const scrollY = useRef(new Animated.Value(0)).current;

	const [recipe, setRecipe] = useState(null);
	const [loading, setLoading] = useState(true);
	const [checkedIngredients, setCheckedIngredients] = useState([]);
	const [checkedSteps, setCheckedSteps] = useState([]);

	// Reload whenever the screen comes back into view, e.g. after editing.
	useFocusEffect(
		useCallback(() => {
			let active = true;
			const fetchRecipe = async () => {
				try {
					const response = await apiClient.get(`/recipes/${recipeId}`);
					if (active) setRecipe(response.data);
				} catch (error) {
					console.error('Failed to fetch recipe', error);
					if (active) setRecipe(null);
				} finally {
					if (active) setLoading(false);
				}
			};
			fetchRecipe();
			return () => {
				active = false;
			};
		}, [recipeId])
	);

	const [refreshing, setRefreshing] = useState(false);
	const refresh = async () => {
		setRefreshing(true);
		try {
			const response = await apiClient.get(`/recipes/${recipeId}`);
			setRecipe(response.data);
		} catch (error) {
			console.error('Failed to refresh recipe', error);
		} finally {
			setRefreshing(false);
		}
	};

	const toggle = (list, setList, index) =>
		setList(list.includes(index) ? list.filter((i) => i !== index) : [...list, index]);

	const goBack = () =>
		navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Recipes');

	const handleDelete = async () => {
		const confirmed = await confirmAction(
			'Ջնջե՞լ բաղադրատոմսը',
			`«${recipe.title}»-ը կը ջնջուի ընդմիշտ։`,
			'Ջնջել'
		);
		if (!confirmed) return;
		try {
			await apiClient.delete(`/recipes/${recipe.id}`);
			goBack();
		} catch (error) {
			if (error instanceof EditCancelledError) return;
			showAlert('Սխալ', describeError('Չյաջողուեց ջնջել բաղադրատոմսը։', error));
		}
	};

	const backButton = (
		<PressScale
			onPress={goBack}
			accessibilityRole='button'
			accessibilityLabel='Վերադառնալ'
			scaleTo={0.88}
			style={[styles.backButton, { top: Math.max(insets.top, 12) + 4 }]}>
			<MaterialCommunityIcons name='arrow-left' size={22} color={colors.text} />
		</PressScale>
	);

	if (loading) {
		return (
			<View style={[styles.container, styles.center]}>
				<ActivityIndicator size='large' color={colors.primary} />
			</View>
		);
	}

	if (!recipe) {
		return (
			<View style={[styles.container, styles.center]}>
				{backButton}
				<Sprig color={colors.gold} size={64} />
				<Text style={styles.missingTitle}>Բաղադրատոմսը չգտնուեց</Text>
				<Button label='Վերադառնալ' kind='secondary' onPress={goBack} style={{ marginTop: 16 }} />
			</View>
		);
	}

	const ingredients = recipe.ingredients || [];
	const steps = recipe.steps || [];
	const notes = (Array.isArray(recipe.notes) ? recipe.notes : []).filter(
		(n) => n?.header?.trim() || n?.description?.trim()
	);

	return (
		<View style={styles.container}>
			<PullToRefresh onRefresh={refresh} />
			<Animated.ScrollView
				contentContainerStyle={{ paddingBottom: BOTTOM_SPACE }}
				scrollEventThrottle={16}
				refreshControl={
					Platform.OS === 'web' ? undefined : (
						<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
					)
				}
				onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
					useNativeDriver: Platform.OS !== 'web',
				})}>
				<View style={{ overflow: 'hidden' }}>
					{/* The cover drifts a little slower than the page: a soft parallax. */}
					<Animated.View
						style={
							reduced
								? null
								: {
										transform: [
											{
												translateY: scrollY.interpolate({
													inputRange: [-200, 0, 400],
													outputRange: [-100, 0, 160],
													extrapolate: 'clamp',
												}),
											},
											{
												scale: scrollY.interpolate({
													inputRange: [-200, 0],
													outputRange: [1.4, 1],
													extrapolate: 'clamp',
												}),
											},
										],
								  }
						}>
						<RecipeCover
							uri={recipe.cover_image_url}
							position={recipe.cover_position}
							category={recipe.category}
							height={Platform.OS === 'web' ? 300 : 270}
							radius={0}
						/>
					</Animated.View>
					<TornEdge to={colors.background} fringe={colors.fringe} height={16} style={styles.heroEdge} />
				</View>

				<FadeIn style={styles.titleBlock}>
					<Text style={styles.eyebrow}>
						{tagsOf(recipe).join('  ·  ') || 'բաղադրատոմս'}
					</Text>
					<Text accessibilityRole='header' style={styles.title}>
						{recipe.title}
					</Text>
					<Divider color={colors.gold} style={{ marginTop: 10 }} />
					<View style={styles.actions}>
						<Button
							label='Խմբագրել'
							icon='pencil-outline'
							kind='secondary'
							onPress={() => navigation.navigate('RecipeForm', { recipeId: recipe.id })}
							style={styles.actionButton}
						/>
						<Button
							label='Ջնջել'
							icon='trash-can-outline'
							kind='danger'
							onPress={handleDelete}
							style={styles.actionButton}
						/>
					</View>
				</FadeIn>

				<FadeIn delay={120} style={styles.section}>
					<View style={styles.sectionHead}>
						<Text style={styles.sectionTitle}>Բաղադրիչներ</Text>
						<Text style={styles.sectionCount}>{ingredients.length}</Text>
					</View>
					{ingredients.length === 0 ? (
						<Text style={styles.note}>Բաղադրիչներ դեռ չկան։</Text>
					) : (
						ingredients.map((ingredient, index) => {
							const done = checkedIngredients.includes(index);
							return (
								<PressScale
									key={index}
									onPress={() => toggle(checkedIngredients, setCheckedIngredients, index)}
									accessibilityRole='checkbox'
									accessibilityState={{ checked: done }}
									scaleTo={0.98}
									style={styles.ingredientRow}>
									<View
										style={[
											styles.checkCircle,
											{ backgroundColor: done ? colors.check : colors.sunk },
										]}>
										<Pop active={done}>
											{done ? <MaterialCommunityIcons name='check' size={16} color={colors.surface} /> : null}
										</Pop>
									</View>
									<View style={styles.ingredientText}>
										<Text style={[styles.ingredientName, done && styles.done]}>{ingredient.name}</Text>
										{ingredient.amount ? (
											<Text style={[styles.amount, done && styles.done]}>{ingredient.amount}</Text>
										) : null}
									</View>
								</PressScale>
							);
						})
					)}
				</FadeIn>

				<View style={[styles.stepsBand, { backgroundColor: colors.olive }]}>
					<TornEdge from={colors.background} to={colors.olive} fringe={colors.fringe} height={14} style={styles.bandTop} />
					<Sprig color={colors.bandGold} size={54} style={styles.bandSprig} />
					<Sparkle color={colors.bandGold} size={10} style={styles.bandSparkle} />
					<Text style={[styles.sectionTitle, { color: colors.onOlive }]}>Պատրաստում</Text>
					{steps.length === 0 ? (
						<Text style={[styles.note, { color: colors.onOlive }]}>Քայլեր դեռ չկան։</Text>
					) : (
						steps.map((step, index) => {
							const done = checkedSteps.includes(index);
							return (
								<PressScale
									key={index}
									onPress={() => toggle(checkedSteps, setCheckedSteps, index)}
									accessibilityRole='checkbox'
									accessibilityState={{ checked: done }}
									scaleTo={0.98}
									style={[styles.step, done && { opacity: 0.55 }]}>
									<Text style={styles.stepNumber}>{pad(index + 1)}</Text>
									<View style={{ flex: 1 }}>
										{step.header ? (
											<Text style={[styles.stepHeader, done && styles.doneBand]}>{step.header}</Text>
										) : null}
										{step.description ? (
											<Text style={[styles.stepText, done && styles.doneBand]}>
												{step.description}
											</Text>
										) : null}
									</View>
									<Pop active={done}>
										{done ? <MaterialCommunityIcons name='check' size={20} color={colors.bandGold} /> : null}
									</Pop>
								</PressScale>
							);
						})
					)}
				</View>
				<TornEdge from={colors.olive} to={colors.background} fringe={colors.fringe} height={14} style={{ marginTop: -1 }} />

				{notes.length > 0 ? (
					<View style={styles.notesSection}>
						<View style={styles.sectionHead}>
							<Text style={styles.sectionTitle}>Նշումներ</Text>
							<Sparkle color={colors.gold} size={12} />
						</View>
						{notes.map((note, index) => (
							<View
								key={index}
								style={[
									styles.noteCard,
									{
										backgroundColor: colors.tints[index % colors.tints.length],
										transform: [{ rotate: index % 2 ? '0.6deg' : '-0.6deg' }],
									},
								]}>
								<Tape
									color={colors.tape}
									width={58}
									rotate={index % 2 ? 5 : -5}
									style={[styles.noteTape, index % 2 ? { right: 28 } : { left: 28 }]}
								/>
								{note.header?.trim() ? <Text style={styles.noteHeader}>{note.header.trim()}</Text> : null}
								{(note.description || '')
									.split('\n')
									.map((line) => line.trim())
									.filter(Boolean)
									.map((line, i) => {
										const bullet = /^[•\-–*]\s*/.test(line);
										const text = line.replace(/^[•\-–*]\s*/, '');
										return bullet ? (
											<View key={i} style={styles.noteBulletRow}>
												<Text style={styles.noteBullet}>✦</Text>
												<Text style={[styles.noteText, { flex: 1 }]}>{text}</Text>
											</View>
										) : (
											<Text key={i} style={styles.noteText}>
												{text}
											</Text>
										);
									})}
							</View>
						))}
					</View>
				) : null}
			</Animated.ScrollView>
			{backButton}
		</View>
	);
};

const getStyles = (colors, fonts) =>
	StyleSheet.create({
		container: { flex: 1, backgroundColor: colors.background },
		center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
		backButton: {
			position: 'absolute',
			left: 14,
			width: 42,
			height: 42,
			borderRadius: 21,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: colors.surface,
			zIndex: 5,
		},
		notesSection: { paddingHorizontal: 22, paddingTop: 22 },
		noteCard: {
			position: 'relative',
			borderRadius: 6,
			paddingHorizontal: 18,
			paddingTop: 20,
			paddingBottom: 16,
			marginTop: 18,
			marginBottom: 4,
		},
		noteTape: { position: 'absolute', top: -9 },
		noteHeader: {
			color: colors.tintLine,
			fontSize: 19,
			fontWeight: '600',
			fontFamily: fonts.display,
			marginBottom: 6,
		},
		noteText: { color: colors.text, fontSize: 16, lineHeight: 24, fontFamily: fonts.body, marginTop: 2 },
		noteBulletRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 2 },
		noteBullet: { color: colors.tintLine, fontSize: 12, lineHeight: 24 },
		heroEdge: { position: 'absolute', bottom: -1, left: 0, right: 0 },
		titleBlock: { paddingHorizontal: 22, paddingTop: 8, alignItems: 'center' },
		eyebrow: { color: colors.muted, fontSize: 15, fontFamily: fonts.body, textAlign: 'center' },
		title: {
			color: colors.text,
			fontSize: 32,
			lineHeight: 40,
			fontWeight: '600',
			textAlign: 'center',
			marginTop: 4,
			fontFamily: fonts.display,
		},
		actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
		actionButton: { paddingVertical: 10 },
		section: { paddingHorizontal: 22, paddingTop: 26, paddingBottom: 30 },
		sectionHead: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 12 },
		sectionTitle: {
			color: colors.text,
			fontSize: 24,
			fontWeight: '600',
			marginBottom: 12,
			fontFamily: fonts.display,
		},
		sectionCount: { color: colors.gold, fontSize: 22, fontWeight: '600', fontFamily: fonts.display },
		note: { color: colors.muted, fontSize: 15, fontFamily: fonts.body },
		ingredientRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, gap: 14 },
		checkCircle: {
			width: 26,
			height: 26,
			borderRadius: 13,
			alignItems: 'center',
			justifyContent: 'center',
		},
		ingredientText: { flex: 1 },
		ingredientName: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '600', fontFamily: fonts.body },
		amount: { color: colors.muted, fontSize: 15, lineHeight: 21, fontFamily: fonts.body },
		done: { textDecorationLine: 'line-through', color: colors.muted },
		stepsBand: { paddingHorizontal: 22, paddingTop: 22, paddingBottom: 22, marginTop: 12, position: 'relative' },
		bandTop: { position: 'absolute', top: -13, left: 0, right: 0 },
		bandSprig: { position: 'absolute', right: 14, top: 8, opacity: 0.8 },
		bandSparkle: { position: 'absolute', right: 80, top: 22 },
		step: { flexDirection: 'row', gap: 14, paddingVertical: 12, alignItems: 'flex-start' },
		stepNumber: {
			color: colors.bandGold,
			fontSize: 28,
			lineHeight: 34,
			fontWeight: '600',
			minWidth: 40,
			fontFamily: fonts.display,
		},
		stepHeader: {
			color: colors.onOlive,
			fontSize: 19,
			fontWeight: '600',
			marginBottom: 4,
			fontFamily: fonts.display,
		},
		stepText: { color: colors.onOlive, fontSize: 16, lineHeight: 25, fontFamily: fonts.body },
		doneBand: { textDecorationLine: 'line-through' },
		missingTitle: {
			color: colors.text,
			fontSize: 26,
			fontWeight: '600',
			marginTop: 10,
			fontFamily: fonts.display,
		},
	});

export default RecipeViewScreen;
