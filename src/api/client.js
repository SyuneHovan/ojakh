import axios from 'axios';
import { Platform } from 'react-native';
import { clearAdminKey, getAdminKey, requestAdminKey } from './adminKey';

// The backend lives in the aghbyur repo, deployed at aghbyur.vercel.app.
// On the web, requests go through the site's own /ojakh path, which vercel.json
// proxies to the backend. That avoids CORS, since the backend sends no CORS headers.
// The mobile apps call the backend directly.
const BACKEND_URL = 'https://aghbyur.vercel.app/ojakh';
const API_BASE_URL = Platform.OS === 'web' ? '/ojakh' : BACKEND_URL;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Requests that change data need the admin password. These POSTs only read.
const READ_ONLY_POSTS = ['/recipes/find-by-ingredients'];

function needsAdminKey(config) {
  const method = (config.method || 'get').toLowerCase();
  if (['get', 'head', 'options'].includes(method)) return false;
  return !(method === 'post' && READ_ONLY_POSTS.includes(config.url));
}

export class EditCancelledError extends Error {
  constructor() {
    super('Editing cancelled: no admin password given.');
    this.name = 'EditCancelledError';
  }
}

apiClient.interceptors.request.use(async (config) => {
  if (!needsAdminKey(config)) return config;
  let key = getAdminKey();
  if (!key) {
    key = await requestAdminKey();
    if (!key) throw new EditCancelledError();
  }
  config.headers['x-admin-key'] = key;
  return config;
});

// A wrong password: forget it, ask again once, and retry the request.
apiClient.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (response?.status !== 401 || !config || config._retriedWithKey) {
    throw error;
  }
  clearAdminKey();
  const key = await requestAdminKey('Գաղտնաբառը սխալ է։ Փորձիր նորից։');
  if (!key) throw new EditCancelledError();
  config._retriedWithKey = true;
  config.headers['x-admin-key'] = key;
  return apiClient.request(config);
});

export default apiClient;
