// Alerts and confirmations that work on mobile and on the web.
// React Native's Alert.alert does nothing in the browser, so on the web
// these use the browser's own alert and confirm dialogs.
import { Alert, Platform } from 'react-native';

export function showAlert(title, message) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

// Adds the server's reason to an error message, e.g.
// "Failed to delete the recipe. (401: Wrong or missing admin password.)"
export function describeError(baseMessage, error) {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const reason =
    (data && typeof data === 'object' && data.error) ||
    (typeof data === 'string' && data.length < 200 && data) ||
    error?.message;
  if (status) return `${baseMessage} (${status}${reason ? `: ${reason}` : ''})`;
  return reason ? `${baseMessage} (${reason})` : baseMessage;
}

// Resolves with true if the person confirms, false otherwise.
export function confirmAction(title, message, confirmText = 'OK') {
  if (Platform.OS === 'web') {
    return Promise.resolve(
      window.confirm(message ? `${title}\n\n${message}` : title)
    );
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmText, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}
