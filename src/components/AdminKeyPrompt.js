// Asks for the admin password when the app tries to create, edit or delete.
// Mounted once in App.js; the API client opens it through registerAdminKeyRequester.
import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { registerAdminKeyRequester } from '../api/adminKey';
import { useTheme } from '../context/ThemeContext';

const AdminKeyPrompt = () => {
  const { colors, fonts } = useTheme();
  const styles = getStyles(colors, fonts);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [value, setValue] = useState('');
  const resolverRef = useRef(null);

  useEffect(
    () =>
      registerAdminKeyRequester(
        (msg) =>
          new Promise((resolve) => {
            // If a prompt is already open, cancel the older request.
            resolverRef.current?.(null);
            resolverRef.current = resolve;
            setMessage(msg || '');
            setValue('');
            setVisible(true);
          })
      ),
    []
  );

  const finish = (result) => {
    setVisible(false);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(result);
  };

  const submit = () => {
    const key = value.trim();
    if (key) finish(key);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={() => finish(null)}>
      <View style={styles.backdrop}>
        <View
          style={styles.card}
          accessibilityViewIsModal>
          <Text style={styles.title}>Գաղտնաբառ</Text>
          <Text style={styles.body}>
            {message || 'Փոփոխութիւնները պահելու համար գրիր գաղտնաբառը։'}
          </Text>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            onSubmitEditing={submit}
            secureTextEntry
            autoFocus
            autoCapitalize='none'
            autoCorrect={false}
            placeholder='Գաղտնաբառ'
            placeholderTextColor={colors.muted}
            accessibilityLabel='Գաղտնաբառ'
          />
          <View style={styles.row}>
            <Pressable
              style={[styles.button, styles.secondary]}
              onPress={() => finish(null)}
              accessibilityRole='button'>
              <Text style={styles.secondaryText}>Չեղարկել</Text>
            </Pressable>
            <Pressable
              style={[styles.button, styles.primary]}
              onPress={submit}
              accessibilityRole='button'>
              <Text style={styles.primaryText}>Շարունակել</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const getStyles = (colors, fonts) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 22,
      gap: 12,
    },
    title: { color: colors.text, fontSize: 26, fontWeight: '600', fontFamily: fonts.display },
    body: { color: colors.muted, fontSize: 15, lineHeight: 22, fontFamily: fonts.body },
    input: {
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: colors.text,
      backgroundColor: colors.sunk,
      fontSize: 16,
      fontFamily: fonts.body,
    },
    row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
    button: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999 },
    primary: { backgroundColor: colors.primary },
    primaryText: { color: colors.onPrimary, fontWeight: '600', fontFamily: fonts.body },
    secondary: { backgroundColor: 'transparent' },
    secondaryText: { color: colors.text, fontFamily: fonts.body },
  });

export default AdminKeyPrompt;
