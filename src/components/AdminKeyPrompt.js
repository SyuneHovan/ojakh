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
  const { colors } = useTheme();
  const styles = getStyles(colors);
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
          <Text style={styles.title}>Admin password</Text>
          <Text style={styles.body}>
            {message || 'Enter the password to save changes.'}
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
            placeholder='Password'
            placeholderTextColor={colors.subtleText}
            accessibilityLabel='Admin password'
          />
          <View style={styles.row}>
            <Pressable
              style={[styles.button, styles.secondary]}
              onPress={() => finish(null)}
              accessibilityRole='button'>
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.button, styles.primary]}
              onPress={submit}
              accessibilityRole='button'>
              <Text style={styles.primaryText}>Continue</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const getStyles = (colors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.55)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: colors.background,
      borderRadius: 16,
      padding: 20,
      gap: 12,
    },
    title: { color: colors.white, fontSize: 18, fontWeight: '600' },
    body: { color: colors.subtleText, fontSize: 14 },
    input: {
      borderWidth: 1,
      borderColor: colors.accent,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: colors.white,
      fontSize: 16,
    },
    row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
    button: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
    primary: { backgroundColor: colors.primary },
    primaryText: { color: colors.white, fontWeight: '600' },
    secondary: { backgroundColor: 'transparent' },
    secondaryText: { color: colors.subtleText },
  });

export default AdminKeyPrompt;
