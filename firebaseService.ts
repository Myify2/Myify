
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics } from "firebase/analytics";
import { getDatabase } from 'firebase/database';

// Updated Config provided by user
const firebaseConfig = {
  apiKey: "AIzaSyDASaBymBIIfqfxFvaPuaP5q92AQ4zigRs",
  authDomain: "myify-14564.firebaseapp.com",
  databaseURL: "https://myify-14564-default-rtdb.firebaseio.com",
  projectId: "myify-14564",
  storageBucket: "myify-14564.firebasestorage.app",
  messagingSenderId: "365565743304",
  appId: "1:365565743304:web:edeecdb642d424123315fd",
  measurementId: "G-WLV2DWDSZN"
};

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app); 
export const googleProvider = new GoogleAuthProvider();
const analytics = getAnalytics(app);

export const DB_URL = firebaseConfig.databaseURL;

const handleResponse = async (res: Response) => {
    if (res.ok) {
        try {
            return await res.json();
        } catch (e) {
            console.warn("Firebase Response Warning: Received invalid JSON.", e);
            return null;
        }
    }
    return null;
};

export const firebaseApi = {
  get: async (path: string) => {
    try {
      const res = await fetch(`${DB_URL}${path}.json`);
      return await handleResponse(res);
    } catch (error) {
      return null;
    }
  },
  put: async (path: string, data: any) => {
    try {
      const res = await fetch(`${DB_URL}${path}.json`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
      return await handleResponse(res);
    } catch (error) {
      return null;
    }
  },
  post: async (path: string, data: any) => {
    try {
      const res = await fetch(`${DB_URL}${path}.json`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
      return await handleResponse(res);
    } catch (error) {
      return null;
    }
  },
  patch: async (path: string, data: any) => {
    try {
      const res = await fetch(`${DB_URL}${path}.json`, {
        method: 'PATCH',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      });
      return await handleResponse(res);
    } catch (error) {
      return null;
    }
  },
  delete: async (path: string) => {
    try {
      const res = await fetch(`${DB_URL}${path}.json`, { method: 'DELETE' });
      return await handleResponse(res);
    } catch (error) {
      return null;
    }
  }
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

export const base64ToBlob = (base64: string): string | null => {
  try {
    if (!base64.includes('base64,')) return null;
    const parts = base64.split(';base64,');
    const contentType = parts[0].split(':')[1];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);
    for (let i = 0; i < rawLength; ++i) {
      uInt8Array[i] = raw.charCodeAt(i);
    }
    const blob = new Blob([uInt8Array], { type: contentType });
    return URL.createObjectURL(blob);
  } catch (e) {
    return null;
  }
};

export const objectToArray = <T>(data: Record<string, T> | null): T[] => {
  if (!data) return [];
  return Object.keys(data).map(key => ({
    ...data[key],
    firebaseKey: key 
  }));
};
