import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDZ2yxCSPRkfGUIB5dJVJ6tGEktY37Z5v8",
  authDomain: "making-8bb5b.firebaseapp.com",
  projectId: "making-8bb5b",
  storageBucket: "making-8bb5b.firebasestorage.app",
  messagingSenderId: "36842191703",
  appId: "1:36842191703:web:9eb5138ffc475347305c12",
  measurementId: "G-H3TQCXN27X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

export default app;
