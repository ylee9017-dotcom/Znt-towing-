'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const FIRESTORE_DATABASE_ID =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'ai-studio-ce731567-d7e7-4a65-a090-264631c16da2';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, FIRESTORE_DATABASE_ID);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/calendar.events');
googleProvider.setCustomParameters({ prompt: 'select_account' });

// In-memory cache only for Workspace OAuth access token (never localStorage/sessionStorage)
let cachedCalendarAccessToken: string | null = null;
let connectionTested = false;

export async function testFirestoreConnection(): Promise<void> {
  if (typeof window === 'undefined' || connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function subscribeAuth(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedCalendarAccessToken = null;
    }
    callback(user);
  });
}

export async function signInWithGoogleForAdmin(): Promise<{
  user: User;
  calendarAccessToken: string | null;
}> {
  const result = await signInWithPopup(auth, googleProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  cachedCalendarAccessToken = credential?.accessToken ?? null;
  return {
    user: result.user,
    calendarAccessToken: cachedCalendarAccessToken,
  };
}

export function getCalendarAccessToken(): string | null {
  return cachedCalendarAccessToken;
}

export async function signOutAdmin(): Promise<void> {
  cachedCalendarAccessToken = null;
  await signOut(auth);
}
