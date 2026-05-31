import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey:            "AIzaSyAKtYcirJagcJObs8RBu8Gaa8o6sju26NA",
  authDomain:        "scamshield-ce6d4.firebaseapp.com",
  projectId:         "scamshield-ce6d4",
  storageBucket:     "scamshield-ce6d4.firebasestorage.app",
  messagingSenderId: "584862795603",
  appId:             "1:584862795603:web:427ce30d101a74b94d43a6",
};

const app = initializeApp(firebaseConfig);

export const db   = getFirestore(app);
export const auth = getAuth(app);

// Save an analysis result to Firestore
export async function saveAnalysis(data) {
  try {
    await addDoc(collection(db, 'analyses'), {
      ...data,
      timestamp: serverTimestamp(),
    });
  } catch (e) {
    console.warn('saveAnalysis failed:', e);
  }
}

// Get recent analyses for the Dashboard
export async function getRecentAnalyses(limitCount = 10) {
  try {
    const q = query(
      collection(db, 'analyses'),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.warn('getRecentAnalyses failed:', e);
    return [];
  }
}