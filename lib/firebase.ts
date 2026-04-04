import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "",
  authDomain: "minirent-97965..com",
  projectId: "minirent-97965",
  storageBucket: "minirent-.firebasestorage.app",
  messagingSenderId: "61756153883",
  appId: "1:61756153883:web:",
  measurementId: "G-"
};

// Initialize Firebase only if it hasn't been initialized already
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore
export const db = getFirestore(app);

// Collection references (READ ONLY for tenants except complaints)
export const tenantsCollection = collection(db, 'tenants');
export const paymentsCollection = collection(db, 'payments');
export const complaintsCollection = collection(db, 'complaints');

export default app;
