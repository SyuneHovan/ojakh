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

// Adds a short reason to an error message, e.g.
// "Չյաջողուեց ջնջել բաղադրատոմսը։ (401՝ գաղտնաբառը սխալ է)"
const REASONS = {
  401: 'գաղտնաբառը սխալ է',
  404: 'չգտնուեց',
  413: 'նկարը չափազանց մեծ է',
  500: 'սերուերի սխալ',
  503: 'խմբագրումը սերուերում կարգաւորուած չէ',
};

export function describeError(baseMessage, error) {
  const status = error?.response?.status;
  if (!status) return `${baseMessage} (կապ չկայ սերուերի հետ)`;
  const reason = REASONS[status];
  return reason ? `${baseMessage} (${status}՝ ${reason})` : `${baseMessage} (${status})`;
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
        { text: 'Չեղարկել', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmText, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}
