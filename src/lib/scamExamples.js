export const scamExamples = [
  {
    label: "📧 SBI Phishing",
    text: "Dear Customer, Your SBI account will be blocked today. Update KYC immediately: http://sbi-kyc-update.xyz/verify Call: 9876543210. Urgent action required!",
    expected: "High Risk (~94)"
  },
  {
    label: "💸 UPI Double Trick",
    text: "Send ₹1 to this UPI ID and receive ₹10,000 instantly! Limited offer. UPI: moneydouble@paytm 100% guaranteed. Hurry!",
    expected: "High Risk (~97)"
  },
  {
    label: "🎰 KBC Lottery",
    text: "Congratulations! You have won ₹25 Lakh in KBC Lucky Draw 2025! Pay ₹500 registration fee to claim prize. Contact: lottery.kbc2025@gmail.com",
    expected: "High Risk (~99)"
  },
  {
    label: "💼 Fake Job",
    text: "Work from home opportunity. Earn ₹25,000/month. No experience needed. WhatsApp us at 8899001122. Limited seats!",
    expected: "Suspicious (~72)"
  },
  {
    label: "✅ Real OTP",
    text: "Your OTP for SBI NetBanking login is 748291. Valid for 10 minutes. Do not share this OTP with anyone.",
    expected: "Safe (~5)"
  },
];
