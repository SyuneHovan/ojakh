// Keeps the admin password used for creating, editing and deleting recipes.
// On the web it is remembered in this browser (localStorage).
// On mobile it is kept in memory, so the app asks for it once per launch.
import { Platform } from 'react-native';

const STORAGE_KEY = 'ojakh-admin-key';
let memoryKey = null;
let requester = null;

function readStored() {
  if (Platform.OS !== 'web') return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getAdminKey() {
  if (memoryKey) return memoryKey;
  memoryKey = readStored();
  return memoryKey;
}

export function setAdminKey(key) {
  memoryKey = key || null;
  if (Platform.OS !== 'web') return;
  try {
    if (key) window.localStorage.setItem(STORAGE_KEY, key);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode); the in-memory key still works.
  }
}

export function clearAdminKey() {
  setAdminKey(null);
}

// The AdminKeyPrompt component registers itself here so the API client can ask
// for the password. The function resolves with the key, or null if cancelled.
export function registerAdminKeyRequester(fn) {
  requester = fn;
  return () => {
    if (requester === fn) requester = null;
  };
}

export async function requestAdminKey(message) {
  if (!requester) return null;
  const key = await requester(message);
  if (key) setAdminKey(key);
  return key || null;
}
