import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  riskLevel: RiskLevel;
}

const config = {
  Safe: {
    icon: CheckCircle,
    bg: 'bg-green-900',
    border: 'border-green-500',
    text: 'text-green-400',
    label: 'SAFE',
  },
  Suspicious: {
    icon: AlertTriangle,
    bg: 'bg-yellow-900',
    border: 'border-yellow-500',
    text: 'text-yellow-400',
    label: 'SUSPICIOUS',
  },
  'High Risk': {
    icon: XCircle,
    bg: 'bg-red-900',
    border: 'border-red-500',
    text: 'text-red-400',
    label: 'HIGH RISK',
  },
};

const RiskBadge: React.FC<RiskBadgeProps> = ({ riskLevel }) => {
  const { icon: Icon, bg, border, text, label } = config[riskLevel];

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className={`flex flex-col items-center gap-2 px-6 py-4 rounded-xl border-2 ${bg} ${border}`}
    >
      <Icon className={text} size={32} />
      <span className={`text-lg font-bold tracking-widest ${text}`}>{label}</span>
      <span className="text-gray-400 text-xs">Risk Level</span>
    </motion.div>
  );
};

export default RiskBadge;
