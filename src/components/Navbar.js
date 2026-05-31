import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const navLinks = [
  { to: '/',          label: '🔍 Analyze' },
  { to: '/voice',     label: '🎙️ Voice' },
  { to: '/dashboard', label: '📊 Dashboard' },
  { to: '/awareness', label: '📚 Awareness' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  return (
    <nav style={{
      background: 'rgba(10,15,30,0.92)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #1e3a5f', position: 'sticky', top: 0, zIndex: 100,
      padding: '0 24px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', height: 64,
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <span style={{ fontSize: 28 }}>🛡️</span>
        <span style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 22,
          background: 'linear-gradient(135deg,#3b82f6,#06b6d4)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>ScamShield</span>
      </Link>
      <div style={{ display: 'flex', gap: 2 }}>
        {navLinks.map(({ to, label }) => {
          const active = pathname === to || (to === '/' && pathname === '/analyze');
          return (
            <Link key={to} to={to} style={{
              padding: '7px 13px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              color: active ? '#3b82f6' : '#64748b',
              background: active ? 'rgba(59,130,246,0.12)' : 'transparent',
              border: active ? '1px solid rgba(59,130,246,0.25)' : '1px solid transparent',
              transition: 'all 0.2s', textDecoration: 'none',
            }}>{label}</Link>
          );
        })}
      </div>
    </nav>
  );
}