import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyANP4U3JEU-ysLTuXImX9zD_5EWd5E86VU",
  authDomain: "micro-observer-m40ks.firebaseapp.com",
  projectId: "micro-observer-m40ks",
  storageBucket: "micro-observer-m40ks.firebasestorage.app",
  messagingSenderId: "849416126052",
  appId: "1:849416126052:web:c8bffbf14b9e9927fae971"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
const auth = getAuth(app);

// Initialize Firestore with the specific database ID
const db = getFirestore(app, "ai-studio-projectcanvascap-174c2d0c-e88a-4de6-8d52-7a67327928ca");

export { app, auth, db };
