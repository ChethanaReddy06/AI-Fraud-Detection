import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';

interface ScamMeterProps {
  score: number;
}

const ScamMeter: React.FC<ScamMeterProps> = ({ score }) => {
  const [displayScore, setDisplayScore] = useState(0);
  const controls = useAnimation();

  useEffect(() => {
    // Animate score count up
    const duration = 1500;
    const steps = 60;
    const increment = score / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setDisplayScore(score);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [score]);

  const getColor = () => {
    if (score >= 70) return '#E53E3E';
    if (score >= 40) return '#DD6B20';
    return '#38A169';
  };

  const color = getColor();
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          {/* Background circle */}
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke="#2D3748"
            strokeWidth="10"
          />
          {/* Animated progress circle */}
          <motion.circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{displayScore}</span>
          <span className="text-xs text-gray-400">/ 100</span>
        </div>
      </div>
      <p className="text-sm text-gray-400 font-medium">Scam Score</p>
    </div>
  );
};

export default ScamMeter;
