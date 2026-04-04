import { initializeApp } from 'firebase/app';
import { getFirestore, collection } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC1jW_Nk7Yteb4ieVnRfVtnEYWLhfmaFSY",
  authDomain: "minirent-97965.firebaseapp.com",
  projectId: "minirent-97965",
  storageBucket: "minirent-97965.firebasestorage.app",
  messagingSenderId: "61756153883",
  appId: "1:61756153883:web:3c47a673b85aa8858be",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const tenantsCollection = collection(db, 'tenants');
export const paymentsCollection = collection(db, 'payments');
export const complaintsCollection = collection(db, 'complaints');
