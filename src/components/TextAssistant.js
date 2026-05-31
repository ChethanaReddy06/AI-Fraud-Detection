// ─── ScamShield — TextAssistant Component ────────────────────────────────────
// File: src/components/TextAssistant.jsx
//
// Floating chat assistant on AnalyzePage — text-based (companion to VoiceAssistant).
// Shows a 💬 button bottom-left. Opens a chat panel where the user can:
//   • Ask questions about the current scam result
//   • Type a NEW suspicious message to re-analyze on the spot
//
// HOW TO ADD TO AnalyzePage.jsx:
//   1. Import at top:
//        import TextAssistant from '../components/TextAssistant';
//
//   2. Inside your return(), just before </main> closing tag, add:
//        <TextAssistant
//          result={result}
//          message={message}
//          lang={lang}
//          onReanalyze={(newMsg, newResult) => {
//            navigate('/analyze', { state: { message: newMsg, result: newResult } });
//          }}
//        />
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import { analyzeMessage } from '../lib/huggingface';

// ─── Q&A response engine ──────────────────────────────────────────────────────
function getAnswer(q, result, lang) {
  if (!result) {
    return lang === 'Telugu' ? 'దయచేసి మొదట ఒక సందేశాన్ని విశ్లేషించండి.'
      : lang === 'Hindi'  ? 'कृपया पहले एक संदेश का विश्लेषण करें।'
      : 'Please analyze a message first.';
  }

  const low = q.toLowerCase();
  const { scamScore, riskLevel, fraudType, suspiciousKeywords, whatToDoNow } = result;
  const kw = (suspiciousKeywords || []).slice(0, 3).join(', ');

  // ── Telugu ──
  if (lang === 'Telugu') {
    if (low.includes('score') || low.includes('స్కోర్') || low.includes('ఎంత') || low.includes('risk')) {
      if (scamScore > 70) return `స్కామ్ స్కోర్ ${scamScore}/100 — చాలా ప్రమాదకరం! ఇది ${fraudType}.${kw ? ` అనుమానాస్పద పదాలు: "${kw}".` : ''} వెంటనే జాగ్రత్త వహించండి.`;
      if (scamScore > 30) return `స్కామ్ స్కోర్ ${scamScore}/100 — అనుమానాస్పదంగా ఉంది. జాగ్రత్తగా వ్యవహరించండి.`;
      return `స్కామ్ స్కోర్ ${scamScore}/100 — సురక్షితంగా కనిపిస్తోంది. కానీ ఎప్పుడూ OTP ఎవరికీ ఇవ్వకండి.`;
    }
    if (low.includes('చేయాలి') || low.includes('action') || low.includes('ఏం') || low.includes('do')) {
      return `ఇప్పుడు చేయండి:\n1. ${whatToDoNow?.[0] || 'పంపినవారిని బ్లాక్ చేయండి'}\n2. ${whatToDoNow?.[1] || '1930కు కాల్ చేయండి'}\n3. ${whatToDoNow?.[2] || 'cybercrime.gov.in లో నివేదించండి'}`;
    }
    if (low.includes('నివేదించ') || low.includes('report') || low.includes('1930')) {
      return `నివేదించడానికి:\n• 1930కు కాల్ చేయండి (24/7)\n• cybercrime.gov.in సందర్శించండి\n• స్థానిక పోలీస్ స్టేషన్‌కు వెళ్ళండి`;
    }
    if (low.includes('otp') || low.includes('ఓటీపీ') || low.includes('ఇవ్వాలా')) {
      return `వద్దు! OTP ఎవరికీ ఇవ్వకూడదు — బ్యాంక్ ఉద్యోగులకు కూడా కాదు. OTP ఇస్తే మీ అకౌంట్ నుండి వెంటనే డబ్బు పోతుంది.`;
    }
    if (low.includes('రకం') || low.includes('type') || low.includes('fraud') || low.includes('ఏమిటి')) {
      const info = { 'Phishing': 'OTP, పాస్‌వర్డ్ దొంగిలించే ప్రయత్నం.', 'UPI Fraud': 'UPI ద్వారా డబ్బు దొంగిలించే మోసం.', 'Lottery Scam': 'బహుమతి పేరుతో ఫీజు అడిగే మోసం.', 'Job Scam': 'నకిలీ ఉద్యోగాలతో రిజిస్ట్రేషన్ ఫీజు అడిగే మోసం.' };
      return `ఈ సందేశం ${fraudType} రకానికి చెందినది. ${info[fraudType] || 'చాలా జాగ్రత్తగా ఉండండి.'}`;
    }
    return `నేను సహాయం చేయగలను! అడగండి:\n• "స్కోర్ ఎంత?" — రిస్క్ స్కోర్\n• "ఏమి చేయాలి?" — చర్యలు\n• "ఎలా నివేదించాలి?" — సైబర్ క్రైమ్\n• "OTP ఇవ్వాలా?" — OTP సురక్ష`;
  }

  // ── Hindi ──
  if (lang === 'Hindi') {
    if (low.includes('score') || low.includes('स्कोर') || low.includes('जोखिम') || low.includes('risk')) {
      if (scamScore > 70) return `स्कैम स्कोर ${scamScore}/100 — बहुत खतरनाक! यह ${fraudType} है।${kw ? ` संदिग्ध शब्द: "${kw}".` : ''} तुरंत सावधान रहें।`;
      if (scamScore > 30) return `स्कैम स्कोर ${scamScore}/100 — संदिग्ध है। सावधानी से काम करें।`;
      return `स्कैम स्कोर ${scamScore}/100 — सुरक्षित लगता है। लेकिन OTP कभी किसी को न दें।`;
    }
    if (low.includes('करें') || low.includes('क्या') || low.includes('action') || low.includes('do')) {
      return `अभी करें:\n1. ${whatToDoNow?.[0] || 'भेजने वाले को ब्लॉक करें'}\n2. ${whatToDoNow?.[1] || '1930 पर कॉल करें'}\n3. ${whatToDoNow?.[2] || 'cybercrime.gov.in पर रिपोर्ट करें'}`;
    }
    if (low.includes('रिपोर्ट') || low.includes('report') || low.includes('1930')) {
      return `रिपोर्ट करें:\n• 1930 पर कॉल करें (24/7)\n• cybercrime.gov.in पर जाएं\n• नजदीकी पुलिस स्टेशन जाएं`;
    }
    if (low.includes('otp') || low.includes('ओटीपी') || low.includes('दें')) {
      return `नहीं! OTP किसी को न दें — बैंक कर्मचारियों को भी नहीं। OTP देने से खाता तुरंत खाली हो सकता है।`;
    }
    if (low.includes('प्रकार') || low.includes('type') || low.includes('fraud') || low.includes('क्या है')) {
      const info = { 'Phishing': 'OTP, पासवर्ड चुराने की कोशिश।', 'UPI Fraud': 'UPI से पैसे चुराने का धोखा।', 'Lottery Scam': 'इनाम के नाम पर फीस मांगने का धोखा।', 'Job Scam': 'नकली नौकरी के लिए रजिस्ट्रेशन फीस का धोखा।' };
      return `यह संदेश ${fraudType} है। ${info[fraudType] || 'बहुत सावधान रहें।'}`;
    }
    return `मैं मदद कर सकता हूं! पूछें:\n• "स्कोर क्या है?" — रिस्क स्कोर\n• "क्या करें?" — जरूरी कदम\n• "कैसे रिपोर्ट करें?" — साइबर क्राइम\n• "OTP दें?" — OTP सुरक्षा`;
  }

  // ── English ──
  if (low.includes('score') || low.includes('risk') || low.includes('how bad') || low.includes('dangerous')) {
    if (scamScore > 70) return `Scam score: ${scamScore}/100 — Very dangerous! This is ${fraudType}.${kw ? ` Red flags: "${kw}".` : ''} Take action immediately.`;
    if (scamScore > 30) return `Scam score: ${scamScore}/100 — Suspicious. Proceed with extreme caution.`;
    return `Scam score: ${scamScore}/100 — Looks safe. But always keep your OTP private.`;
  }
  if (low.includes('do') || low.includes('action') || low.includes('step') || low.includes('help') || low.includes('now')) {
    return `Here's what to do:\n1. ${whatToDoNow?.[0] || 'Block the sender immediately'}\n2. ${whatToDoNow?.[1] || 'Call 1930 immediately'}\n3. ${whatToDoNow?.[2] || 'Report at cybercrime.gov.in'}`;
  }
  if (low.includes('report') || low.includes('police') || low.includes('1930') || low.includes('complaint')) {
    return `To report:\n• Call 1930 (24/7 cyber helpline)\n• Visit cybercrime.gov.in\n• Go to your nearest police station\nQuick reporting increases chances of recovering your money!`;
  }
  if (low.includes('otp') || low.includes('share') || low.includes('send money') || low.includes('should i')) {
    return `No! Never share your OTP with anyone — not even bank employees. Sharing OTP gives scammers instant access to your account.`;
  }
  if (low.includes('type') || low.includes('fraud') || low.includes('what kind') || low.includes('what is')) {
    const info = { 'Phishing': 'Tries to steal your OTP or password.', 'UPI Fraud': 'Tricks you into sending money via UPI.', 'Lottery Scam': 'Claims you won a prize then asks for a fee.', 'Job Scam': 'Fake jobs that ask for a registration fee.' };
    return `This is ${fraudType}. ${info[fraudType] || 'Be very careful before taking any action.'}`;
  }
  if (low.includes('keyword') || low.includes('suspicious word') || low.includes('red flag')) {
    return kw ? `Suspicious keywords found: "${kw}". These are commonly used by scammers.` : `No specific suspicious keywords found, but the overall pattern is suspicious.`;
  }
  if (low.includes('tip') || low.includes('prevent') || low.includes('safe') || low.includes('protect')) {
    return `Safety tips:\n• Never share OTP with anyone\n• Never open unknown links\n• "Send money to receive money" is always a scam\n• When in doubt, call 1930`;
  }
  return `I can help! Ask me:\n• "What's the score?" — risk details\n• "What should I do?" — action steps\n• "How to report?" — file a complaint\n• "What type of fraud?" — fraud type info\n• "Should I share OTP?" — OTP safety`;
}

// ─── Quick question chips per language ───────────────────────────────────────
const QUICK_QS = {
  English: ["What's the score?", 'What should I do?', 'How to report?', 'Is OTP safe to share?', 'What type of fraud?'],
  Telugu:  ['స్కోర్ ఎంత?',      'ఏమి చేయాలి?',      'ఎలా నివేదించాలి?', 'OTP ఇవ్వాలా?',         'ఏ రకం మోసం?'],
  Hindi:   ['स्कोर क्या है?',    'क्या करें?',        'कैसे रिपोर्ट करें?', 'OTP दें?',            'किस प्रकार का है?'],
};

const PLACEHOLDERS = {
  English: 'Ask about this scam, or paste a new message to analyze...',
  Telugu:  'ఈ స్కామ్ గురించి అడగండి, లేదా కొత్త సందేశం పేస్ట్ చేయండి...',
  Hindi:   'इस स्कैम के बारे में पूछें, या नया संदेश पेस्ट करें...',
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function TextAssistant({ result, message, lang = 'English', onReanalyze }) {
  const [isOpen,     setIsOpen]     = useState(false);
  const [input,      setInput]      = useState('');
  const [chat,       setChat]       = useState([]);
  const [isLoading,  setIsLoading]  = useState(false);
  const [loadStatus, setLoadStatus] = useState('');
  const [mode,       setMode]       = useState('qa'); // 'qa' | 'analyze'
  const [hasGreeted, setHasGreeted] = useState(false);
  const chatEndRef  = useRef(null);
  const inputRef    = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chat]);

  // Auto-greet when panel opens
  useEffect(() => {
    if (isOpen && !hasGreeted && result) {
      setHasGreeted(true);
      const score = result.scamScore;
      const greet = lang === 'Telugu'
        ? score > 70
          ? `🚨 హెచ్చరిక! స్కామ్ స్కోర్ ${score}/100. ఇది ${result.fraudType}. నన్ను ఏదైనా అడగండి!`
          : score > 30
          ? `⚠️ జాగ్రత్త! స్కామ్ స్కోర్ ${score}/100. అనుమానాస్పదంగా ఉంది. నన్ను అడగండి!`
          : `✅ సురక్షితంగా కనిపిస్తోంది. స్కోర్: ${score}/100. ప్రశ్నలు ఉంటే అడగండి!`
        : lang === 'Hindi'
        ? score > 70
          ? `🚨 खतरा! स्कैम स्कोर ${score}/100. यह ${result.fraudType} है। मुझसे पूछें!`
          : score > 30
          ? `⚠️ सावधान! स्कैम स्कोर ${score}/100. संदिग्ध है। मुझसे पूछें!`
          : `✅ सुरक्षित लगता है। स्कोर: ${score}/100. सवाल हों तो पूछें!`
        : score > 70
          ? `🚨 High Alert! Scam score ${score}/100 — this is ${result.fraudType}. Ask me anything!`
          : score > 30
          ? `⚠️ Warning! Scam score ${score}/100 — suspicious. Ask me anything!`
          : `✅ Looks safe. Score: ${score}/100. Ask me anything about this message!`;
      addMsg('assistant', greet);
    }
  }, [isOpen]);

  // Re-greet on language change
  useEffect(() => {
    if (isOpen && result) {
      setChat([]); setHasGreeted(false);
      setTimeout(() => setIsOpen(true), 50);
    }
  }, [lang]);

  function addMsg(role, content) {
    setChat(prev => [...prev, { role, content, time: new Date().toLocaleTimeString() }]);
  }

  // ── Handle Q&A ──────────────────────────────────────────────────────────────
  async function handleQA(question) {
    if (!question.trim()) return;
    addMsg('user', question);
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const reply = getAnswer(question, result, lang);
    addMsg('assistant', reply);
    setIsLoading(false);
  }

  // ── Handle new message analysis via HF ──────────────────────────────────────
  async function handleAnalyze(msgText) {
    if (!msgText.trim()) return;
    addMsg('user', `🔍 Analyze: "${msgText.substring(0, 60)}${msgText.length > 60 ? '...' : ''}"`);
    setIsLoading(true);
    setLoadStatus('');

    try {
      const newResult = await analyzeMessage(msgText, status => setLoadStatus(status));
      const scoreColor = newResult.scamScore > 70 ? '🔴' : newResult.scamScore > 30 ? '🟡' : '🟢';
      const summary = `${scoreColor} **${newResult.riskLevel}** — Score: ${newResult.scamScore}/100\n**Type:** ${newResult.fraudType}\n\n${newResult.explanation}\n\n**Action:** ${newResult.whatToDoNow?.[0] || 'Stay safe.'}`;
      addMsg('assistant', summary);

      // Notify parent to update the full page with new result
      if (onReanalyze) onReanalyze(msgText, newResult);
    } catch {
      addMsg('assistant', lang === 'Telugu' ? 'విశ్లేషణ విఫలమైంది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
        : lang === 'Hindi' ? 'विश्लेषण विफल रहा। कृपया पुनः प्रयास करें।'
        : 'Analysis failed. Please try again.');
    }
    setIsLoading(false);
    setLoadStatus('');
  }

  // ── Submit handler ──────────────────────────────────────────────────────────
  function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput('');
    if (mode === 'analyze') handleAnalyze(text);
    else handleQA(text);
  }

  const scoreColor = result
    ? result.scamScore > 70 ? '#ef4444' : result.scamScore > 30 ? '#f59e0b' : '#22c55e'
    : '#3b82f6';

  const btnLabel = lang === 'Telugu' ? '💬' : lang === 'Hindi' ? '💬' : '💬';

  return (
    <>
      {/* ── Floating button — bottom LEFT (VoiceAssistant is bottom RIGHT) ── */}
      <button
        onClick={() => setIsOpen(o => !o)}
        title="Text Assistant"
        style={{
          position: 'fixed', bottom: 80, left: 24, zIndex: 1000,
          width: 60, height: 60, borderRadius: '50%',
          border: 'none', cursor: 'pointer', fontSize: 24,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: isOpen
            ? 'linear-gradient(135deg,#475569,#334155)'
            : `linear-gradient(135deg,${scoreColor},${scoreColor}cc)`,
          boxShadow: `0 4px 24px ${scoreColor}66`,
          transition: 'all 0.3s ease',
        }}
      >
        {isOpen ? '✕' : btnLabel}
      </button>

      {/* ── Chat panel ── */}
      {isOpen && (
        <div style={{
          position: 'fixed', bottom: 150, left: 24, zIndex: 999,
          width: 360, maxHeight: 560,
          background: '#0d1424',
          border: `1px solid ${scoreColor}44`,
          borderRadius: 20,
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 8px 48px #00000099',
          animation: 'taSlideUp 0.3s ease',
        }}>

          {/* Header */}
          <div style={{
            padding: '14px 18px',
            display: 'flex', alignItems: 'center', gap: 10,
            background: `linear-gradient(135deg,${scoreColor}22,transparent)`,
            borderBottom: `1px solid ${scoreColor}33`,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', fontSize: 18, flexShrink: 0,
              background: `linear-gradient(135deg,${scoreColor},${scoreColor}99)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>💬</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#f1f5f9' }}>
                {lang === 'Telugu' ? 'స్కామ్‌షీల్డ్ చాట్' : lang === 'Hindi' ? 'स्कैमशील्ड चैट' : 'ScamShield Chat'}
              </div>
              <div style={{ fontSize: 11, color: '#64748b' }}>
                {isLoading
                  ? (loadStatus || (lang === 'Telugu' ? 'ఆలోచిస్తోంది...' : lang === 'Hindi' ? 'सोच रहा है...' : 'Thinking...'))
                  : (lang === 'Telugu' ? 'సందేహాలు అడగండి' : lang === 'Hindi' ? 'सवाल पूछें' : 'Ask questions or analyze new message')}
              </div>
            </div>
            {/* Mode toggle */}
            <div style={{ display: 'flex', gap: 4 }}>
              {['qa','analyze'].map(m => (
                <button key={m} onClick={() => setMode(m)} style={{
                  padding: '3px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700,
                  cursor: 'pointer', border: 'none',
                  background: mode === m ? scoreColor : 'rgba(255,255,255,0.08)',
                  color: mode === m ? '#fff' : '#94a3b8',
                  transition: 'all 0.2s',
                }}>
                  {m === 'qa'
                    ? (lang === 'Telugu' ? 'Q&A' : lang === 'Hindi' ? 'Q&A' : 'Q&A')
                    : (lang === 'Telugu' ? 'విశ్లేషించు' : lang === 'Hindi' ? 'जाँचें' : 'Analyze')}
                </button>
              ))}
            </div>
          </div>

          {/* Mode hint */}
          <div style={{
            padding: '6px 14px',
            background: mode === 'analyze' ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.03)',
            borderBottom: '1px solid #1e293b',
            fontSize: 11, color: '#64748b',
          }}>
            {mode === 'analyze'
              ? (lang === 'Telugu' ? '📋 కొత్త SMS పేస్ట్ చేసి AI తో విశ్లేషించండి'
                : lang === 'Hindi' ? '📋 नया SMS पेस्ट करें और AI से जाँचें'
                : '📋 Paste any suspicious SMS to analyze with AI')
              : (lang === 'Telugu' ? '❓ ప్రస్తుత ఫలితం గురించి అడగండి'
                : lang === 'Hindi' ? '❓ मौजूदा विश्लेषण के बारे में पूछें'
                : '❓ Ask questions about the current analysis')}
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '12px 14px',
            display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            {chat.length === 0 && (
              <div style={{
                textAlign: 'center', padding: '24px 12px',
                color: '#475569', fontSize: 13, lineHeight: 1.6,
              }}>
                {lang === 'Telugu' ? 'నమస్కారం! నేను మీకు సహాయం చేయడానికి సిద్ధంగా ఉన్నాను 🛡️'
                  : lang === 'Hindi' ? 'नमस्ते! मैं आपकी मदद के लिए तैयार हूं 🛡️'
                  : 'Hello! I\'m ready to help you understand this analysis 🛡️'}
              </div>
            )}

            {chat.map((msg, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '90%',
                  padding: '10px 14px',
                  fontSize: 13, lineHeight: 1.7,
                  color: '#f1f5f9',
                  whiteSpace: 'pre-line',
                  borderRadius: msg.role === 'user'
                    ? '18px 18px 4px 18px'
                    : '18px 18px 18px 4px',
                  background: msg.role === 'user'
                    ? `linear-gradient(135deg,${scoreColor},${scoreColor}aa)`
                    : '#1e293b',
                  border: msg.role === 'assistant' ? '1px solid #334155' : 'none',
                }}>
                  {msg.content}
                  <div style={{
                    fontSize: 10, marginTop: 4, textAlign: 'right',
                    color: msg.role === 'user' ? 'rgba(255,255,255,0.6)' : '#475569',
                  }}>{msg.time}</div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={{
                display: 'flex', gap: 6, padding: '10px 14px',
                background: '#1e293b',
                borderRadius: '18px 18px 18px 4px',
                width: 'fit-content',
                border: '1px solid #334155',
                alignItems: 'center',
              }}>
                {loadStatus
                  ? <span style={{ fontSize: 12, color: '#94a3b8' }}>{loadStatus}</span>
                  : [0,1,2].map(i => (
                      <div key={i} style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: scoreColor,
                        animation: `taBounce 1s ${i * 0.2}s infinite`,
                      }} />
                    ))
                }
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Q chips — only in Q&A mode */}
          {mode === 'qa' && chat.length <= 1 && (
            <div style={{
              padding: '8px 12px',
              borderTop: '1px solid #1e293b',
              display: 'flex', gap: 6, flexWrap: 'wrap',
            }}>
              {(QUICK_QS[lang] || QUICK_QS.English).map((q, i) => (
                <button key={i} onClick={() => handleQA(q)} style={{
                  padding: '4px 10px', borderRadius: 999, fontSize: 11,
                  cursor: 'pointer', whiteSpace: 'nowrap',
                  background: 'rgba(59,130,246,0.12)',
                  border: '1px solid rgba(59,130,246,0.25)',
                  color: '#93c5fd',
                  transition: 'all 0.15s',
                }}>{q}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} style={{
            padding: '10px 14px',
            borderTop: '1px solid #1e293b',
            display: 'flex', gap: 8, alignItems: 'flex-end',
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
              placeholder={PLACEHOLDERS[lang] || PLACEHOLDERS.English}
              rows={mode === 'analyze' ? 3 : 1}
              style={{
                flex: 1, padding: '9px 12px',
                borderRadius: 12,
                background: '#111827',
                border: `1px solid ${input.trim() ? scoreColor + '66' : '#334155'}`,
                color: '#f1f5f9', fontSize: 13,
                outline: 'none', resize: 'none',
                lineHeight: 1.5,
                transition: 'border-color 0.2s',
                fontFamily: 'inherit',
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              style={{
                padding: '9px 14px', borderRadius: 12,
                border: 'none', cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
                fontSize: 16, color: 'white', flexShrink: 0,
                background: input.trim() && !isLoading
                  ? `linear-gradient(135deg,${scoreColor},${scoreColor}cc)`
                  : '#1e293b',
                opacity: input.trim() && !isLoading ? 1 : 0.5,
                transition: 'all 0.2s',
                alignSelf: 'flex-end',
              }}
            >➤</button>
          </form>
        </div>
      )}

      <style>{`
        @keyframes taSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes taBounce {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-6px); }
        }
      `}</style>
    </>
  );
}