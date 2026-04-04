import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC1jW_Nk7Yteb4ieVnRfVtnEYWLhfmaFSY",
  authDomain: "minirent-97965.firebaseapp.com",
  projectId: "minirent-97965",
  storageBucket: "minirent-97965.firebasestorage.app",
  messagingSenderId: "61756153883",
  appId: "1:61756153883:web:3c47a523673b85aa8858be",
  measurementId: "G-20FQ3MZGYN"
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
