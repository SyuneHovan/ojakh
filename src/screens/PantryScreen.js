/** @format */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
	ActivityIndicator,
	FlatList,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import apiClient from '../api/client';
import { Sprig } from '../components/ornaments';
import PageHeader from '../components/PageHeader';
import { BOTTOM_SPACE, FloatingButton } from '../components/ui';
import { useTheme } from '../context/ThemeContext';
import { showAlert } from '../utils/dialogs';

const PantryScreen = ({ navigation }) => {
	const { colors, fonts } = useTheme();
	const styles = useMemo(() => getStyles(colors, fonts), [colors, fonts]);

	const [allIngredients, setAllIngredients] = useState([]);
	const [myPantry, setMyPantry] = useState([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState('');

	useEffect(() => {
		apiClient
			.get('/ingredients')
			.then((response) => setAllIngredients(response.data))
			.catch((error) => console.error('Failed to fetch ingredients', error))
			.finally(() => setLoading(false));
	}, []);

	const visible = useMemo(() => {
		const term = searchTerm.trim().toLowerCase();
		return term ? allIngredients.filter((i) => i.toLowerCase().includes(term)) : allIngredients;
	}, [searchTerm, allIngredients]);

	const toggle = (name) =>
		setMyPantry((current) =>
			current.includes(name) ? current.filter((i) => i !== name) : [...current, name]
		);

	const findRecipes = () => {
		if (myPantry.length === 0) {
			showAlert('Մառանը դատարկ է', 'Նախ նշիր քո ունեցած բաղադրիչները։');
			return;
		}
		navigation.navigate('Recipes', {
			screen: 'Recipes',
			params: { searchResults: myPantry },
		});
	};

	const header = (
		<View>
			<PageHeader
				compact
				eyebrow='ԻՄ ՄԱՌԱՆԸ'
				title='Ի՞նչ ունես տանը'
				subtitle='Նշիր բաղադրիչները, ու կը գտնենք՝ ինչ կարելի է եփել'
			/>
			<View style={styles.searchWrap}>
				<MaterialCommunityIcons name='magnify' size={22} color={colors.muted} />
				<TextInput
					style={styles.searchInput}
					placeholder='Փնտրել բաղադրիչ…'
					placeholderTextColor={colors.muted}
					value={searchTerm}
					onChangeText={setSearchTerm}
					accessibilityLabel='Փնտրել բաղադրիչ'
				/>
			</View>
			{myPantry.length > 0 ? (
				<View style={styles.selectedRow}>
					{myPantry.map((name) => (
						<Pressable
							key={name}
							onPress={() => toggle(name)}
							accessibilityRole='button'
							accessibilityLabel={`Հանել ${name}`}
							style={styles.selectedChip}>
							<Text style={styles.selectedChipText}>{name}</Text>
							<MaterialCommunityIcons name='close' size={14} color={colors.onPrimary} />
						</Pressable>
					))}
				</View>
			) : null}
		</View>
	);

	return (
		<View style={styles.container}>
			<FlatList
				data={loading ? [] : visible}
				keyExtractor={(item) => item}
				ListHeaderComponent={header}
				contentContainerStyle={{ paddingBottom: BOTTOM_SPACE }}
				keyboardShouldPersistTaps='handled'
				renderItem={({ item }) => {
					const selected = myPantry.includes(item);
					return (
						<Pressable
							onPress={() => toggle(item)}
							accessibilityRole='checkbox'
							accessibilityState={{ checked: selected }}
							style={({ pressed }) => [
								styles.row,
								selected && { backgroundColor: colors.surface },
								{ opacity: pressed ? 0.75 : 1 },
							]}>
							<View
								style={[styles.check, { backgroundColor: selected ? colors.check : colors.sunk }]}>
								{selected ? (
									<MaterialCommunityIcons name='check' size={16} color={colors.surface} />
								) : null}
							</View>
							<Text style={[styles.rowText, selected && styles.rowTextSelected]}>{item}</Text>
						</Pressable>
					);
				}}
				ListEmptyComponent={
					loading ? (
						<ActivityIndicator size='large' color={colors.primary} style={{ marginTop: 40 }} />
					) : (
						<View style={styles.empty}>
							<Sprig color={colors.gold} size={56} />
							<Text style={styles.emptyText}>Այդպիսի բաղադրիչ չգտնուեց։</Text>
						</View>
					)
				}
			/>
			<FloatingButton
				icon='silverware-fork-knife'
				label={myPantry.length ? `Գտնել բաղադրատոմս (${myPantry.length})` : 'Գտնել բաղադրատոմս'}
				muted={myPantry.length === 0}
				onPress={findRecipes}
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
			marginBottom: 10,
			paddingHorizontal: 16,
			borderRadius: 999,
			backgroundColor: colors.sunk,
		},
		searchInput: { flex: 1, height: 48, fontSize: 16, color: colors.text, fontFamily: fonts.body },
		selectedRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 10 },
		selectedChip: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			paddingVertical: 6,
			paddingHorizontal: 12,
			borderRadius: 999,
			backgroundColor: colors.primary,
		},
		selectedChipText: { color: colors.onPrimary, fontSize: 14, fontFamily: fonts.body },
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 14,
			marginHorizontal: 12,
			paddingVertical: 12,
			paddingHorizontal: 12,
			borderRadius: 14,
		},
		check: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
		rowText: { color: colors.text, fontSize: 17, fontFamily: fonts.body },
		rowTextSelected: { fontWeight: '600' },
		empty: { alignItems: 'center', paddingTop: 30, gap: 8 },
		emptyText: { color: colors.muted, fontSize: 15, fontFamily: fonts.body },
	});

export default PantryScreen;
