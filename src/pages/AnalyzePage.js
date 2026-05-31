import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MessageHighlight from '../components/MessageHighlight';
import VoiceAssistant from '../components/VoiceAssistant';
import { analyzeMessage, translateContent } from '../lib/huggingface';

/* ═══════════════════════════════════════════════════════
   SCORE COLORS — strictly enforced ranges
   1–30   → Safe       → GREEN  #22c55e
   31–70  → Suspicious → YELLOW #f59e0b
   71–100 → High Risk  → RED    #ef4444
═══════════════════════════════════════════════════════ */
function getScoreColor(score) {
  if (score <= 30) return '#22c55e';
  if (score <= 70) return '#f59e0b';
  return '#ef4444';
}
function getScoreLabel(score) {
  if (score <= 30) return 'Safe';
  if (score <= 70) return 'Suspicious';
  return 'High Risk';
}

const FRAUD_ICONS = {
  'UPI Fraud':'💸','Job Scam':'💼','Lottery Scam':'🎰',
  'Phishing':'🎣','Others':'⚠️','None':'✅',
};

function getRiskEmoji(r) {
  return r === 'Safe' ? '✅' : r === 'Suspicious' ? '⚠️' : '🚨';
}

/* ═══════════════════════════════════════════════════════
   STATIC UI TRANSLATIONS
═══════════════════════════════════════════════════════ */
const UI = {
  English: {
    fraudType:'Fraud Type', keywords:'Suspicious keywords detected',
    analyzedMsg:'📩 Analyzed Message', explanation:'🧠 AI Explanation',
    whatToDo:'⚡ What to Do Now', tips:'🛡️ Prevention Tips',
    aiAssistant:'AI Assistant', poweredBy:'Powered by Hugging Face AI',
    checkAnother:'🔍 Check Another Message', reportCrime:'🚨 Report to Cyber Crime',
    history:'🕒 History', noHistory:'No history yet',
    translating:'🌐 Translating entire page with AI...', back:'← Back',
    safe:'Safe', suspicious:'Suspicious', highRisk:'High Risk',
    askAbout:'Ask questions or analyze a new message',
    pasteNew:'Paste any SMS — Hugging Face AI analyzes it live',
    askCurrent:'Ask me anything about the scam result shown above',
    clearHistory:'🗑️ Clear History',
  },
  Telugu: {
    fraudType:'మోసం రకం', keywords:'అనుమానాస్పద పదాలు గుర్తించబడ్డాయి',
    analyzedMsg:'📩 విశ్లేషించిన సందేశం', explanation:'🧠 AI వివరణ',
    whatToDo:'⚡ ఇప్పుడు ఏమి చేయాలి', tips:'🛡️ నివారణ చిట్కాలు',
    aiAssistant:'AI సహాయకుడు', poweredBy:'Hugging Face AI తో విశ్లేషించబడింది',
    checkAnother:'🔍 మరో సందేశం తనిఖీ చేయండి', reportCrime:'🚨 సైబర్ క్రైమ్‌కు నివేదించండి',
    history:'🕒 చరిత్ర', noHistory:'చరిత్ర లేదు',
    translating:'🌐 మొత్తం పేజీ AI తో అనువదిస్తోంది...', back:'← వెనుకకు',
    safe:'సురక్షితం', suspicious:'అనుమానాస్పదం', highRisk:'అధిక ప్రమాదం',
    askAbout:'అడగండి లేదా కొత్త SMS విశ్లేషించండి',
    pasteNew:'SMS పేస్ట్ చేయండి — Hugging Face AI తో విశ్లేషించబడుతుంది',
    askCurrent:'పై ఫలితం గురించి ఏదైనా అడగండి',
    clearHistory:'🗑️ చరిత్ర తొలగించండి',
  },
  Hindi: {
    fraudType:'धोखाधड़ी का प्रकार', keywords:'संदिग्ध शब्द मिले',
    analyzedMsg:'📩 विश्लेषित संदेश', explanation:'🧠 AI स्पष्टीकरण',
    whatToDo:'⚡ अभी क्या करें', tips:'🛡️ सुरक्षा सुझाव',
    aiAssistant:'AI सहायक', poweredBy:'Hugging Face AI द्वारा विश्लेषित',
    checkAnother:'🔍 दूसरा संदेश जाँचें', reportCrime:'🚨 साइबर क्राइम को रिपोर्ट करें',
    history:'🕒 इतिहास', noHistory:'कोई इतिहास नहीं',
    translating:'🌐 पूरा पेज AI से अनुवाद हो रहा है...', back:'← वापस',
    safe:'सुरक्षित', suspicious:'संदिग्ध', highRisk:'उच्च जोखिम',
    askAbout:'पूछें या नया SMS जाँचें',
    pasteNew:'SMS पेस्ट करें — Hugging Face AI से जाँचें',
    askCurrent:'ऊपर दिए गए परिणाम के बारे में कुछ भी पूछें',
    clearHistory:'🗑️ इतिहास साफ करें',
  },
};

const FRAUD_TRANSLATIONS = {
  Telugu:{'UPI Fraud':'యూపీఐ మోసం','Job Scam':'ఉద్యోగ మోసం','Lottery Scam':'లాటరీ మోసం','Phishing':'ఫిషింగ్','Others':'ఇతర మోసం','None':'సురక్షితం'},
  Hindi: {'UPI Fraud':'यूपीआई धोखाधड़ी','Job Scam':'नौकरी धोखाधड़ी','Lottery Scam':'लॉटरी धोखाधड़ी','Phishing':'फिशिंग','Others':'अन्य धोखाधड़ी','None':'सुरक्षित'},
};

const QUICK_QS = {
  English:["What's the score?","What should I do?","How to report?","Is OTP safe?"],
  Telugu: ['స్కోర్ ఎంత?','ఏమి చేయాలి?','ఎలా నివేదించాలి?','OTP ఇవ్వాలా?'],
  Hindi:  ['स्कोर क्या है?','क्या करें?','कैसे रिपोर्ट करें?','OTP दें?'],
};

/* ═══════════════════════════════════════════════════════
   Q&A ENGINE
═══════════════════════════════════════════════════════ */
function getAnswer(q, result, lang) {
  if (!result) return 'Please analyze a message first.';
  const low = q.toLowerCase();
  const { scamScore, fraudType, suspiciousKeywords, whatToDoNow } = result;
  const kw = (suspiciousKeywords||[]).slice(0,3).join(', ');
  const scoreLabel = getScoreLabel(scamScore);

  if (lang === 'Telugu') {
    if (low.includes('score')||low.includes('స్కోర్')||low.includes('ఎంత'))
      return `స్కామ్ స్కోర్ ${scamScore}/100 — ${scoreLabel === 'Safe' ? 'సురక్షితంగా కనిపిస్తోంది ✅' : scoreLabel === 'Suspicious' ? `అనుమానాస్పదంగా ఉంది ⚠️. రకం: ${FRAUD_TRANSLATIONS.Telugu[fraudType]||fraudType}` : `చాలా ప్రమాదకరం 🚨! రకం: ${FRAUD_TRANSLATIONS.Telugu[fraudType]||fraudType}${kw?`. అనుమానాస్పద పదాలు: "${kw}"`:''}`}`;
    if (low.includes('చేయాలి')||low.includes('ఏమి'))
      return `ఇప్పుడు చేయండి:\n1. ${whatToDoNow?.[0]||'పంపినవారిని బ్లాక్ చేయండి'}\n2. ${whatToDoNow?.[1]||'1930కు కాల్ చేయండి'}\n3. ${whatToDoNow?.[2]||'cybercrime.gov.in లో నివేదించండి'}`;
    if (low.includes('otp')||low.includes('ఇవ్వాలా'))
      return 'వద్దు! OTP ఎవరికీ ఇవ్వకూడదు — బ్యాంక్ ఉద్యోగులకు కూడా కాదు.';
    if (low.includes('నివేదించ')||low.includes('report'))
      return '1930కు కాల్ చేయండి (24/7)\ncybercrime.gov.in సందర్శించండి';
    return 'అడగండి:\n• "స్కోర్ ఎంత?" • "ఏమి చేయాలి?" • "OTP ఇవ్వాలా?" • "ఎలా నివేదించాలి?"';
  }
  if (lang === 'Hindi') {
    if (low.includes('score')||low.includes('स्कोर')||low.includes('कितना'))
      return `स्कैम स्कोर ${scamScore}/100 — ${scoreLabel === 'Safe' ? 'सुरक्षित लगता है ✅' : scoreLabel === 'Suspicious' ? `संदिग्ध है ⚠️. प्रकार: ${FRAUD_TRANSLATIONS.Hindi[fraudType]||fraudType}` : `बहुत खतरनाक 🚨! प्रकार: ${FRAUD_TRANSLATIONS.Hindi[fraudType]||fraudType}${kw?`. संदिग्ध शब्द: "${kw}"`:''}`}`;
    if (low.includes('करें')||low.includes('क्या'))
      return `अभी करें:\n1. ${whatToDoNow?.[0]||'भेजने वाले को ब्लॉक करें'}\n2. ${whatToDoNow?.[1]||'1930 पर कॉल करें'}\n3. ${whatToDoNow?.[2]||'cybercrime.gov.in पर रिपोर्ट करें'}`;
    if (low.includes('otp')||low.includes('ओटीपी'))
      return 'नहीं! OTP किसी को न दें — बैंक कर्मचारियों को भी नहीं।';
    if (low.includes('रिपोर्ट')||low.includes('report'))
      return '1930 पर कॉल करें (24/7)\ncybercrime.gov.in पर जाएं';
    return 'पूछें:\n• "स्कोर क्या है?" • "क्या करें?" • "OTP दें?" • "कैसे रिपोर्ट करें?"';
  }
  // English
  if (low.includes('score')||low.includes('risk')||low.includes('how bad'))
    return `Scam score: ${scamScore}/100 — ${scoreLabel === 'Safe' ? 'Looks safe ✅. No major fraud patterns detected.' : scoreLabel === 'Suspicious' ? `Suspicious ⚠️. Type: ${fraudType}.${kw?` Watch for: "${kw}"`:''} Proceed with caution.` : `Very dangerous 🚨! This is ${fraudType}.${kw?` Red flags: "${kw}".`:''} Take action immediately.`}`;
  if (low.includes('do')||low.includes('action')||low.includes('step'))
    return `Here's what to do:\n1. ${whatToDoNow?.[0]||'Block the sender'}\n2. ${whatToDoNow?.[1]||'Call 1930 immediately'}\n3. ${whatToDoNow?.[2]||'Report at cybercrime.gov.in'}`;
  if (low.includes('otp')||low.includes('share'))
    return 'No! Never share your OTP with anyone — not even bank employees. Sharing OTP gives scammers instant account access.';
  if (low.includes('report')||low.includes('1930'))
    return 'To report:\n• Call 1930 (24/7 cyber helpline)\n• Visit cybercrime.gov.in\n• Go to your nearest police station';
  return 'Ask me:\n• "What\'s the score?" • "What should I do?" • "How to report?" • "Is OTP safe to share?"';
}

/* ═══════════════════════════════════════════════════════
   ANIMATED SCORE RING
═══════════════════════════════════════════════════════ */
function ScoreRing({ score }) {
  const [val, setVal] = useState(0);
  const color = getScoreColor(score);
  useEffect(() => {
    let f; const t0 = performance.now();
    const go = (now) => {
      const p = Math.min((now - t0) / 1200, 1);
      setVal(Math.round((1 - Math.pow(1 - p, 3)) * score));
      if (p < 1) f = requestAnimationFrame(go);
    };
    f = requestAnimationFrame(go);
    return () => cancelAnimationFrame(f);
  }, [score]);
  const r = 46, circ = 2 * Math.PI * r;
  return (
    <div style={{ position:'relative', width:120, height:120, margin:'0 auto' }}>
      <svg width="120" height="120" style={{ transform:'rotate(-90deg)' }}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="9"/>
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="9"
          strokeLinecap="round" strokeDasharray={`${(val/100)*circ} ${circ}`}
          style={{ transition:'stroke 0.4s ease' }}/>
      </svg>
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
        <div style={{ fontSize:30, fontWeight:900, color, lineHeight:1, fontFamily:"'Syne',sans-serif", textShadow:`0 0 16px ${color}88`, transition:'color 0.4s ease' }}>{val}</div>
        <div style={{ color:'#475569', fontSize:11 }}>/ 100</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   INLINE AI CHAT
═══════════════════════════════════════════════════════ */
function InlineAIChat({ result, message, lang, onReanalyze }) {
  const [mode, setMode]           = useState('qa');
  const [input, setInput]         = useState('');
  const [chat, setChat]           = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadStatus, setLoadStatus] = useState('');
  const chatEndRef = useRef(null);
  const color = getScoreColor(result?.scamScore || 0);
  const ui = UI[lang];

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:'smooth' }); }, [chat]);

  useEffect(() => {
    if (!result) return;
    const s = result.scamScore;
    const label = getScoreLabel(s);
    const greet =
      lang === 'Telugu'
        ? label === 'Safe'       ? `✅ సురక్షితం! స్కోర్ ${s}/100. నన్ను అడగండి!`
        : label === 'Suspicious' ? `⚠️ జాగ్రత్త! స్కోర్ ${s}/100. ఇది ${FRAUD_TRANSLATIONS.Telugu[result.fraudType]||result.fraudType}. నన్ను అడగండి!`
        :                          `🚨 హెచ్చరిక! స్కోర్ ${s}/100. ఇది ${FRAUD_TRANSLATIONS.Telugu[result.fraudType]||result.fraudType}! నన్ను అడగండి!`
      : lang === 'Hindi'
        ? label === 'Safe'       ? `✅ सुरक्षित! स्कोर ${s}/100. मुझसे पूछें!`
        : label === 'Suspicious' ? `⚠️ सावधान! स्कोर ${s}/100. यह ${FRAUD_TRANSLATIONS.Hindi[result.fraudType]||result.fraudType} है।`
        :                          `🚨 खतरा! स्कोर ${s}/100. यह ${FRAUD_TRANSLATIONS.Hindi[result.fraudType]||result.fraudType} है!`
        : label === 'Safe'       ? `✅ Looks safe! Score ${s}/100. Ask me anything!`
        : label === 'Suspicious' ? `⚠️ Warning! Score ${s}/100 — Suspicious. This looks like ${result.fraudType}. Ask me anything!`
        :                          `🚨 High Alert! Score ${s}/100 — this is ${result.fraudType}! Ask me anything!`;
    setChat([{ role:'assistant', content:greet, time:new Date().toLocaleTimeString() }]);
  }, [result, lang]);

  function addMsg(role, content) { setChat(p => [...p, { role, content, time:new Date().toLocaleTimeString() }]); }

  async function handleQA(q) {
    if (!q.trim()) return;
    addMsg('user', q); setIsLoading(true);
    await new Promise(r => setTimeout(r, 300));
    addMsg('assistant', getAnswer(q, result, lang));
    setIsLoading(false);
  }

  async function handleAnalyze(txt) {
    if (!txt.trim()) return;
    addMsg('user', `🔍 "${txt.substring(0,55)}${txt.length>55?'...':''}"`);
    setIsLoading(true); setLoadStatus('');
    try {
      const nr = await analyzeMessage(txt, s => setLoadStatus(s));
      const em = nr.scamScore <= 30 ? '🟢' : nr.scamScore <= 70 ? '🟡' : '🔴';
      addMsg('assistant', `${em} **${nr.riskLevel}** — Score: ${nr.scamScore}/100\n**Type:** ${nr.fraudType}\n\n${nr.explanation}\n\n**Next step:** ${nr.whatToDoNow?.[0]||'Stay safe.'}`);
      onReanalyze?.(txt, nr);
    } catch { addMsg('assistant', 'Analysis failed. Please try again.'); }
    setIsLoading(false); setLoadStatus('');
  }

  function handleSubmit(e) {
    e.preventDefault(); const txt = input.trim(); if (!txt) return;
    setInput(''); mode==='analyze' ? handleAnalyze(txt) : handleQA(txt);
  }

  const placeholder = mode==='analyze'
    ? (lang==='Telugu'?'కొత్త SMS పేస్ట్ చేయండి...':lang==='Hindi'?'नया SMS पेस्ट करें...':'Paste a new suspicious SMS to analyze...')
    : (lang==='Telugu'?'ఈ స్కామ్ గురించి అడగండి...':lang==='Hindi'?'इस स्कैम के बारे में पूछें...':'Ask about this scam result...');

  return (
    <div style={{ borderRadius:24, overflow:'hidden', border:`1px solid ${color}33`, background:'linear-gradient(145deg,rgba(10,12,26,0.98),rgba(6,7,15,0.99))', boxShadow:`0 0 40px ${color}18` }}>
      {/* Header */}
      <div style={{ padding:'18px 20px', background:`linear-gradient(135deg,${color}18,transparent)`, borderBottom:`1px solid ${color}22`, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:40, height:40, borderRadius:'50%', background:`linear-gradient(135deg,${color},${color}88)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, boxShadow:`0 4px 14px ${color}44` }}>💬</div>
          <div>
            <div style={{ fontWeight:800, fontSize:15, color:'#F1F5F9', fontFamily:"'Syne',sans-serif" }}>🤖 {ui.aiAssistant}</div>
            <div style={{ fontSize:11, color:'#475569', marginTop:2 }}>{ui.askAbout}</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:4, background:'rgba(255,255,255,0.05)', borderRadius:10, padding:3 }}>
          {['qa','analyze'].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{ padding:'7px 14px', borderRadius:8, fontSize:12, fontWeight:700, cursor:'pointer', border:'none', transition:'all 0.18s', background:mode===m?`linear-gradient(135deg,${color},${color}bb)`:'transparent', color:mode===m?'#fff':'#64748b' }}>
              {m==='qa'?'❓ Q&A':(lang==='Telugu'?'🔍 విశ్లేషించు':lang==='Hindi'?'🔍 जाँचें':'🔍 Analyze')}
            </button>
          ))}
        </div>
      </div>
      <div style={{ padding:'7px 20px', fontSize:11, color:'#334155', background:mode==='analyze'?'rgba(59,130,246,0.06)':'rgba(255,255,255,0.02)', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
        {mode==='analyze'?ui.pasteNew:ui.askCurrent}
      </div>
      {/* Messages */}
      <div style={{ height:280, overflowY:'auto', padding:'14px 16px 8px', display:'flex', flexDirection:'column', gap:10 }}>
        {chat.map((msg, i) => (
          <div key={i} style={{ display:'flex', justifyContent:msg.role==='user'?'flex-end':'flex-start' }}>
            <div style={{ maxWidth:'88%', padding:'10px 14px', fontSize:13.5, lineHeight:1.75, color:'#F1F5F9', whiteSpace:'pre-line', borderRadius:msg.role==='user'?'18px 18px 4px 18px':'18px 18px 18px 4px', background:msg.role==='user'?`linear-gradient(135deg,${color},${color}bb)`:'#1e293b', border:msg.role==='assistant'?'1px solid #334155':'none', boxShadow:msg.role==='user'?`0 4px 14px ${color}44`:'none' }}>
              {msg.content}
              <div style={{ fontSize:10, marginTop:4, textAlign:'right', color:msg.role==='user'?'rgba(255,255,255,0.5)':'#334155' }}>{msg.time}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div style={{ display:'flex', gap:6, padding:'10px 14px', background:'#1e293b', borderRadius:'18px 18px 18px 4px', width:'fit-content', border:'1px solid #334155', alignItems:'center' }}>
            {loadStatus?<span style={{ fontSize:12, color:'#94a3b8' }}>{loadStatus}</span>:[0,1,2].map(i=><div key={i} style={{ width:8, height:8, borderRadius:'50%', background:color, animation:`aiBounce 1s ${i*0.2}s infinite` }}/>)}
          </div>
        )}
        <div ref={chatEndRef}/>
      </div>
      {mode==='qa' && (
        <div style={{ padding:'6px 16px 10px', display:'flex', gap:6, flexWrap:'wrap' }}>
          {(QUICK_QS[lang]||QUICK_QS.English).map((q,i)=>(
            <button key={i} onClick={()=>handleQA(q)} style={{ padding:'5px 13px', borderRadius:999, fontSize:11.5, cursor:'pointer', background:`${color}15`, border:`1px solid ${color}35`, color, fontWeight:600, whiteSpace:'nowrap' }}>{q}</button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} style={{ padding:'10px 16px 16px', display:'flex', gap:8, alignItems:'flex-end', borderTop:'1px solid rgba(255,255,255,0.05)' }}>
        <textarea value={input} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();handleSubmit(e);}}}
          placeholder={placeholder} rows={mode==='analyze'?3:1}
          style={{ flex:1, padding:'10px 14px', borderRadius:14, background:'#111827', border:`1px solid ${input.trim()?color+'55':'#1e293b'}`, color:'#F1F5F9', fontSize:13.5, outline:'none', resize:'none', lineHeight:1.5, fontFamily:'inherit', transition:'border-color 0.2s' }}/>
        <button type="submit" disabled={!input.trim()||isLoading} style={{ padding:'10px 16px', borderRadius:14, border:'none', cursor:input.trim()&&!isLoading?'pointer':'not-allowed', fontSize:17, color:'#fff', flexShrink:0, alignSelf:'flex-end', background:input.trim()&&!isLoading?`linear-gradient(135deg,${color},${color}cc)`:'#1e293b', opacity:input.trim()&&!isLoading?1:0.4, transition:'all 0.2s' }}>➤</button>
      </form>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TRANSLATING OVERLAY
═══════════════════════════════════════════════════════ */
function TranslatingOverlay({ lang }) {
  const ui = UI[lang];
  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, background:'rgba(6,7,15,0.9)', backdropFilter:'blur(14px)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:20 }}>
      <div style={{ fontSize:52 }}>{lang==='English'?'🇬🇧':'🇮🇳'}</div>
      <div style={{ display:'flex', gap:8 }}>
        {[0,1,2].map(i=><div key={i} style={{ width:14, height:14, borderRadius:'50%', background:'linear-gradient(135deg,#818CF8,#C084FC)', animation:`aiBounce 1s ${i*0.2}s infinite` }}/>)}
      </div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:22, color:'#F1F5F9', textAlign:'center', padding:'0 32px' }}>{ui.translating}</div>
      <div style={{ fontSize:13, color:'#64748b' }}>
        {lang==='Telugu'?'Explanation, steps & tips అన్నీ అనువదిస్తోంది':lang==='Hindi'?'Explanation, steps और tips सब अनुवाद हो रहे हैं':'Translating explanation, steps & tips back to English'}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   HISTORY HELPERS
═══════════════════════════════════════════════════════ */
function saveToHistory(message, result) {
  try {
    const h = JSON.parse(localStorage.getItem('scamshield_history')||'[]');
    h.unshift({ id:Date.now(), message:message.substring(0,80), scamScore:result.scamScore, riskLevel:result.riskLevel, fraudType:result.fraudType, time:new Date().toLocaleTimeString() });
    localStorage.setItem('scamshield_history', JSON.stringify(h.slice(0,20)));
  } catch {}
}
function getHistory() { try { return JSON.parse(localStorage.getItem('scamshield_history')||'[]'); } catch { return []; } }

/* ═══════════════════════════════════════════════════════
   TRANSLATE RESULT CONTENT VIA HF API
═══════════════════════════════════════════════════════ */
async function translateResultContent(result, lang) {
  if (lang==='English') return result;
  const [explanation, whatToDoNow, preventiveTips] = await Promise.all([
    translateContent(result.explanation, lang),
    Promise.all((result.whatToDoNow||[]).map(s => translateContent(s, lang))),
    Promise.all((result.preventiveTips||[]).map(s => translateContent(s, lang))),
  ]);
  return { ...result, explanation, whatToDoNow, preventiveTips };
}

/* ═══════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════ */
export default function AnalyzePage() {
  const { state }  = useLocation();
  const navigate   = useNavigate();

  const baseResult  = state?.result  || null;
  const baseMessage = state?.message || '';

  const [lang, setLang]                         = useState('English');
  const [displayResult, setDisplayResult]       = useState(baseResult);
  const [currentMessage, setCurrentMessage]     = useState(baseMessage);
  const [isTranslating, setIsTranslating]       = useState(false);
  const [showHistory, setShowHistory]           = useState(false);
  const [history, setHistory]                   = useState([]);
  const translationCache = useRef({ English: baseResult });

  useEffect(() => {
    setHistory(getHistory());
    if (baseResult && baseMessage) saveToHistory(baseMessage, baseResult);
  }, []);

  /* ── Language switch → translate whole page ── */
  const handleLangChange = useCallback(async (newLang) => {
    if (newLang === lang || isTranslating) return;
    setLang(newLang);
    if (translationCache.current[newLang]) {
      setDisplayResult(translationCache.current[newLang]);
      return;
    }
    setIsTranslating(true);
    try {
      const translated = await translateResultContent(baseResult, newLang);
      translationCache.current[newLang] = translated;
      setDisplayResult(translated);
    } catch {
      setDisplayResult(baseResult);
    }
    setIsTranslating(false);
  }, [lang, baseResult, isTranslating]);

  const handleReanalyze = (newMsg, newResult) => {
    setCurrentMessage(newMsg);
    setDisplayResult(newResult);
    translationCache.current = { English: newResult };
    setLang('English');
    saveToHistory(newMsg, newResult);
    setHistory(getHistory());
    window.scrollTo({ top:0, behavior:'smooth' });
  };

  if (!displayResult) return (
    <div style={{ minHeight:'100vh', background:'#06070F', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16 }}>
      <div style={{ fontSize:56 }}>🔍</div>
      <p style={{ color:'#94a3b8', fontSize:16 }}>No analysis found. Please analyze a message first.</p>
      <button onClick={()=>navigate('/home')} style={{ padding:'12px 28px', borderRadius:12, background:'linear-gradient(135deg,#818CF8,#C084FC)', border:'none', color:'#fff', fontWeight:700, fontSize:14, cursor:'pointer' }}>← Go to Home</button>
    </div>
  );

  const result     = displayResult;
  const message    = currentMessage;
  const ui         = UI[lang];
  const scoreColor = getScoreColor(result.scamScore);
  const scoreLabel = getScoreLabel(result.scamScore);
  const fraudLabel = lang==='English' ? result.fraudType : (FRAUD_TRANSLATIONS[lang]?.[result.fraudType] || result.fraudType);
  const riskLabel  = lang==='English' ? scoreLabel : lang==='Telugu' ? (scoreLabel==='Safe'?'సురక్షితం':scoreLabel==='Suspicious'?'అనుమానాస్పదం':'అధిక ప్రమాదం') : (scoreLabel==='Safe'?'सुरक्षित':scoreLabel==='Suspicious'?'संदिग्ध':'उच्च जोखिम');

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'linear-gradient(160deg,#06070F 0%,#0A0C1E 40%,#080A16 100%)', fontFamily:"'DM Sans',sans-serif", color:'#F1F5F9' }}>

      {isTranslating && <TranslatingOverlay lang={lang}/>}

      {/* Sidebar */}
      <div style={{ width:showHistory?280:0, minWidth:showHistory?280:0, overflow:'hidden', transition:'all 0.3s ease', background:'#0A0C1E', borderRight:'1px solid rgba(129,140,248,0.15)', display:'flex', flexDirection:'column', position:'fixed', top:0, bottom:56, left:0, zIndex:50 }}>
        <div style={{ padding:'20px 16px', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontWeight:800, color:'#f1f5f9', fontSize:15, fontFamily:"'Syne',sans-serif" }}>{ui.history}</div>
          <div style={{ color:'#475569', fontSize:11, marginTop:4 }}>Last 20 analyses</div>
        </div>
        <div style={{ flex:1, overflowY:'auto', padding:12 }}>
          {history.length===0
            ? <div style={{ color:'#475569', fontSize:13, textAlign:'center', padding:24 }}>{ui.noHistory}</div>
            : history.map(item=>(
              <div key={item.id} style={{ padding:'10px 12px', borderRadius:10, marginBottom:8, background:'#111827', border:`1px solid ${getScoreColor(item.scamScore)}22` }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontSize:12, fontWeight:800, color:getScoreColor(item.scamScore) }}>{item.scamScore}/100</span>
                  <span style={{ fontSize:10, color:'#475569' }}>{item.time}</span>
                </div>
                <div style={{ fontSize:12, color:'#94a3b8', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.message}...</div>
                <div style={{ fontSize:11, color:getScoreColor(item.scamScore), marginTop:4 }}>{item.fraudType} • {item.riskLevel}</div>
              </div>
            ))
          }
        </div>
        <div style={{ padding:12, borderTop:'1px solid rgba(255,255,255,0.06)' }}>
          <button onClick={()=>{localStorage.removeItem('scamshield_history');setHistory([]);}} style={{ width:'100%', padding:'8px', borderRadius:8, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', color:'#fca5a5', fontSize:12, cursor:'pointer' }}>{ui.clearHistory}</button>
        </div>
      </div>

      {/* Main */}
      <main style={{ flex:1, marginLeft:showHistory?280:0, transition:'margin 0.3s ease', padding:'32px 24px 100px' }}>
        <div style={{ maxWidth:780, margin:'0 auto' }}>

          {/* Top bar */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={()=>navigate('/home')} style={{ padding:'8px 14px', borderRadius:10, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'#94a3b8', fontSize:13, cursor:'pointer', fontWeight:600 }}>{ui.back}</button>
              <button onClick={()=>setShowHistory(!showHistory)} style={{ padding:'8px 14px', borderRadius:10, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'#94a3b8', fontSize:13, cursor:'pointer', fontWeight:600 }}>
                {showHistory?'✕':`${ui.history} (${history.length})`}
              </button>
            </div>

            {/* ── LANGUAGE SWITCHER ── */}
            <div style={{ display:'flex', gap:4, background:'rgba(255,255,255,0.04)', borderRadius:12, padding:4 }}>
              {['English','Telugu','Hindi'].map(l=>(
                <button key={l} onClick={()=>handleLangChange(l)} disabled={isTranslating} style={{ padding:'8px 16px', borderRadius:9, fontSize:12, fontWeight:700, cursor:isTranslating?'wait':'pointer', border:'none', transition:'all 0.18s', background:lang===l?'linear-gradient(135deg,#818CF8,#C084FC)':'transparent', color:lang===l?'#fff':'#64748b', opacity:isTranslating&&lang!==l?0.5:1 }}>
                  {l==='English'?'🇬🇧 EN':l==='Telugu'?'🇮🇳 TE':'🇮🇳 HI'}
                  {isTranslating&&lang===l&&<span style={{ marginLeft:6 }}>⏳</span>}
                </button>
              ))}
            </div>
          </div>

          {/* ── SCORE CARD ── */}
          <div style={{ display:'flex', alignItems:'center', gap:28, flexWrap:'wrap', marginBottom:16, padding:'28px', borderRadius:24, background:`linear-gradient(145deg,${scoreColor}12,rgba(10,12,26,0.96))`, border:`1px solid ${scoreColor}44`, boxShadow:`0 0 40px ${scoreColor}28`, transition:'all 0.5s ease', animation:'fadeUp 0.5s ease both' }}>
            <div style={{ textAlign:'center', minWidth:130 }}>
              <ScoreRing score={result.scamScore}/>
              <div style={{ marginTop:12 }}>
                <span style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'6px 18px', borderRadius:999, fontSize:13, fontWeight:800, background:`${scoreColor}22`, border:`1px solid ${scoreColor}55`, color:scoreColor, transition:'all 0.4s ease', boxShadow:`0 0 16px ${scoreColor}33` }}>
                  {getRiskEmoji(scoreLabel)} {riskLabel}
                </span>
              </div>
            </div>
            <div style={{ flex:1, minWidth:200 }}>
              <div style={{ color:'#475569', fontSize:11, fontWeight:800, letterSpacing:1.5, textTransform:'uppercase', marginBottom:8 }}>{ui.fraudType}</div>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                <span style={{ fontSize:36 }}>{FRAUD_ICONS[result.fraudType]||'⚠️'}</span>
                <span style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:800, color:'#F1F5F9' }}>{fraudLabel}</span>
              </div>
              {result.suspiciousKeywords?.length>0 && (
                <div>
                  <div style={{ color:'#475569', fontSize:11, marginBottom:8, fontWeight:700 }}>{ui.keywords}:</div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                    {result.suspiciousKeywords.map((kw,i)=>(
                      <span key={i} style={{ background:`${scoreColor}18`, color:scoreColor, border:`1px solid ${scoreColor}40`, padding:'3px 12px', borderRadius:999, fontSize:12, fontWeight:600 }}>{kw}</span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ marginTop:14, display:'inline-flex', alignItems:'center', gap:6, padding:'4px 12px', borderRadius:999, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)' }}>
                <span>🤗</span><span style={{ fontSize:11, color:'#475569', fontWeight:600 }}>{ui.poweredBy}</span>
              </div>
            </div>
          </div>

          {/* Analyzed Message */}
          <div style={{ marginBottom:16, padding:'22px 24px', borderRadius:20, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', animation:'fadeUp 0.5s ease 0.1s both' }}>
            <div style={{ color:'#475569', fontSize:11, fontWeight:800, letterSpacing:1.5, textTransform:'uppercase', marginBottom:14 }}>{ui.analyzedMsg}</div>
            <MessageHighlight message={message} keywords={result.suspiciousKeywords}/>
          </div>

          {/* AI Explanation — TRANSLATED */}
          <div style={{ marginBottom:16, padding:'22px 24px', borderRadius:20, background:`${scoreColor}08`, border:`1px solid ${scoreColor}33`, animation:'fadeUp 0.5s ease 0.15s both', transition:'all 0.4s ease' }}>
            <div style={{ color:'#94a3b8', fontSize:11, fontWeight:800, letterSpacing:1.5, textTransform:'uppercase', marginBottom:14 }}>{ui.explanation}</div>
            <p style={{ fontSize:15, lineHeight:1.85, color:'#E2E8F0' }}>{result.explanation}</p>
          </div>

          {/* What to Do — TRANSLATED */}
          <div style={{ marginBottom:16, padding:'22px 24px', borderRadius:20, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', animation:'fadeUp 0.5s ease 0.2s both' }}>
            <div style={{ color:'#94a3b8', fontSize:11, fontWeight:800, letterSpacing:1.5, textTransform:'uppercase', marginBottom:18 }}>{ui.whatToDo}</div>
            <ol style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:14 }}>
              {result.whatToDoNow?.map((step,i)=>(
                <li key={i} style={{ display:'flex', gap:14, alignItems:'flex-start' }}>
                  <span style={{ background:`linear-gradient(135deg,${scoreColor},${scoreColor}99)`, color:'#fff', width:30, height:30, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:13, flexShrink:0, boxShadow:`0 4px 12px ${scoreColor}44`, transition:'background 0.4s ease' }}>{i+1}</span>
                  <span style={{ color:'#CBD5E1', lineHeight:1.7, paddingTop:5, fontSize:14 }}>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Prevention Tips — TRANSLATED */}
          <div style={{ marginBottom:16, padding:'22px 24px', borderRadius:20, background:'rgba(59,130,246,0.05)', border:'1px solid rgba(59,130,246,0.15)', animation:'fadeUp 0.5s ease 0.25s both' }}>
            <div style={{ color:'#94a3b8', fontSize:11, fontWeight:800, letterSpacing:1.5, textTransform:'uppercase', marginBottom:16 }}>{ui.tips}</div>
            {result.preventiveTips?.map((tip,i)=>(
              <div key={i} style={{ display:'flex', gap:12, marginBottom:12, color:'#94a3b8', fontSize:14, lineHeight:1.7 }}>
                <span>💡</span><span>{tip}</span>
              </div>
            ))}
          </div>

          {/* Inline AI Chat */}
          <div style={{ marginBottom:24, animation:'fadeUp 0.5s ease 0.3s both' }}>
            <div style={{ color:'#475569', fontSize:11, fontWeight:800, letterSpacing:1.5, textTransform:'uppercase', marginBottom:12 }}>🤖 {ui.aiAssistant}</div>
            <InlineAIChat result={result} message={message} lang={lang} onReanalyze={handleReanalyze}/>
          </div>

          {/* Buttons */}
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', animation:'fadeUp 0.5s ease 0.35s both' }}>
            <button onClick={()=>navigate('/home')} style={{ flex:1, padding:'14px', borderRadius:14, border:'none', cursor:'pointer', background:'linear-gradient(135deg,#818CF8,#C084FC)', color:'#fff', fontWeight:800, fontSize:14, fontFamily:"'DM Sans',sans-serif", boxShadow:'0 4px 20px rgba(129,140,248,0.4)' }}>{ui.checkAnother}</button>
            <button onClick={()=>window.open('https://cybercrime.gov.in','_blank')} style={{ flex:1, padding:'14px', borderRadius:14, cursor:'pointer', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', color:'#fca5a5', fontWeight:700, fontSize:14, fontFamily:"'DM Sans',sans-serif" }}>{ui.reportCrime}</button>
          </div>
        </div>
      </main>

      {/* Helpline */}
      <div style={{ position:'fixed', bottom:0, left:0, right:0, zIndex:100, background:'linear-gradient(90deg,rgba(120,12,12,0.97),rgba(153,27,27,0.97))', backdropFilter:'blur(14px)', borderTop:'1px solid rgba(239,68,68,0.3)', padding:'10px 28px', display:'flex', alignItems:'center', justifyContent:'center', gap:22, flexWrap:'wrap' }}>
        <span style={{ fontSize:13, color:'#FCA5A5', fontWeight:700 }}>🚨 {lang==='Telugu'?'సైబర్ క్రైమ్ హెల్ప్‌లైన్':lang==='Hindi'?'साइबर क्राइम हेल्पलाइन':'Cyber Crime Helpline'}</span>
        <a href="tel:1930" style={{ fontSize:18, fontFamily:"'Syne',sans-serif", fontWeight:900, color:'#FFF', textDecoration:'none', padding:'5px 20px', borderRadius:9, background:'rgba(239,68,68,0.5)', border:'1px solid rgba(239,68,68,0.7)', boxShadow:'0 0 22px rgba(239,68,68,0.4)' }}>📞 1930</a>
        <span style={{ fontSize:12, color:'#FCA5A5', opacity:0.8 }}>cybercrime.gov.in</span>
      </div>

      <VoiceAssistant result={result} message={message} lang={lang}/>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes aiBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-thumb { background:linear-gradient(#818CF8,#C084FC); border-radius:3px; }
      `}</style>
    </div>
  );
}