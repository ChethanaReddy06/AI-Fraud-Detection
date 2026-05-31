import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, Briefcase, Gift, Link, HelpCircle, ShieldCheck } from 'lucide-react';
import { FraudType } from '../types';

interface FraudTypeBadgeProps {
  fraudType: FraudType;
}

const config: Record<FraudType, { icon: React.ElementType; color: string; bg: string }> = {
  'UPI Fraud': { icon: Wallet, color: 'text-orange-400', bg: 'bg-orange-900/50' },
  'Job Scam': { icon: Briefcase, color: 'text-purple-400', bg: 'bg-purple-900/50' },
  'Lottery Scam': { icon: Gift, color: 'text-yellow-400', bg: 'bg-yellow-900/50' },
  'Phishing': { icon: Link, color: 'text-red-400', bg: 'bg-red-900/50' },
  'Others': { icon: HelpCircle, color: 'text-gray-400', bg: 'bg-gray-700/50' },
  'None': { icon: ShieldCheck, color: 'text-green-400', bg: 'bg-green-900/50' },
};

const FraudTypeBadge: React.FC<FraudTypeBadgeProps> = ({ fraudType }) => {
  const { icon: Icon, color, bg } = config[fraudType] || config['Others'];

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.7 }}
      className={`flex flex-col items-center gap-2 px-6 py-4 rounded-xl ${bg}`}
    >
      <Icon className={color} size={32} />
      <span className={`text-sm font-bold ${color}`}>{fraudType}</span>
      <span className="text-gray-400 text-xs">Fraud Type</span>
    </motion.div>
  );
};

export default FraudTypeBadge;
