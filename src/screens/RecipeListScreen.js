/** @format */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useEffect, useMemo, useState } from 'react';
import {
	ActivityIndicator,
	FlatList,
	Pressable,
	ScrollView,
	Platform,
	RefreshControl,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import apiClient from '../api/client';
import { Divider, Dragonfly, Tape, TornEdge } from '../components/ornaments';
import PageHeader from '../components/PageHeader';
import { BOTTOM_SPACE, Chip, FloatingButton, RecipeCover } from '../components/ui';
import { normalizeTag, tagsOf } from '../utils/categories';
import { FadeIn, Hover, PressScale } from '../components/motion';
import PullToRefresh from '../components/PullToRefresh';
import { useTheme } from '../context/ThemeContext';

const pad = (n) => String(n).padStart(2, '0');

const RecipeListScreen = ({ route }) => {
	const { colors, fonts } = useTheme();
	const styles = useMemo(() => getStyles(colors, fonts), [colors, fonts]);
	const navigation = useNavigation();
	const isFocused = useIsFocused();
	const searchResults = route.params?.searchResults;

	const [allRecipes, setAllRecipes] = useState([]);
	const [categories, setCategories] = useState([]);
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedCategory, setSelectedCategory] = useState('');
	const [pantryMatch, setPantryMatch] = useState(null); // ingredients used for the current pantry search
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState(false);

	useEffect(() => {
		if (!isFocused) return;
		const load = async () => {
			setLoading(true);
			setLoadError(false);
			try {
				if (searchResults) {
					const response = await apiClient.post('/recipes/find-by-ingredients', {
						myIngredients: searchResults,
					});
					setAllRecipes(response.data);
					setPantryMatch(searchResults);
					navigation.setParams({ searchResults: undefined });
				} else if (!pantryMatch) {
					const [recipesResponse, categoriesResponse] = await Promise.all([
						apiClient.get('/recipes'),
						apiClient.get('/categories'),
					]);
					setAllRecipes(recipesResponse.data);
					setCategories(categoriesResponse.data);
				}
			} catch (error) {
				console.error('Error loading recipes:', error);
				setLoadError(true);
			} finally {
				setLoading(false);
			}
		};
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isFocused, searchResults, pantryMatch]);

	// Pull to refresh: load the same list again (the pantry search, if one is on).
	const [refreshing, setRefreshing] = useState(false);
	const refresh = async () => {
		setRefreshing(true);
		try {
			if (pantryMatch) {
				const response = await apiClient.post('/recipes/find-by-ingredients', { myIngredients: pantryMatch });
				setAllRecipes(response.data);
			} else {
				const [recipesResponse, categoriesResponse] = await Promise.all([
					apiClient.get('/recipes'),
					apiClient.get('/categories'),
				]);
				setAllRecipes(recipesResponse.data);
				setCategories(categoriesResponse.data);
			}
			setLoadError(false);
		} catch (error) {
			console.error('Error refreshing recipes:', error);
			setLoadError(true);
		} finally {
			setRefreshing(false);
		}
	};

	const filteredRecipes = useMemo(() => {
		const term = searchTerm.trim().toLowerCase();
		return allRecipes.filter(
			(recipe) =>
				(!term || recipe.title.toLowerCase().includes(term)) &&
				(!selectedCategory || tagsOf(recipe).map(normalizeTag).includes(normalizeTag(selectedCategory)))
		);
	}, [allRecipes, searchTerm, selectedCategory]);

	const clearPantryMatch = () => {
		setPantryMatch(null);
		setSelectedCategory('');
	};

	// Each card is a scrap of paper: a taped photo and a torn bottom edge,
	// tilted very slightly, alternating left and right.
	const renderRecipeItem = ({ item, index }) => (
		<FadeIn delay={Math.min(index, 8) * 70} style={styles.cardWrap}>
		<PressScale
			scaleTo={0.96}
			style={{ transform: [{ rotate: index % 2 ? '0.6deg' : '-0.6deg' }] }}
			onPress={() => navigation.navigate('RecipeView', { recipeId: item.id })}
			accessibilityRole='button'
			accessibilityLabel={item.title}>
			<View style={styles.card}>
				<RecipeCover uri={item.cover_image_url} position={item.cover_position} category={item.category} height={112} radius={3} />
				<Tape color={colors.tape} rotate={index % 2 ? 5 : -5} style={styles.tape} />
				<View style={styles.cardText}>
					<Text style={styles.cardNumber} numberOfLines={1}>
						№ {pad(index + 1)}
						{tagsOf(item).length ? `  ·  ${tagsOf(item).join(', ')}` : ''}
					</Text>
					<Text style={styles.cardTitle} numberOfLines={2}>
						{item.title}
					</Text>
					{pantryMatch && item.match_count ? (
						<Text style={styles.cardMatch} numberOfLines={1}>
							{item.match_count} բաղադրիչ ունես
						</Text>
					) : null}
				</View>
			</View>
			<TornEdge to={colors.background} from={colors.surface} height={10} />
		</PressScale>
		</FadeIn>
	);

	const header = (
		<View>
			<PageHeader
				eyebrow='խոհանոցային օրագիր'
				title='Օջախ'
				subtitle='Տան համերը՝ մէկ տեղում'
			/>

			<View style={styles.searchWrap}>
				<MaterialCommunityIcons name='magnify' size={22} color={colors.muted} />
				<TextInput
					style={styles.searchInput}
					placeholder='Փնտրել՝ դոլմա, ապուր…'
					placeholderTextColor={colors.muted}
					value={searchTerm}
					onChangeText={setSearchTerm}
					accessibilityLabel='Փնտրել բաղադրատոմս'
					returnKeyType='search'
				/>
				{searchTerm ? (
					<Pressable onPress={() => setSearchTerm('')} hitSlop={10} accessibilityLabel='Մաքրել որոնումը'>
						<MaterialCommunityIcons name='close' size={20} color={colors.muted} />
					</Pressable>
				) : null}
			</View>

			{pantryMatch ? (
				<View style={styles.pantryBanner}>
					<Text style={styles.pantryText}>
						Բաղադրատոմսեր քո մառանից՝ {pantryMatch.join(', ')}
					</Text>
					<Pressable onPress={clearPantryMatch} hitSlop={8} accessibilityRole='button'>
						<Text style={styles.pantryClear}>Տեսնել բոլորը</Text>
					</Pressable>
				</View>
			) : (
				<ScrollView
					horizontal
					showsHorizontalScrollIndicator={false}
					contentContainerStyle={styles.chips}>
					<Chip label='բոլորը' selected={!selectedCategory} onPress={() => setSelectedCategory('')} />
					{categories.map((category) => (
						<Chip
							key={category}
							label={category.toLowerCase()}
							selected={selectedCategory === category}
							onPress={() => setSelectedCategory(selectedCategory === category ? '' : category)}
						/>
					))}
				</ScrollView>
			)}
			<Divider color={colors.gold} style={styles.divider} />
		</View>
	);

	const empty = loading ? (
		<ActivityIndicator size='large' color={colors.primary} style={{ marginTop: 40 }} />
	) : (
		<View style={styles.empty}>
			<Hover>
				<Dragonfly color={colors.gold} size={72} />
			</Hover>
			<Text style={styles.emptyTitle}>
				{loadError ? 'Չյաջողուեց բեռնել' : 'Այստեղ դեռ ոչինչ չկայ'}
			</Text>
			<Text style={styles.emptyText}>
				{loadError
					? 'Ստուգիր կապը ու նորից փորձիր։'
					: searchTerm || selectedCategory
					? 'Փորձիր այլ բառ կամ կատեգորիա։'
					: 'Աւելացրու առաջին բաղադրատոմսը։'}
			</Text>
		</View>
	);

	return (
		<View style={styles.container}>
			<PullToRefresh onRefresh={refresh} />
			<FlatList
				data={loading ? [] : filteredRecipes}
				renderItem={renderRecipeItem}
				keyExtractor={(item) => String(item.id)}
				numColumns={2}
				ListHeaderComponent={header}
				refreshControl={
					Platform.OS === 'web' ? undefined : (
						<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
					)
				}
				ListEmptyComponent={empty}
				columnWrapperStyle={styles.row}
				contentContainerStyle={{ paddingBottom: BOTTOM_SPACE }}
				keyboardShouldPersistTaps='handled'
			/>
			<FloatingButton
				label='Նոր բաղադրատոմս'
				onPress={() => navigation.navigate('RecipeForm')}
			/>
		</View>
	);
};

const getStyles = (colors, fonts) =>
	StyleSheet.create({
		container: { flex: 1, backgroundColor: colors.background },
		searchWrap: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 8,
			marginHorizontal: 16,
			marginTop: 6,
			paddingHorizontal: 16,
			borderRadius: 999,
			backgroundColor: colors.sunk,
		},
		searchInput: {
			flex: 1,
			height: 48,
			fontSize: 16,
			color: colors.text,
			fontFamily: fonts.body,
		},
		chips: { paddingHorizontal: 16, paddingVertical: 14 },
		pantryBanner: {
			marginHorizontal: 16,
			marginTop: 14,
			padding: 14,
			borderRadius: 16,
			backgroundColor: colors.surface,
			gap: 6,
		},
		pantryText: { color: colors.text, fontSize: 15, lineHeight: 22, fontFamily: fonts.body },
		pantryClear: { color: colors.primary, fontSize: 15, fontWeight: '600', fontFamily: fonts.body },
		divider: { alignSelf: 'center', marginBottom: 10 },
		row: { paddingHorizontal: 9 },
		cardWrap: { flex: 1, maxWidth: '50%', marginHorizontal: 7, marginVertical: 9 },
		card: {
			padding: 7,
			paddingBottom: 4,
			borderTopLeftRadius: 4,
			borderTopRightRadius: 4,
			backgroundColor: colors.surface,
		},
		tape: { position: 'absolute', top: -2, alignSelf: 'center' },
		cardText: { paddingHorizontal: 4, paddingTop: 8 },
		cardNumber: { color: colors.muted, fontSize: 12, fontFamily: fonts.body },
		cardTitle: {
			color: colors.text,
			fontSize: 17,
			lineHeight: 22,
			fontWeight: '600',
			marginTop: 3,
			minHeight: 44,
			fontFamily: fonts.display,
		},
		cardMatch: { color: colors.primary, fontSize: 13, marginTop: 4, fontWeight: '500', fontFamily: fonts.body },
		empty: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 30, gap: 8 },
		emptyTitle: {
			color: colors.text,
			fontSize: 24,
			fontWeight: '600',
			textAlign: 'center',
			fontFamily: fonts.display,
		},
		emptyText: { color: colors.muted, fontSize: 15, textAlign: 'center', fontFamily: fonts.body },
	});

export default RecipeListScreen;
