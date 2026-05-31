export interface ScamExample {
  label: string;
  message: string;
  expectedRisk: 'High Risk' | 'Suspicious' | 'Safe';
  type: string;
}

export const SCAM_EXAMPLES: ScamExample[] = [
  {
    label: '🏦 Fake KYC',
    message: 'Dear Customer, Your SBI account will be blocked today. Update KYC immediately: http://sbi-kyc-update.xyz/verify Call: 9876543210. Urgent action required!',
    expectedRisk: 'High Risk',
    type: 'Phishing',
  },
  {
    label: '💸 UPI Trick',
    message: 'Send ₹1 to this UPI ID and receive ₹10,000 instantly! Limited offer. UPI: moneydouble@paytm 100% guaranteed. Hurry!',
    expectedRisk: 'High Risk',
    type: 'UPI Fraud',
  },
  {
    label: '🎰 Lottery Scam',
    message: 'Congratulations! You have won ₹25 Lakh in KBC Lucky Draw 2025! Pay ₹500 registration fee to claim prize. Contact: lottery.kbc2025@gmail.com',
    expectedRisk: 'High Risk',
    type: 'Lottery Scam',
  },
  {
    label: '💼 Job Scam',
    message: 'Work from home opportunity. Earn ₹25,000/month. No experience needed. WhatsApp us at 8899001122. Limited seats!',
    expectedRisk: 'Suspicious',
    type: 'Job Scam',
  },
  {
    label: '✅ Safe OTP',
    message: 'Your OTP for SBI NetBanking login is 748291. Valid for 10 minutes. Do not share this OTP with anyone.',
    expectedRisk: 'Safe',
    type: 'Safe',
  },
];
