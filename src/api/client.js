import axios from 'axios';
import { Platform } from 'react-native';

// The backend lives in the aghbyur repo, deployed at aghbyur.vercel.app.
// On the web, requests go through the site's own /ojakh path, which vercel.json
// proxies to the backend. That avoids CORS, since the backend sends no CORS headers.
// The mobile apps call the backend directly.
const BACKEND_URL = 'https://aghbyur.vercel.app/ojakh';
const API_BASE_URL = Platform.OS === 'web' ? '/ojakh' : BACKEND_URL;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export default apiClient;
