import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim(),
  ...(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
    ? { measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID.trim() }
    : {}),
};

const isPlaceholderValue = (value) =>
  !value ||
  value.includes('your-') ||
  value.includes('YOUR_') ||
  value === 'undefined' ||
  value === 'null';

export const isFirebaseConfigured =
  !isPlaceholderValue(firebaseConfig.apiKey) &&
  !isPlaceholderValue(firebaseConfig.authDomain) &&
  !isPlaceholderValue(firebaseConfig.projectId) &&
  !isPlaceholderValue(firebaseConfig.appId);

export const app = isFirebaseConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export const storage = app ? getStorage(app) : null;

export let analytics = null;
if (app && firebaseConfig.measurementId && typeof window !== 'undefined') {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics initialization when disabled by browser/SSR environment
    });
}

const explicitFunctionsUrl = (import.meta.env.VITE_FIREBASE_FUNCTIONS_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');
const functionsRegion = (import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION || 'us-central1').trim();

export const functionsBaseUrl = explicitFunctionsUrl
  ? explicitFunctionsUrl
  : isFirebaseConfigured
    ? `https://${functionsRegion}-${firebaseConfig.projectId}.cloudfunctions.net`
    : '';

export default app;
