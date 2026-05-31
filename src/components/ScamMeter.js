import React, { useEffect, useState } from 'react';

export default function ScamMeter({ score, riskLevel }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const step = 16;
    const increment = score / (duration / step);
    const timer = setInterval(() => {
      start += increment;
      if (start >= score) { setDisplayed(score); clearInterval(timer); }
      else setDisplayed(Math.floor(start));
    }, step);
    return () => clearInterval(timer);
  }, [score]);

  const color = riskLevel === 'Safe' ? '#22c55e' : riskLevel === 'Suspicious' ? '#f59e0b' : '#ef4444';
  const angle = (score / 100) * 180;

  // SVG gauge
  const r = 70, cx = 90, cy = 90;
  const startAngle = -180, endAngle = startAngle + angle;
  const toRad = d => d * Math.PI / 180;
  const arcX = cx + r * Math.cos(toRad(endAngle));
  const arcY = cy + r * Math.sin(toRad(endAngle));

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width="180" height="110" viewBox="0 0 180 110">
        {/* Background arc */}
        <path d={`M ${cx - r},${cy} A ${r},${r} 0 0,1 ${cx + r},${cy}`}
          stroke="#1e293b" strokeWidth="16" fill="none" strokeLinecap="round" />
        {/* Score arc */}
        {score > 0 && (
          <path d={`M ${cx - r},${cy} A ${r},${r} 0 ${angle > 180 ? 1 : 0},1 ${arcX},${arcY}`}
            stroke={color} strokeWidth="16" fill="none" strokeLinecap="round"
            style={{ transition: 'all 0.1s' }} />
        )}
        {/* Score text */}
        <text x={cx} y={cy - 10} textAnchor="middle" fill={color}
          style={{ fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800 }}>
          {displayed}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="#64748b" fontSize="12">
          / 100
        </text>
      </svg>
      <div style={{ marginTop: 8 }}>
        <span className={`badge badge-${riskLevel === 'Safe' ? 'safe' : riskLevel === 'Suspicious' ? 'suspicious' : 'danger'}`}
          style={{ fontSize: 15, padding: '6px 18px' }}>
          {riskLevel === 'Safe' ? '✅' : riskLevel === 'Suspicious' ? '⚠️' : '🚨'} {riskLevel}
        </span>
      </div>
    </div>
  );
}
