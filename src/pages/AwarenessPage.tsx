import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Wallet, Briefcase, Gift, Link, ExternalLink } from 'lucide-react';
import HelplineBanner from '../components/HelplineBanner';
import { translations, Language } from '../lib/translations';

const AwarenessPage: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang];

  const scamTypes = [
    {
      icon: Wallet,
      color: 'text-orange-400',
      bg: 'bg-orange-900/30',
      border: 'border-orange-700',
      title: 'UPI Fraud',
      signs: ['Asks you to send small amount to receive large amount', 'Random UPI payment requests from strangers', 'Requests to scan QR code for money'],
      example: 'Send ₹1 to UPI ID and get ₹10,000 back',
    },
    {
      icon: Link,
      color: 'text-red-400',
      bg: 'bg-red-900/30',
      border: 'border-red-700',
      title: 'Phishing / KYC Fraud',
      signs: ['Fake bank SMS with links', 'Urgency: "Account will be blocked"', 'Asks for OTP or password'],
      example: 'Update your SBI KYC at http://sbi-kyc.xyz',
    },
    {
      icon: Gift,
      color: 'text-yellow-400',
      bg: 'bg-yellow-900/30',
      border: 'border-yellow-700',
      title: 'Lottery Scam',
      signs: ['You "won" a prize you never entered', 'Must pay fee to claim prize', 'Urgency: claim in 24 hours'],
      example: 'You won ₹25 Lakh in KBC! Pay ₹500 to claim.',
    },
    {
      icon: Briefcase,
      color: 'text-purple-400',
      bg: 'bg-purple-900/30',
      border: 'border-purple-700',
      title: 'Job Scam',
      signs: ['Too-good salary for no experience', 'Work from home, no skills needed', 'Pay registration/training fee'],
      example: 'Earn ₹25,000/month from home. WhatsApp now!',
    },
  ];

  const langOptions: { value: Language; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'te', label: 'తెలుగు' },
    { value: 'hi', label: 'हिंदी' },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ShieldAlert className="text-yellow-400" /> Scam Awareness
            </h1>
            <p className="text-gray-400 mt-1">Learn to identify and avoid common frauds</p>
          </div>
          <div className="flex bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
            {langOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setLang(opt.value)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  lang === opt.value ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scam types */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {scamTypes.map(({ icon: Icon, color, bg, border, title, signs, example }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`${bg} rounded-2xl border ${border} p-5`}
            >
              <div className="flex items-center gap-3 mb-3">
                <Icon className={color} size={24} />
                <h3 className={`font-bold ${color}`}>{title}</h3>
              </div>
              <ul className="space-y-1 mb-3">
                {signs.map((sign, i) => (
                  <li key={i} className="text-sm text-gray-300 flex gap-2">
                    <span className="text-red-400">⚠</span> {sign}
                  </li>
                ))}
              </ul>
              <div className="bg-black/30 rounded-lg p-2 text-xs text-gray-400 italic">
                Example: "{example}"
              </div>
            </motion.div>
          ))}
        </div>

        {/* Dos and Don'ts */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <div className="bg-green-900/20 rounded-2xl border border-green-700 p-5">
            <h3 className="font-bold text-green-400 mb-3">
              ✅ {lang === 'en' ? "Do's" : lang === 'te' ? 'చేయవలసినవి' : 'करें'}
            </h3>
            <ul className="space-y-2">
              {t.dos.map((item, i) => (
                <li key={i} className="text-sm text-gray-300 flex gap-2">
                  <span className="text-green-400">✓</span> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-red-900/20 rounded-2xl border border-red-700 p-5">
            <h3 className="font-bold text-red-400 mb-3">
              ❌ {lang === 'en' ? "Don'ts" : lang === 'te' ? 'చేయకూడనివి' : 'न करें'}
            </h3>
            <ul className="space-y-2">
              {t.donts.map((item, i) => (
                <li key={i} className="text-sm text-gray-300 flex gap-2">
                  <span className="text-red-400">✗</span> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Report links */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-5 text-center">
          <h3 className="font-bold text-white text-lg mb-4">Report Cybercrime</h3>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="tel:1930" className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-colors">
              📞 Call 1930
            </a>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors">
              cybercrime.gov.in <ExternalLink size={16} />
            </a>
          </div>
        </div>
      </div>
      <HelplineBanner />
    </div>
  );
};

export default AwarenessPage;
