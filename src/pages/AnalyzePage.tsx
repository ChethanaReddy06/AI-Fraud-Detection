import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Share2, Languages } from 'lucide-react';
import ScamMeter from '../components/ScamMeter';
import RiskBadge from '../components/RiskBadge';
import FraudTypeBadge from '../components/FraudTypeBadge';
import MessageHighlight from '../components/MessageHighlight';
import HelplineBanner from '../components/HelplineBanner';
import { AnalysisResult } from '../types';
import { translations, Language } from '../lib/translations';

const AnalyzePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [lang, setLang] = useState<Language>('en');
  const cardRef = useRef<HTMLDivElement>(null);

  const { result, message } = (location.state || {}) as {
    result: AnalysisResult;
    message: string;
  };

  if (!result) {
    navigate('/');
    return null;
  }

  const t = translations[lang];
  const langOptions: { value: Language; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'te', label: 'తెలుగు' },
    { value: 'hi', label: 'हिंदी' },
  ];

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: 'ScamShield Analysis',
        text: `⚠️ This message has a ${result.scamScore}% scam probability (${result.riskLevel}). Stay safe!\n\nAnalyzed by ScamShield. Report cyber fraud to 1930.`,
      });
    } else {
      navigator.clipboard.writeText(`ScamShield Analysis: ${result.scamScore}% scam score — ${result.riskLevel}. Report to 1930.`);
      alert('Result copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} /> Check Another
          </button>
          <div className="flex items-center gap-2">
            <Languages size={16} className="text-gray-400" />
            <div className="flex bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
              {langOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setLang(opt.value)}
                  className={`px-2 py-1 text-xs font-medium transition-colors ${
                    lang === opt.value ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main result card */}
        <motion.div
          ref={cardRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 rounded-2xl border border-gray-700 p-6 mb-4"
        >
          {/* Score + Badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-6">
            <ScamMeter score={result.scamScore} />
            <RiskBadge riskLevel={result.riskLevel} />
            <FraudTypeBadge fraudType={result.fraudType} />
          </div>

          {/* Explanation */}
          <div className="bg-gray-900 rounded-xl p-4 mb-4 border-l-4 border-blue-500">
            <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider mb-1">Why flagged?</p>
            <p className="text-gray-200 text-sm leading-relaxed">{result.explanation}</p>
          </div>

          {/* Message with highlights */}
          <div className="mb-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Original Message</p>
            <MessageHighlight message={message} keywords={result.suspiciousKeywords} />
            {result.suspiciousKeywords.length > 0 && (
              <p className="text-xs text-red-400 mt-1">
                ⚠️ Suspicious words: {result.suspiciousKeywords.join(', ')}
              </p>
            )}
          </div>
        </motion.div>

        {/* What to do */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800 rounded-2xl border border-gray-700 p-5 mb-4"
        >
          <h3 className="font-bold text-white mb-3 flex items-center gap-2">
            🚨 What To Do Right Now
          </h3>
          <ol className="space-y-2">
            {result.whatToDoNow.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-300">
                <span className="flex-shrink-0 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </motion.div>

        {/* Preventive Tips with language */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-800 rounded-2xl border border-gray-700 p-5 mb-4"
        >
          <h3 className="font-bold text-white mb-3">💡 {lang === 'en' ? 'Preventive Tips' : lang === 'te' ? 'నివారణ చిట్కాలు' : 'सुरक्षा सुझाव'}</h3>
          <ul className="space-y-2">
            {(lang === 'en' ? result.preventiveTips : t.tips).map((tip, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-green-400 flex-shrink-0">✓</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Share + Report */}
        <div className="flex gap-3">
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-colors"
          >
            <Share2 size={18} /> Share Warning
          </button>
          <a
            href="tel:1930"
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition-colors"
          >
            📞 Call 1930
          </a>
        </div>
      </div>

      <HelplineBanner />
    </div>
  );
};

export default AnalyzePage;
