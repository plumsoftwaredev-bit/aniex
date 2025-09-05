
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAv-8lZsk2-q7cu_3JXkYiRZ7Blc-aUzes",
  authDomain: "aniex-sti74.firebaseapp.com",
  projectId: "aniex-sti74",
  storageBucket: "aniex-sti74.appspot.com",
  messagingSenderId: "953584972432",
  appId: "1:953584972432:web:bd6fbf921f74c93125de15"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, db, auth, googleProvider };
