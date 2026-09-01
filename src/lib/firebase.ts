import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(
  app, 
  firebaseConfig.firestoreDatabaseId || 'ai-studio-copyoflutekpadan-3526d063-08c5-477d-a856-a8aecf3398c0'
);
export const auth = getAuth(app);
