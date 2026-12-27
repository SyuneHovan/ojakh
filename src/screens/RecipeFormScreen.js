/** @format */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useMemo, useState } from 'react';
import {
	ActivityIndicator,
	KeyboardAvoidingView,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import apiClient, { EditCancelledError } from '../api/client';
import AddIngredientModal from '../components/AddIngredientModal';
import { Divider, Sprig } from '../components/ornaments';
import { BOTTOM_SPACE, Button, Chip } from '../components/ui';
import { normalizeTag, tagsOf } from '../utils/categories';
import ItemControls, { moveItem, withKey, withoutKey } from '../components/ItemControls';
import GrowingTextInput from '../components/GrowingTextInput';
import CoverEditor from '../components/CoverEditor';
import { DEFAULT_POSITION, normalizePosition } from '../components/CoverImage';
import { useTheme } from '../context/ThemeContext';
import { describeError, showAlert } from '../utils/dialogs';

const pad = (n) => String(n).padStart(2, '0');

// A recipe can hold each ingredient once: the same name twice becomes one line
// with both amounts ("100 գ + 50 գ"), in the place of the first.
const mergeDuplicates = (list) => {
	const out = [];
	const byName = new Map();
	for (const ing of list) {
		const key = ing.name.toLowerCase();
		const prev = byName.get(key);
		if (prev) {
			prev.amount = [prev.amount, ing.amount].filter((a) => a && a.trim()).join(' + ');
		} else {
			const copy = { ...ing };
			byName.set(key, copy);
			out.push(copy);
		}
	}
	return out;
};

const RecipeFormScreen = ({ route, navigation }) => {
	const { colors, fonts } = useTheme();
	const styles = useMemo(() => getStyles(colors, fonts), [colors, fonts]);

	const recipeId = route.params?.recipeId;
	const isEditing = !!recipeId;

	const [title, setTitle] = useState('');
	const [categories, setCategories] = useState([]);
	const [categoryInput, setCategoryInput] = useState('');
	const [knownCategories, setKnownCategories] = useState([]);
	const [ingredients, setIngredients] = useState([]);
	const [steps, setSteps] = useState([withKey({ header: '', description: '' })]);
	const [notes, setNotes] = useState([]);
	const [loading, setLoading] = useState(false);
	const [saving, setSaving] = useState(false);
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [imageUri, setImageUri] = useState(null);
	const [newImageBase64, setNewImageBase64] = useState(null);
	const [coverPosition, setCoverPosition] = useState(DEFAULT_POSITION);

	useEffect(() => {
		navigation.setOptions({ title: isEditing ? 'Խմբագրել' : 'Նոր բաղադրատոմս' });
	}, [navigation, isEditing]);

	useEffect(() => {
		apiClient
			.get('/categories')
			.then((response) => setKnownCategories(response.data))
			.catch(() => {});
	}, []);

	useEffect(() => {
		if (!isEditing) return;
		const fetchRecipe = async () => {
			setLoading(true);
			try {
				const { data: recipe } = await apiClient.get(`/recipes/${recipeId}`);
				setTitle(recipe.title);
				setCategories(tagsOf(recipe).map(normalizeTag));
				setImageUri(recipe.cover_image_url || null);
				setCoverPosition(normalizePosition(recipe.cover_position));
				setIngredients((recipe.ingredients || []).map(withKey));
				setSteps((recipe.steps?.length > 0 ? recipe.steps : [{ header: '', description: '' }]).map(withKey));
				setNotes((Array.isArray(recipe.notes) ? recipe.notes : []).map(withKey));
			} catch (error) {
				console.error('Failed to fetch recipe for editing', error);
			} finally {
				setLoading(false);
			}
		};
		fetchRecipe();
	}, [recipeId, isEditing]);

	const handlePickImage = async () => {
		const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (permission.granted === false) {
			showAlert('Թոյլտուութիւն է պէտք', 'Նկար աւելացնելու համար թոյլատրիր լուսանկարների հասանելիութիւնը։');
			return;
		}
		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ImagePicker.MediaTypeOptions.Images,
			quality: 0.5,
			base64: true,
		});
		if (!result.canceled) {
			setImageUri(result.assets[0].uri);
			setNewImageBase64(`data:image/jpeg;base64,${result.assets[0].base64}`);
			setCoverPosition(DEFAULT_POSITION);
		}
	};

	const handleSaveRecipe = async () => {
		if (!title.trim()) {
			showAlert('Վերնագիրը պակասում է', 'Գրիր բաղադրատոմսի անունը։');
			return;
		}
		setSaving(true);
		try {
			let finalImageUrl = imageUri;
			if (newImageBase64) {
				try {
					const upload = await apiClient.post('/upload', {
						filename: `${Date.now()}.jpg`,
						body: newImageBase64,
					});
					finalImageUrl = upload.data.url;
				} catch (error) {
					if (error instanceof EditCancelledError) return;
					showAlert('Սխալ', describeError('Չյաջողուեց բեռնել նկարը։', error));
					return;
				}
			}

			const allTags = [...new Set([...categories, normalizeTag(categoryInput)].filter(Boolean))];
			const recipeData = {
				title: title.trim(),
				categories: allTags,
				category: allTags[0] || '',
				cover_image_url: finalImageUrl,
				cover_position: finalImageUrl ? coverPosition : null,
				ingredients: mergeDuplicates(
					ingredients
						.map(withoutKey)
						.map((ing) => ({ ...ing, name: (ing.name || '').trim() }))
						.filter((ing) => ing.name)
				),
				steps: steps.map(withoutKey).filter((s) => s.header?.trim() || s.description?.trim()),
				notes: notes.map(withoutKey).filter((n) => n.header?.trim() || n.description?.trim()),
			};

			if (isEditing) {
				await apiClient.put(`/recipes/${recipeId}`, recipeData);
				navigation.goBack();
			} else {
				const { data } = await apiClient.post('/recipes', recipeData);
				navigation.replace('RecipeView', { recipeId: data.id });
			}
		} catch (error) {
			if (error instanceof EditCancelledError) return;
			showAlert('Սխալ', describeError('Չյաջողուեց պահել բաղադրատոմսը։', error));
		} finally {
			setSaving(false);
		}
	};

	const addTag = (text) => {
		const tag = normalizeTag(text);
		if (tag && !categories.includes(tag)) setCategories([...categories, tag]);
		setCategoryInput('');
	};
	const removeTag = (tag) => setCategories(categories.filter((t) => t !== tag));
	// A comma ends a tag, so several can be typed in one go.
	const onCategoryInput = (text) => {
		if (/[,،]/.test(text)) {
			const parts = text.split(/[,،]/);
			const rest = parts.pop();
			const added = parts.map(normalizeTag).filter((t) => t && !categories.includes(t));
			if (added.length) setCategories([...categories, ...new Set(added)]);
			setCategoryInput(rest);
		} else {
			setCategoryInput(text);
		}
	};
	const typed = normalizeTag(categoryInput);
	const knownTags = [...new Set(knownCategories.map(normalizeTag))];
	const tagSuggestions = knownTags.filter((c) => !categories.includes(c) && (!typed || c.includes(typed)));
	const newTag = typed && !knownTags.includes(typed) && !categories.includes(typed) ? typed : '';

	const updateIngredient = (index, field, value) =>
		setIngredients(ingredients.map((ing, i) => (i === index ? { ...ing, [field]: value } : ing)));
	const removeIngredient = (index) => setIngredients(ingredients.filter((_, i) => i !== index));
	const addIngredient = (name) => setIngredients([...ingredients, withKey({ name, amount: '' })]);
	const moveIngredient = (index, dir) => setIngredients(moveItem(ingredients, index, dir));

	const updateStep = (index, field, value) =>
		setSteps(steps.map((step, i) => (i === index ? { ...step, [field]: value } : step)));
	const addStep = () => setSteps([...steps, withKey({ header: '', description: '' })]);
	const removeStep = (index) => setSteps(steps.filter((_, i) => i !== index));
	const moveStep = (index, dir) => setSteps(moveItem(steps, index, dir));

	const updateNote = (index, field, value) =>
		setNotes(notes.map((note, i) => (i === index ? { ...note, [field]: value } : note)));
	const addNote = () => setNotes([...notes, withKey({ header: '', description: '' })]);
	const removeNote = (index) => setNotes(notes.filter((_, i) => i !== index));
	const moveNote = (index, dir) => setNotes(moveItem(notes, index, dir));

	if (loading) {
		return (
			<View style={[styles.screen, styles.center]}>
				<ActivityIndicator size='large' color={colors.primary} />
			</View>
		);
	}

	return (
		<View style={styles.screen}>
			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
				<ScrollView
					keyboardShouldPersistTaps='handled'
					contentContainerStyle={styles.content}>
					{imageUri ? (
						<CoverEditor
							uri={imageUri}
							position={coverPosition}
							onChange={setCoverPosition}
							onReplace={handlePickImage}
						/>
					) : (
					<Pressable
						onPress={handlePickImage}
						accessibilityRole='button'
						accessibilityLabel='Աւելացնել լուսանկար'
						style={styles.imagePicker}>
							<View style={styles.imagePlaceholder}>
								<Sprig color={colors.gold} size={46} />
								<Text style={styles.imagePlaceholderText}>Աւելացնել լուսանկար</Text>
								<Text style={styles.hint}>Առանց նկարի կ՚երեւայ կատեգորիայի նկարազարդումը</Text>
							</View>
					</Pressable>
					)}

					<Text style={styles.label}>Անուն</Text>
					<TextInput
						style={styles.input}
						value={title}
						onChangeText={setTitle}
						placeholder='Օրինակ՝ տատիկի գաթան'
						placeholderTextColor={colors.muted}
					/>

					<Text style={styles.label}>Կատեգորիաներ</Text>
					{categories.length > 0 ? (
						<View style={styles.tagRow}>
							{categories.map((tag) => (
								<Pressable
									key={tag}
									onPress={() => removeTag(tag)}
									accessibilityRole='button'
									accessibilityLabel={`Հեռացնել «${tag}» կատեգորիան`}
									style={styles.tag}>
									<Text style={styles.tagText}>{tag}</Text>
									<MaterialCommunityIcons name='close' size={15} color={colors.onPrimary} />
								</Pressable>
							))}
						</View>
					) : null}
					<TextInput
						style={styles.input}
						value={categoryInput}
						onChangeText={onCategoryInput}
						onSubmitEditing={() => addTag(categoryInput)}
						blurOnSubmit={false}
						returnKeyType='done'
						placeholder={categories.length ? 'Եւս մէկը…' : 'Գրիր կամ ընտրիր՝ նախաճաշ, ապուր, քաղցր…'}
						placeholderTextColor={colors.muted}
					/>
					{tagSuggestions.length > 0 || newTag ? (
						<View style={[styles.tagRow, { marginTop: 8 }]}>
							{tagSuggestions.map((c) => (
								<Chip key={c} label={c} onPress={() => addTag(c)} />
							))}
							{newTag ? <Chip label={`+ «${newTag}» (նոր)`} selected onPress={() => addTag(newTag)} /> : null}
						</View>
					) : null}

					<Divider color={colors.gold} style={styles.divider} />

					<Text style={styles.sectionTitle}>Բաղադրիչներ</Text>
					{ingredients.map((ing, index) => (
						<View key={ing._key || index} style={styles.ingredientRow}>
							<View style={styles.ingredientFields}>
								<TextInput
									style={styles.ingredientNameInput}
									placeholder='բաղադրիչ'
									value={ing.name}
									onChangeText={(text) => updateIngredient(index, 'name', text)}
									placeholderTextColor={colors.muted}
									accessibilityLabel={`Բաղադրիչ ${index + 1}, անուն`}
								/>
								<GrowingTextInput
									minHeight={40}
									style={styles.amountInput}
									placeholder='քանակ'
									value={ing.amount}
									onChangeText={(text) => updateIngredient(index, 'amount', text)}
									placeholderTextColor={colors.muted}
									accessibilityLabel={`${ing.name || 'Բաղադրիչ'}, քանակ`}
								/>
							</View>
							<ItemControls
								index={index}
								count={ingredients.length}
								onMove={moveIngredient}
								onRemove={removeIngredient}
								name={ing.name || `բաղադրիչ ${index + 1}`}
							/>
						</View>
					))}
					<Button
						label='Աւելացնել բաղադրիչ'
						icon='plus'
						kind='secondary'
						onPress={() => setIsModalVisible(true)}
						style={styles.addButton}
					/>

					<Divider color={colors.gold} style={styles.divider} />

					<Text style={styles.sectionTitle}>Պատրաստում</Text>
					{steps.map((step, index) => (
						<View key={step._key || index} style={styles.stepCard}>
							<View style={styles.stepHead}>
								<Text style={styles.stepNumber}>{pad(index + 1)}</Text>
								<ItemControls
									index={index}
									count={steps.length}
									onMove={moveStep}
									onRemove={removeStep}
									canRemove={steps.length > 1}
									name={`քայլ ${index + 1}`}
								/>
							</View>
							<TextInput
								style={styles.input}
								placeholder='Քայլի անուն'
								value={step.header}
								onChangeText={(text) => updateStep(index, 'header', text)}
								placeholderTextColor={colors.muted}
							/>
							<GrowingTextInput
								style={[styles.input, styles.multiline]}
								placeholder='Նկարագրիր, թէ ինչ անել…'
								value={step.description}
								onChangeText={(text) => updateStep(index, 'description', text)}
								placeholderTextColor={colors.muted}
							/>
						</View>
					))}
					<Button label='Աւելացնել քայլ' icon='plus' kind='secondary' onPress={addStep} style={styles.addButton} />

					<Divider color={colors.gold} style={styles.divider} />

					<Text style={styles.sectionTitle}>Նշումներ</Text>
					<Text style={styles.hint}>
						Ըստ ցանկութեան՝ խորհուրդներ, փոփոխութիւններ, պահպանում։ Տողը «•»-ով սկսիր՝ կէտանիշ լինելու համար։
					</Text>
					{notes.map((note, index) => (
						<View key={note._key || index} style={styles.stepCard}>
							<View style={styles.stepHead}>
								<MaterialCommunityIcons name='note-text-outline' size={22} color={colors.gold} />
								<ItemControls
									index={index}
									count={notes.length}
									onMove={moveNote}
									onRemove={removeNote}
									name={`նշում ${index + 1}`}
								/>
							</View>
							<TextInput
								style={styles.input}
								placeholder='Վերնագիր, օր.՝ Պահպանում'
								value={note.header}
								onChangeText={(text) => updateNote(index, 'header', text)}
								placeholderTextColor={colors.muted}
							/>
							<GrowingTextInput
								style={[styles.input, styles.multiline]}
								placeholder='• Սառնարանում՝ 1 շաբաթ'
								value={note.description}
								onChangeText={(text) => updateNote(index, 'description', text)}
								placeholderTextColor={colors.muted}
							/>
						</View>
					))}
					<Button label='Աւելացնել նշում' icon='plus' kind='secondary' onPress={addNote} style={styles.addButton} />

					<Button label='Չեղարկել' kind='ghost' onPress={() => navigation.goBack()} style={styles.cancelButton} />
				</ScrollView>
			</KeyboardAvoidingView>

			{/* Always visible at the top, so saving never needs a scroll to the end. */}
			<View style={styles.saveFloat} pointerEvents='box-none'>
				<Button
					label={saving ? 'Պահուում է…' : 'Պահել'}
					icon='check'
					onPress={handleSaveRecipe}
					disabled={saving}
					style={styles.saveButton}
				/>
			</View>

			<AddIngredientModal
				visible={isModalVisible}
				onClose={() => setIsModalVisible(false)}
				onAddIngredient={addIngredient}
			/>
		</View>
	);
};

const getStyles = (colors, fonts) =>
	StyleSheet.create({
		screen: { flex: 1, backgroundColor: colors.background },
		center: { alignItems: 'center', justifyContent: 'center' },
		content: { padding: 18, paddingTop: 70, paddingBottom: BOTTOM_SPACE },
		imagePicker: {
			height: 200,
			borderRadius: 22,
			backgroundColor: colors.sunk,
			overflow: 'hidden',
			marginBottom: 18,
		},
		imagePreview: { width: '100%', height: '100%' },
		imageBadge: {
			position: 'absolute',
			right: 12,
			bottom: 12,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			paddingVertical: 6,
			paddingHorizontal: 12,
			borderRadius: 999,
			backgroundColor: colors.surface,
		},
		imageBadgeText: { color: colors.text, fontSize: 14, fontFamily: fonts.body },
		imagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 16 },
		imagePlaceholderText: {
			color: colors.text,
			fontSize: 20,
			fontWeight: '600',
			fontFamily: fonts.display,
		},
		tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
		tag: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			paddingLeft: 14,
			paddingRight: 10,
			paddingVertical: 7,
			borderRadius: 999,
			backgroundColor: colors.primary,
		},
		tagText: { color: colors.onPrimary, fontSize: 15, fontFamily: fonts.body },
		hint: { color: colors.muted, fontSize: 13, textAlign: 'center', fontFamily: fonts.body },
		hint: { color: colors.muted, fontSize: 14, lineHeight: 20, marginBottom: 10, fontFamily: fonts.body },
		label: { color: colors.muted, fontSize: 14, marginBottom: 6, marginTop: 6, fontFamily: fonts.body },
		input: {
			minHeight: 48,
			borderRadius: 14,
			paddingHorizontal: 14,
			paddingVertical: 12,
			marginBottom: 10,
			fontSize: 16,
			color: colors.text,
			backgroundColor: colors.sunk,
			fontFamily: fonts.body,
		},
		multiline: { textAlignVertical: 'top' },
		chipRow: { marginBottom: 4 },
		divider: { alignSelf: 'center', marginVertical: 22 },
		sectionTitle: {
			color: colors.text,
			fontSize: 24,
			fontWeight: '600',
			marginBottom: 12,
			fontFamily: fonts.display,
		},
		ingredientRow: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			paddingVertical: 8,
			paddingLeft: 12,
			paddingRight: 4,
			marginBottom: 8,
			borderRadius: 14,
			backgroundColor: colors.surface,
		},
		ingredientFields: { flex: 1, gap: 6 },
		ingredientNameInput: {
			height: 40,
			borderRadius: 10,
			paddingHorizontal: 10,
			fontSize: 16,
			fontWeight: '600',
			color: colors.text,
			backgroundColor: colors.sunk,
			fontFamily: fonts.body,
		},
		amountInput: {
			paddingVertical: 9,
			textAlignVertical: 'top',
			borderRadius: 10,
			paddingHorizontal: 10,
			fontSize: 15,
			color: colors.text,
			backgroundColor: colors.sunk,
			fontFamily: fonts.body,
		},
		addButton: { marginTop: 4 },
		stepCard: { padding: 14, borderRadius: 18, backgroundColor: colors.surface, marginBottom: 12 },
		stepHead: {
			flexDirection: 'row',
			justifyContent: 'space-between',
			alignItems: 'center',
			marginBottom: 8,
		},
		stepNumber: { color: colors.gold, fontSize: 28, fontWeight: '600', fontFamily: fonts.display },
		saveFloat: { position: 'absolute', top: 10, right: 14, zIndex: 10 },
		saveButton: {
			paddingHorizontal: 22,
			shadowColor: '#000',
			shadowOpacity: 0.22,
			shadowRadius: 10,
			shadowOffset: { width: 0, height: 4 },
			elevation: 6,
		},
		cancelButton: { marginTop: 24 },
	});

export default RecipeFormScreen;
