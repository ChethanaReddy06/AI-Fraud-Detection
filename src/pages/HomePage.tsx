import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Zap, Globe, BarChart3 } from 'lucide-react';
import InputSection from '../components/InputSection';
import ExampleMessages from '../components/ExampleMessages';
import HelplineBanner from '../components/HelplineBanner';
import { analyzeMessage } from '../lib/claude';
import { saveAnalysis } from '../lib/firebase';

const HomePage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [prefillMessage, setPrefillMessage] = useState('');
  const navigate = useNavigate();

  const handleAnalyze = async (message: string) => {
    setLoading(true);
    setError('');
    try {
      const result = await analyzeMessage(message);
      await saveAnalysis(message, result);
      navigate('/analyze', { state: { result, message } });
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExampleSelect = (message: string) => {
    setPrefillMessage(message);
    handleAnalyze(message);
  };

  const features = [
    { icon: Zap, label: 'Instant AI Analysis', desc: 'Claude AI analyzes in seconds' },
    { icon: Globe, label: 'Telugu & Hindi Support', desc: 'Regional language guidance' },
    { icon: BarChart3, label: 'Live Scam Dashboard', desc: 'Real-time fraud statistics' },
    { icon: ShieldCheck, label: 'Always Free', desc: 'No registration required' },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-blue-600/20 rounded-2xl border border-blue-500/30">
              <ShieldCheck size={48} className="text-blue-400" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Is this message <span className="text-blue-400">safe?</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Paste any suspicious SMS, upload a screenshot or speak — get instant AI fraud analysis
          </p>
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <InputSection onSubmit={handleAnalyze} loading={loading} />
          <ExampleMessages onSelect={handleExampleSelect} />

          {error && (
            <div className="mt-3 p-3 bg-red-900/50 border border-red-700 rounded-xl text-red-300 text-sm">
              ⚠️ {error}
            </div>
          )}
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 grid grid-cols-2 gap-3"
        >
          {features.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
              <Icon className="text-blue-400 mb-2" size={20} />
              <p className="text-sm font-semibold text-white">{label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
            </div>
          ))}
        </motion.div>

        {/* Stats strip */}
        <div className="mt-6 flex items-center justify-center gap-6 text-center">
          <div>
            <p className="text-2xl font-bold text-red-400">₹1.2L Cr+</p>
            <p className="text-xs text-gray-500">Lost to cyber fraud in India</p>
          </div>
          <div className="w-px h-10 bg-gray-700" />
          <div>
            <p className="text-2xl font-bold text-blue-400">1930</p>
            <p className="text-xs text-gray-500">National helpline number</p>
          </div>
          <div className="w-px h-10 bg-gray-700" />
          <div>
            <p className="text-2xl font-bold text-green-400">Free</p>
            <p className="text-xs text-gray-500">Always, for everyone</p>
          </div>
        </div>
      </div>

      <HelplineBanner />
    </div>
  );
};

export default HomePage;
