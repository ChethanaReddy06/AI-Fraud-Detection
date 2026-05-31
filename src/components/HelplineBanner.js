import React from 'react';

export default function HelplineBanner() {
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 99,
      background: 'linear-gradient(90deg, #1e1b4b, #0f172a)',
      borderTop: '1px solid #3730a3',
      padding: '10px 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24,
      flexWrap: 'wrap',
    }}>
      <span style={{ fontSize: 18 }}>🚨</span>
      <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 14 }}>
        Cyber Crime Helpline:
      </span>
      <a href="tel:1930" style={{
        background: 'linear-gradient(135deg, #ef4444, #dc2626)',
        color: 'white', fontWeight: 800, fontSize: 18,
        padding: '4px 16px', borderRadius: 8, letterSpacing: 1,
      }}>1930</a>
      <span style={{ color: '#64748b', fontSize: 13 }}>or</span>
      <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer"
        style={{ color: '#60a5fa', fontSize: 13, fontWeight: 500, textDecoration: 'underline' }}>
        cybercrime.gov.in
      </a>
      <span style={{ color: '#64748b', fontSize: 12 }}>Report fraud immediately. Available 24/7.</span>
    </div>
  );
}
