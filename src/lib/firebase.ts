import { initializeApp } from 'firebase/app';
import {
  getFirestore, collection, addDoc, getDocs, query,
  orderBy, limit, Timestamp, doc, getDoc, setDoc, increment
} from 'firebase/firestore';
import { ScamLog, AnalysisResult } from '../types';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

// Check if Firebase is configured
const isFirebaseConfigured = firebaseConfig.apiKey && firebaseConfig.apiKey !== 'your_firebase_api_key';

let app: any;
let db: any;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

// In-memory store for demo mode (when Firebase not configured)
const memoryLogs: ScamLog[] = [];

export async function saveAnalysis(message: string, result: AnalysisResult): Promise<void> {
  const log: ScamLog = {
    message: message.substring(0, 200), // Limit stored message length
    scamScore: result.scamScore,
    riskLevel: result.riskLevel,
    fraudType: result.fraudType,
    timestamp: new Date(),
  };

  if (!isFirebaseConfigured) {
    // Demo mode: store in memory
    memoryLogs.unshift(log);
    if (memoryLogs.length > 50) memoryLogs.pop();
    return;
  }

  try {
    await addDoc(collection(db, 'scam_logs'), {
      ...log,
      timestamp: Timestamp.fromDate(log.timestamp),
    });

    // Update aggregated stats
    const statsRef = doc(db, 'stats', 'global');
    await setDoc(statsRef, {
      totalAnalyzed: increment(1),
      ...(result.riskLevel === 'High Risk' ? { highRiskCaught: increment(1) } : {}),
      [`fraudType_${result.fraudType.replace(/\s/g, '_')}`]: increment(1),
    }, { merge: true });
  } catch (err) {
    console.error('Firebase save error:', err);
  }
}

export async function getStats() {
  if (!isFirebaseConfigured) {
    // Return demo stats from memory
    const highRisk = memoryLogs.filter(l => l.riskLevel === 'High Risk').length;
    const fraudBreakdown: Record<string, number> = {};
    memoryLogs.forEach(l => {
      fraudBreakdown[l.fraudType] = (fraudBreakdown[l.fraudType] || 0) + 1;
    });
    return {
      totalAnalyzed: memoryLogs.length,
      highRiskCaught: highRisk,
      fraudTypeBreakdown: fraudBreakdown,
      recentLogs: memoryLogs.slice(0, 5),
    };
  }

  try {
    const statsRef = doc(db, 'stats', 'global');
    const statsSnap = await getDoc(statsRef);
    const stats = statsSnap.data() || {};

    const logsQuery = query(collection(db, 'scam_logs'), orderBy('timestamp', 'desc'), limit(5));
    const logsSnap = await getDocs(logsQuery);
    const recentLogs = logsSnap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      timestamp: d.data().timestamp?.toDate() || new Date(),
    })) as ScamLog[];

    return {
      totalAnalyzed: stats.totalAnalyzed || 0,
      highRiskCaught: stats.highRiskCaught || 0,
      fraudTypeBreakdown: {
        'UPI Fraud': stats.fraudType_UPI_Fraud || 0,
        'Job Scam': stats.fraudType_Job_Scam || 0,
        'Lottery Scam': stats.fraudType_Lottery_Scam || 0,
        'Phishing': stats.fraudType_Phishing || 0,
        'Others': stats.fraudType_Others || 0,
        'None': stats.fraudType_None || 0,
      },
      recentLogs,
    };
  } catch (err) {
    console.error('Firebase stats error:', err);
    return { totalAnalyzed: 0, highRiskCaught: 0, fraudTypeBreakdown: {}, recentLogs: [] };
  }
}
