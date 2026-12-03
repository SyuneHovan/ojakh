// Pick an ingredient from the list, or add a new one.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import apiClient from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { Divider } from './ornaments';

const AddIngredientModal = ({ visible, onClose, onAddIngredient }) => {
  const { colors, fonts } = useTheme();
  const styles = useMemo(() => getStyles(colors, fonts), [colors, fonts]);

  const [allIngredients, setAllIngredients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!visible) return;
    apiClient
      .get('/ingredients')
      .then((response) => setAllIngredients(response.data))
      .catch((error) => console.error('Failed to fetch ingredients for modal', error));
  }, [visible]);

  const term = searchTerm.trim();
  const filtered = useMemo(
    () =>
      term
        ? allIngredients.filter((i) => i.toLowerCase().includes(term.toLowerCase()))
        : allIngredients,
    [term, allIngredients]
  );
  const isNew = term.length > 0 && !filtered.some((i) => i.toLowerCase() === term.toLowerCase());

  const pick = (name) => {
    onAddIngredient(name);
    setSearchTerm('');
    onClose();
  };

  return (
    <Modal animationType='slide' visible={visible} onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Աւելացնել բաղադրիչ</Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole='button' accessibilityLabel='Փակել'>
            <MaterialCommunityIcons name='close' size={24} color={colors.text} />
          </Pressable>
        </View>
        <Divider color={colors.gold} style={{ alignSelf: 'center', marginBottom: 8 }} />

        <View style={styles.searchWrap}>
          <MaterialCommunityIcons name='magnify' size={22} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder='Փնտրել կամ գրել նորը…'
            placeholderTextColor={colors.muted}
            value={searchTerm}
            onChangeText={setSearchTerm}
            autoFocus
            onSubmitEditing={() => (isNew ? pick(term) : filtered[0] && pick(filtered[0]))}
          />
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item}
          keyboardShouldPersistTaps='handled'
          ListHeaderComponent={
            isNew ? (
              <Pressable style={styles.newRow} onPress={() => pick(term)} accessibilityRole='button'>
                <MaterialCommunityIcons name='plus' size={20} color={colors.onPrimary} />
                <Text style={styles.newRowText}>Աւելացնել «{term}»</Text>
              </Pressable>
            ) : null
          }
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}
              onPress={() => pick(item)}
              accessibilityRole='button'>
              <Text style={styles.rowText}>{item}</Text>
            </Pressable>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
};

const getStyles = (colors, fonts) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 6,
    },
    title: { color: colors.text, fontSize: 28, fontWeight: '600', fontFamily: fonts.display },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 16,
      marginBottom: 10,
      paddingHorizontal: 16,
      borderRadius: 999,
      backgroundColor: colors.sunk,
    },
    searchInput: { flex: 1, height: 48, fontSize: 16, color: colors.text, fontFamily: fonts.body },
    row: { paddingVertical: 14, paddingHorizontal: 18, marginHorizontal: 8, borderRadius: 12 },
    rowText: { color: colors.text, fontSize: 17, fontFamily: fonts.body },
    newRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 16,
      marginBottom: 8,
      padding: 14,
      borderRadius: 14,
      backgroundColor: colors.primary,
    },
    newRowText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600', fontFamily: fonts.body },
  });

export default AddIngredientModal;
