import { initializeApp } from 'firebase/app';
import { getFirestore, collection } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "",
  authDomain: "minirent-.firebaseapp.com",
  projectId: "minirent-97965",
  storageBucket: "minirent-97965..app",
  messagingSenderId: "61756153883",
  appId: "1:61756153883:web:",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const tenantsCollection = collection(db, 'tenants');
export const paymentsCollection = collection(db, 'payments');
export const complaintsCollection = collection(db, 'complaints');
