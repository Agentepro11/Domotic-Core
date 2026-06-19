// firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyA72kOhCCpE4fAgeOq7Haeqtdyb3OhxMzk",
  authDomain: "domotic-core.firebaseapp.com",
  projectId: "domotic-core",
  storageBucket: "domotic-core.firebasestorage.app",
  messagingSenderId: "813331861679",
  appId: "1:813331861679:web:29979b84a35d5519cb045a",
  measurementId: "G-YWKNCJ3DQD",
  databaseURL: "https://domotic-core-default-rtdb.europe-west1.firebasedatabase.app"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db   = getFirestore(app);
export const rtdb = getDatabase(app);
export default app;