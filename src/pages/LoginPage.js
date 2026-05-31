import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../lib/firebase';

/* ── Floating orb background ── */
function Orbs() {
  return (
    <>
      {/* Top-left teal orb */}
      <div style={{
        position: 'fixed', top: '-12%', left: '-8%',
        width: 560, height: 560, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(20,255,180,0.18) 0%, rgba(20,255,180,0.04) 50%, transparent 75%)',
        pointerEvents: 'none', animation: 'orbFloat 8s ease-in-out infinite',
      }} />
      {/* Bottom-right blue orb */}
      <div style={{
        position: 'fixed', bottom: '-18%', right: '-10%',
        width: 700, height: 700, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(59,130,246,0.08) 50%, transparent 75%)',
        pointerEvents: 'none', animation: 'orbFloat 10s ease-in-out infinite reverse',
      }} />
      {/* Center purple accent */}
      <div style={{
        position: 'fixed', top: '40%', left: '60%',
        width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)',
        pointerEvents: 'none', animation: 'orbFloat 12s ease-in-out infinite 2s',
      }} />
      {/* Subtle grid */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: '52px 52px',
      }} />
    </>
  );
}

/* ── Animated shield SVG ── */
function ShieldIcon() {
  return (
    <div style={{ position: 'relative', marginBottom: 32 }}>
      {/* Outer pulse ring */}
      <div style={{
        position: 'absolute', inset: -20, borderRadius: '50%',
        border: '1px solid rgba(20,255,180,0.15)',
        animation: 'ringPulse 2.5s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', inset: -10, borderRadius: '50%',
        border: '1px solid rgba(20,255,180,0.25)',
        animation: 'ringPulse 2.5s ease-in-out infinite 0.4s',
      }} />
      {/* Shield container */}
      <div style={{
        width: 90, height: 90, borderRadius: 24,
        background: 'linear-gradient(135deg, rgba(20,255,180,0.15) 0%, rgba(99,102,241,0.15) 100%)',
        border: '1px solid rgba(20,255,180,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 0 40px rgba(20,255,180,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
        position: 'relative',
      }}>
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#14FFB4" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
          <path
            d="M12 2L4 6v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V6l-8-4z"
            fill="url(#shieldGrad)"
            opacity="0.9"
          />
          <path
            d="M9 12l2 2 4-4"
            stroke="white" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/* ── Google logo SVG ── */
function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading]   = useState(false);
  const [signingOut, setSigningOut] = useState(true); // sign out first on mount
  const [error, setError]       = useState('');
  const [visible, setVisible]   = useState(false);
  const [hovering, setHovering] = useState(false);

  /* 
    KEY FIX: On mount, sign out any existing session first.
    This forces Google's account-picker to always appear.
    Then animate the card in.
  */
  useEffect(() => {
    signOut(auth)
      .catch(() => {}) // ignore errors if no user
      .finally(() => {
        setSigningOut(false);
        setTimeout(() => setVisible(true), 80);
      });
  }, []);

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      // Force account chooser popup every time
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      navigate('/home', { replace: true });
    } catch (e) {
      if (e.code !== 'auth/popup-closed-by-user') {
        setError('Sign in failed. Please try again.');
      }
      setLoading(false);
    }
  };

  if (signingOut) {
    return (
      <div style={{
        minHeight: '100vh', background: '#07080F',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          border: '3px solid rgba(20,255,180,0.15)',
          borderTopColor: '#14FFB4',
          animation: 'spin 0.7s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #07080F 0%, #0D1020 40%, #0A0F1E 100%)',
      display: 'flex', flexDirection: 'column',
      fontFamily: "'DM Sans', sans-serif", color: '#f1f5f9',
      position: 'relative', overflowX: 'hidden',
    }}>
      <Orbs />

      {/* ── TOP NAV ── */}
      <nav style={{
        position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', height: 64,
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(12px)',
      }}>
        <button
          onClick={() => navigate('/')}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'none', border: 'none', cursor: 'pointer', color: 'inherit',
          }}
        >
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: 'linear-gradient(135deg, #14FFB4 0%, #6366F1 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 17, boxShadow: '0 0 20px rgba(20,255,180,0.35)',
          }}>🛡️</div>
          <span style={{
            fontFamily: "'Syne', sans-serif", fontWeight: 800,
            fontSize: 19, letterSpacing: -0.5,
            background: 'linear-gradient(90deg, #f1f5f9, #94a3b8)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>ScamShield</span>
        </button>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '6px 14px', borderRadius: 20,
          background: 'rgba(20,255,180,0.06)',
          border: '1px solid rgba(20,255,180,0.15)',
          color: '#14FFB4', fontSize: 11, fontWeight: 700, letterSpacing: 1.5,
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%', background: '#14FFB4',
            display: 'inline-block', animation: 'blink 1.8s ease-in-out infinite',
          }} />
          SECURE LOGIN
        </div>
      </nav>

      {/* ── MAIN ── */}
      <main style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '32px 20px 80px', position: 'relative', zIndex: 5,
      }}>
        <div style={{
          width: '100%', maxWidth: 440,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.97)',
          transition: 'opacity 0.65s cubic-bezier(.22,1,.36,1), transform 0.65s cubic-bezier(.22,1,.36,1)',
        }}>

          {/* Shield */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <ShieldIcon />
          </div>

          {/* Heading */}
          <h1 style={{
            fontFamily: "'Syne', sans-serif", fontWeight: 900,
            fontSize: 'clamp(26px, 5vw, 34px)',
            textAlign: 'center', letterSpacing: -1,
            marginBottom: 10, lineHeight: 1.15,
          }}>
            <span style={{ color: '#f1f5f9' }}>Protect yourself with </span>
            <span style={{
              background: 'linear-gradient(90deg, #14FFB4 0%, #6366F1 60%, #A855F7 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>ScamShield</span>
          </h1>
          <p style={{
            textAlign: 'center', color: '#64748b', fontSize: 14,
            lineHeight: 1.75, marginBottom: 32,
          }}>
            AI-powered fraud detection for rural India.<br />
            Choose any Google account to continue.
          </p>

          {/* ── GLASS CARD ── */}
          <div style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 24,
            padding: '32px 28px',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 32px 64px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
            position: 'relative', overflow: 'hidden',
          }}>
            {/* Card inner glow */}
            <div style={{
              position: 'absolute', top: -60, left: '50%', transform: 'translateX(-50%)',
              width: 200, height: 100,
              background: 'radial-gradient(ellipse, rgba(20,255,180,0.08) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />

            {/* Google sign-in button */}
            <button
              onClick={handleGoogle}
              disabled={loading}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              style={{
                width: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 12, padding: '15px 20px',
                borderRadius: 14, border: 'none',
                background: hovering
                  ? 'linear-gradient(135deg, #f8fafc, #e2e8f0)'
                  : '#ffffff',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 700, fontSize: 15, color: '#111827',
                marginBottom: 20,
                boxShadow: hovering
                  ? '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)'
                  : '0 4px 20px rgba(0,0,0,0.35)',
                transform: hovering && !loading ? 'translateY(-1px)' : 'translateY(0)',
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? (
                <div style={{
                  width: 20, height: 20, border: '2.5px solid #d1d5db',
                  borderTopColor: '#6b7280', borderRadius: '50%',
                  animation: 'spin 0.7s linear infinite',
                }} />
              ) : <GoogleLogo />}
              <span>{loading ? 'Opening Google…' : 'Continue with Google'}</span>
            </button>

            {/* Account switch note */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 14px', borderRadius: 10,
              background: 'rgba(99,102,241,0.08)',
              border: '1px solid rgba(99,102,241,0.2)',
              marginBottom: 24,
            }}>
              <span style={{ fontSize: 16 }}>🔄</span>
              <p style={{ fontSize: 12, color: '#818cf8', lineHeight: 1.5, margin: 0 }}>
                A Google account picker will open — you can choose <strong style={{ color: '#a5b4fc' }}>any account</strong> each time you sign in.
              </p>
            </div>

            {/* Divider */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20,
            }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
              <span style={{ fontSize: 11, color: '#334155', letterSpacing: 1, fontWeight: 600 }}>BENEFITS</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            </div>

            {/* Benefits */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { icon: '📋', text: 'Save your complete scam analysis history', color: '#14FFB4' },
                { icon: '📊', text: 'Personalised safety dashboard & stats',    color: '#6366F1' },
                { icon: '🌐', text: 'Telugu & Hindi language preference saved', color: '#A855F7' },
                { icon: '🔔', text: 'Alerts for new regional scam patterns',    color: '#F59E0B' },
              ].map(({ icon, text, color }) => (
                <div key={text} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 12px', borderRadius: 10,
                  background: 'rgba(255,255,255,0.03)',
                }}>
                  <span style={{ fontSize: 16 }}>{icon}</span>
                  <span style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.4 }}>{text}</span>
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: color, marginLeft: 'auto', flexShrink: 0,
                    boxShadow: `0 0 6px ${color}`,
                  }} />
                </div>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div style={{
                marginTop: 16, padding: '12px 16px', borderRadius: 12,
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#f87171', fontSize: 13, textAlign: 'center',
              }}>
                ⚠️ {error}
              </div>
            )}
          </div>

          {/* Trust note */}
          <p style={{
            textAlign: 'center', fontSize: 11,
            color: 'rgba(100,116,139,0.7)',
            marginTop: 18, lineHeight: 1.9,
          }}>
            🔒 Your messages are never stored on our servers.<br />
            Sign-in is used only for history &amp; personalisation.
          </p>
        </div>
      </main>

      {/* ── HELPLINE BAR ── */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
        background: 'linear-gradient(90deg, rgba(127,29,29,0.95), rgba(153,27,27,0.95))',
        backdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(239,68,68,0.3)',
        padding: '10px 24px',
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: 20, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 13, color: '#fca5a5', fontWeight: 600 }}>
          🚨 Cyber Crime Helpline
        </span>
        <a href="tel:1930" style={{
          fontSize: 17, fontFamily: "'Syne', sans-serif", fontWeight: 900,
          color: '#fff', textDecoration: 'none',
          padding: '5px 18px', borderRadius: 8,
          background: 'rgba(239,68,68,0.5)',
          border: '1px solid rgba(239,68,68,0.7)',
          boxShadow: '0 0 16px rgba(239,68,68,0.3)',
        }}>📞 1930</a>
        <span style={{ fontSize: 12, color: '#fca5a5' }}>cybercrime.gov.in</span>
      </div>

      {/* ── GLOBAL STYLES ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%       { transform: translateY(-24px) scale(1.03); }
        }
        @keyframes ringPulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%       { opacity: 0.2; transform: scale(1.08); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #07080F; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(20,255,180,0.2); border-radius: 2px; }
      `}</style>
    </div>
  );
}