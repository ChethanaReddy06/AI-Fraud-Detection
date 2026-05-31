export type RiskLevel = 'Safe' | 'Suspicious' | 'High Risk';
export type FraudType = 'UPI Fraud' | 'Job Scam' | 'Lottery Scam' | 'Phishing' | 'Others' | 'None';

export interface AnalysisResult {
  scamScore: number;
  riskLevel: RiskLevel;
  fraudType: FraudType;
  suspiciousKeywords: string[];
  explanation: string;
  whatToDoNow: string[];
  preventiveTips: string[];
  reportTo: string;
}

export interface ScamLog {
  id?: string;
  message: string;
  scamScore: number;
  riskLevel: RiskLevel;
  fraudType: FraudType;
  timestamp: Date;
  region?: string;
}

export interface DashboardStats {
  totalAnalyzed: number;
  highRiskCaught: number;
  fraudTypeBreakdown: Record<FraudType, number>;
  recentLogs: ScamLog[];
}

export type Language = 'en' | 'te' | 'hi';
