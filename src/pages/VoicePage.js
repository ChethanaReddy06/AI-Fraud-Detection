import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveAnalysis } from '../lib/firebase';

// ─── Pretrained Model Loader ──────────────────────────────────────────
let pipelineInstance = null;

async function loadModel(onProgress) {
  if (pipelineInstance) return pipelineInstance;
  try {
    onProgress('📥 Loading AI model (first time only)...');
    const { pipeline, env } = await import('@xenova/transformers');
    env.allowLocalModels = false;
    env.useBrowserCache  = true;

    pipelineInstance = await pipeline(
      'zero-shot-classification',
      'Xenova/nli-deberta-v3-xsmall',
      {
        progress_callback: (p) => {
          if (p.status === 'downloading') {
            const pct = p.total ? Math.round((p.loaded / p.total) * 100) : 0;
            onProgress(`📥 Downloading model: ${pct}%`);
          }
        }
      }
    );
    onProgress('✅ AI model ready!');
    return pipelineInstance;
  } catch (e) {
    console.warn('Model load failed, using pattern engine:', e);
    return null;
  }
}

// ─── Fraud labels for zero-shot classification ────────────────────────
const FRAUD_LABELS = [
  'UPI payment fraud or money transfer scam',
  'phishing attack to steal password or OTP',
  'fake lottery or prize scam',
  'fake job offer requiring registration fee',
  'legitimate safe message',
];

const LABEL_MAP = {
  'UPI payment fraud or money transfer scam': 'UPI Fraud',
  'phishing attack to steal password or OTP': 'Phishing',
  'fake lottery or prize scam':               'Lottery Scam',
  'fake job offer requiring registration fee':'Job Scam',
  'legitimate safe message':                  'None',
};

// ─── Keyword fallback engine ──────────────────────────────────────────
const KW_PATTERNS = {
  'UPI Fraud':    { kw: ['upi','paytm','gpay','phonepe','bhim','send money','transfer','kyc','account blocked','neft','wallet','verify upi','rs 1','re 1'], w: 1.6 },
  'Phishing':     { kw: ['click','link','verify','login','password','otp','http','www','update','suspended','expire','bit.ly','.xyz','enter your','confirm your'], w: 1.7 },
  'Lottery Scam': { kw: ['won','winner','prize','lucky draw','lakh','crore','kbc','lottery','claim','congratulations','jackpot','selected','reward','cash prize'], w: 1.5 },
  'Job Scam':     { kw: ['work from home','earn','per month','no experience','registration fee','joining fee','typing job','data entry','part time','daily payment','online job'], w: 1.5 },
};

const BOOSTERS = [
  { r: /pay|fee|deposit|charge/i,              b: 18 },
  { r: /urgent|immediately|right now|hurry/i,  b: 22 },
  { r: /https?:\/\/|bit\.ly|\.xyz|\.click/i,   b: 26 },
  { r: /lakh|crore|\d{5,}/i,                   b: 15 },
  { r: /aadhaar|pan card|bank account/i,        b: 18 },
  { r: /free|guaranteed|100%/i,                b: 12 },
  { r: /[6-9]\d{9}/,                           b: 10 },
];

const SAFE_SIGNALS = [
  'your otp is','otp for','do not share','debited from','credited to',
  'your order','booking confirmed','delivery','recharge successful',
  'emi due','bill due','transaction alert',
];

function keywordAnalyze(text) {
  const low = text.toLowerCase();
  if (SAFE_SIGNALS.some(s => low.includes(s))) return { fraudType: 'None', score: 5 };

  const scores = {};
  for (const [type, { kw, w }] of Object.entries(KW_PATTERNS)) {
    const hits = kw.filter(k => low.includes(k));
    scores[type] = hits.length * w * 10;
  }
  const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  const fraudType = top[1] > 0 ? top[0] : 'None';

  let sc = top[1];
  for (const { r, b } of BOOSTERS) if (r.test(text)) sc += b;

  return { fraudType, score: Math.min(99, Math.max(3, Math.round(sc))) };
}

function getRisk(s) { return s <= 30 ? 'Safe' : s <= 70 ? 'Suspicious' : 'High Risk'; }

// ─── Dynamic response builder (message-specific) ─────────────────────
function buildResponse(text, fraudType, risk, score, lang) {
  const amt   = (text.match(/Rs\.?\s*[\d,]+|₹[\d,]+|\d+\s*(?:lakh|crore)/gi) || [])[0] || '';
  const phone = (text.match(/[6-9]\d{9}/g) || [])[0] || '';
  const link  = (text.match(/https?:\/\/\S+|www\.\S+|bit\.ly\/\S+/gi) || [])[0] || '';
  const upi   = (text.match(/[\w.-]+@(?:oksbi|ybl|paytm|apl|okaxis|okicici)/gi) || [])[0] || '';

  const responses = {
    en: {
      safe: {
        headline: `Good news! This message is safe. ScamShield found no fraud. Score: ${score} out of 100.`,
        steps: ['This message is safe to read.','Never share your OTP or bank PIN with anyone.','Call 1930 if you are ever unsure about a message.'],
        avoid: ['Do not share OTP even if the message looks real.','Never give your password to anyone over phone or SMS.'],
      },
      'UPI Fraud': {
        headline: `Warning! This is a UPI fraud message${amt ? ` involving ${amt}` : ''}. Score: ${score} out of 100. Do NOT send money!`,
        steps: [
          upi ? `Do NOT send money to "${upi}" — this is a fake UPI ID created by scammers.` : 'Do NOT send money to any UPI ID in this message.',
          phone ? `Block the number ${phone} immediately from your phone settings.` : 'Block the sender immediately.',
          'Call your bank helpline right now and report this message.',
          'Report to 1930 — the national cyber crime helpline.',
        ],
        avoid: [
          'Sending money to receive money back is ALWAYS a scam — no exceptions.',
          upi ? `"${upi}" is a fake UPI ID. Your real bank has a completely different address.` : 'Your bank will NEVER ask you to send money to verify your account.',
        ],
      },
      'Phishing': {
        headline: `Danger! This message is trying to steal your information${link ? ' using a fake link' : ''}. Score: ${score} out of 100. Do NOT click anything!`,
        steps: [
          link ? `Do NOT open: "${link.substring(0,50)}". This is a FAKE website built to steal your password.` : 'Do NOT click any link in this message.',
          'Do NOT enter your password, OTP, Aadhaar, or bank details anywhere.',
          'Open your bank app directly — never through an SMS link.',
          'Report at cybercrime.gov.in or call 1930 immediately.',
        ],
        avoid: [
          'Real banks NEVER send SMS links asking you to verify your account.',
          link ? `"${(link.match(/\/\/([^/]+)/) || [])[1] || 'this website'}" is FAKE — scammers designed it to look like your bank.` : 'Always type your bank website address yourself in the browser.',
        ],
      },
      'Lottery Scam': {
        headline: `Scam Alert! This is a fake lottery${amt ? ` claiming you won ${amt}` : ''}. Score: ${score} out of 100. You have NOT won anything!`,
        steps: [
          `You have NOT won any prize. This is 100% a scam. Delete this message immediately.`,
          amt ? `Do NOT pay any fee to claim ${amt}. Scammers take your fee and disappear.` : 'Do NOT pay any processing or registration fee to claim a prize.',
          phone ? `Do NOT call or WhatsApp ${phone} — these are scammers pretending to be a company.` : 'Do NOT contact the sender at all.',
          'Report to 1930, especially if you already shared any information.',
        ],
        avoid: [
          'You CANNOT win a lottery you never entered. This is physically impossible.',
          amt ? `Nobody gives away ${amt} for free. If it sounds too good, it is always a scam.` : 'Any prize that requires upfront payment is 100% fraud.',
        ],
      },
      'Job Scam': {
        headline: `Warning! This is a fake job scam${amt ? ` asking you to pay ${amt}` : ''}. Score: ${score} out of 100. Do NOT pay anything!`,
        steps: [
          amt ? `Do NOT pay ${amt}. Legitimate companies NEVER charge money to give you a job.` : 'Do NOT pay any registration, training, or joining fee.',
          phone ? `Do NOT WhatsApp or call ${phone} — block this number immediately.` : 'Block the sender immediately.',
          'Search the company name on Google with the word "scam" to see victims\' complaints.',
          'If you already paid, call 1930 immediately to file a complaint and try to recover money.',
        ],
        avoid: [
          'Work from home jobs promising huge salary with no experience are ALWAYS scams.',
          'Never share Aadhaar, PAN card, or bank account details for any online job on WhatsApp.',
        ],
      },
    },

    te: {
      safe: {
        headline: `మంచి వార్త! ఈ సందేశం సురక్షితం. స్కోర్: ${score} లో 100.`,
        steps: ['ఈ సందేశం సురక్షితంగా చదవచ్చు.','OTP లేదా బ్యాంక్ PIN ఎవరికీ చెప్పవద్దు.','సందేహమైతే 1930కు కాల్ చేయండి.'],
        avoid: ['OTP ఎవరికీ చెప్పవద్దు.','పాస్‌వర్డ్ ఫోన్ లో ఇవ్వవద్దు.'],
      },
      'UPI Fraud': {
        headline: `హెచ్చరిక! ఇది UPI మోసం${amt ? ` - ${amt}` : ''}. స్కోర్: ${score} లో 100. డబ్బు పంపవద్దు!`,
        steps: [
          upi ? `"${upi}"కు డబ్బు పంపవద్దు - నకిలీ UPI ID.` : 'తెలియని UPI IDకు డబ్బు పంపవద్దు.',
          phone ? `${phone} నంబర్ బ్లాక్ చేయండి.` : 'పంపినవారిని బ్లాక్ చేయండి.',
          'మీ బ్యాంక్ హెల్ప్‌లైన్‌కు వెంటనే కాల్ చేయండి.',
          '1930కు నివేదించండి.',
        ],
        avoid: ['డబ్బు పొందడానికి డబ్బు పంపడం ఎప్పుడూ మోసమే.','UPI PIN ఎవరికీ చెప్పవద్దు.'],
      },
      'Phishing': {
        headline: `ప్రమాదం! ఈ సందేశం మీ సమాచారం దొంగిలించే ప్రయత్నం${link ? ' నకిలీ లింక్ ద్వారా' : ''}. స్కోర్: ${score} లో 100!`,
        steps: [
          link ? `లింక్ తెరవద్దు: "${link.substring(0,40)}" - నకిలీ వెబ్‌సైట్.` : 'ఏ లింక్‌నూ క్లిక్ చేయవద్దు.',
          'OTP, పాస్‌వర్డ్, ఆధార్ ఎక్కడా నమోదు చేయవద్దు.',
          'బ్యాంక్ యాప్ నేరుగా తెరవండి.',
          'cybercrime.gov.in లో నివేదించండి లేదా 1930కు కాల్ చేయండి.',
        ],
        avoid: ['నిజమైన బ్యాంకులు SMS లింక్‌లు పంపవు.','SMS లింక్ నుండి OTP నమోదు చేయవద్దు.'],
      },
      'Lottery Scam': {
        headline: `జాగ్రత్త! నకిలీ లాటరీ మోసం${amt ? ` - ${amt} గెలిచారని చెప్తోంది` : ''}. మీరు ఏమీ గెలవలేదు!`,
        steps: [
          'ఏ బహుమతీ గెలవలేదు. వెంటనే తొలగించండి.',
          amt ? `${amt} కోసం రుసుము చెల్లించవద్దు.` : 'బహుమతి కోసం రుసుము చెల్లించవద్దు.',
          phone ? `${phone} బ్లాక్ చేయండి.` : 'పంపినవారిని బ్లాక్ చేయండి.',
          '1930కు నివేదించండి.',
        ],
        avoid: ['పాల్గొనని లాటరీలో గెలవడం అసాధ్యం.','బ్యాంక్ వివరాలు ఇవ్వవద్దు.'],
      },
      'Job Scam': {
        headline: `హెచ్చరిక! నకిలీ ఉద్యోగ మోసం${amt ? ` - ${amt} రుసుము` : ''}. డబ్బు చెల్లించవద్దు!`,
        steps: [
          amt ? `${amt} చెల్లించవద్దు.` : 'నమోదు రుసుము చెల్లించవద్దు.',
          phone ? `${phone}కు సంప్రదించవద్దు.` : 'పంపినవారిని బ్లాక్ చేయండి.',
          'Google లో కంపెనీ పేరు + scam వెతకండి.',
          'ఇప్పటికే డబ్బు పంపితే వెంటనే 1930కు కాల్ చేయండి.',
        ],
        avoid: ['ఉద్యోగానికి డబ్బు చెల్లించవద్దు.','WhatsApp లో ఆధార్ ఇవ్వవద్దు.'],
      },
    },

    hi: {
      safe: {
        headline: `अच्छी खबर! यह संदेश सुरक्षित है। स्कोर: ${score} में से 100।`,
        steps: ['यह संदेश सुरक्षित है।','OTP या PIN किसी को न बताएं।','शक हो तो 1930 पर कॉल करें।'],
        avoid: ['OTP किसी को न दें।','पासवर्ड फोन पर किसी को न बताएं।'],
      },
      'UPI Fraud': {
        headline: `चेतावनी! यह UPI धोखाधड़ी है${amt ? ` - ${amt}` : ''}। स्कोर: ${score} में से 100। पैसे न भेजें!`,
        steps: [
          upi ? `"${upi}" पर पैसे न भेजें - नकली UPI ID है।` : 'किसी UPI ID पर पैसे न भेजें।',
          phone ? `${phone} नंबर ब्लॉक करें।` : 'भेजने वाले को ब्लॉक करें।',
          'अपने बैंक हेल्पलाइन को अभी कॉल करें।',
          '1930 पर रिपोर्ट करें।',
        ],
        avoid: ['पैसे पाने के लिए पैसे भेजना हमेशा धोखाधड़ी है।','UPI PIN किसी को न बताएं।'],
      },
      'Phishing': {
        headline: `खतरा! यह आपकी जानकारी चुराने की कोशिश है${link ? ' नकली लिंक से' : ''}। स्कोर: ${score} में से 100!`,
        steps: [
          link ? `यह लिंक न खोलें: "${link.substring(0,40)}" - नकली वेबसाइट है।` : 'कोई भी लिंक क्लिक न करें।',
          'OTP, पासवर्ड, आधार कहीं दर्ज न करें।',
          'बैंक ऐप सीधे खोलें।',
          'cybercrime.gov.in पर रिपोर्ट करें या 1930 कॉल करें।',
        ],
        avoid: ['असली बैंक SMS लिंक से सत्यापन नहीं करते।','SMS लिंक से OTP न डालें।'],
      },
      'Lottery Scam': {
        headline: `सावधान! नकली लॉटरी धोखाधड़ी है${amt ? ` - ${amt} जीतने का दावा` : ''}। आपने कुछ नहीं जीता!`,
        steps: [
          'आपने कोई इनाम नहीं जीता। अभी हटाएं।',
          amt ? `${amt} के लिए कोई शुल्क न दें।` : 'इनाम के लिए कोई शुल्क न दें।',
          phone ? `${phone} को ब्लॉक करें।` : 'भेजने वाले को ब्लॉक करें।',
          '1930 पर रिपोर्ट करें।',
        ],
        avoid: ['जिस लॉटरी में हिस्सा नहीं लिया उसमें जीत असंभव है।','बैंक विवरण न दें।'],
      },
      'Job Scam': {
        headline: `चेतावनी! नकली नौकरी धोखाधड़ी है${amt ? ` - ${amt} शुल्क मांग रहा है` : ''}। कोई पैसा न दें!`,
        steps: [
          amt ? `${amt} न दें।` : 'कोई पंजीकरण शुल्क न दें।',
          phone ? `${phone} को ब्लॉक करें।` : 'भेजने वाले को ब्लॉक करें।',
          'Google पर कंपनी नाम + scam खोजें।',
          'पैसे दिए हों तो 1930 पर तुरंत कॉल करें।',
        ],
        avoid: ['नौकरी के लिए पैसे नहीं देते।','WhatsApp पर आधार न दें।'],
      },
    },
  };

  const L = responses[lang] || responses.en;
  const key = risk === 'Safe' ? 'safe' : (fraudType !== 'None' ? fraudType : 'safe');
  return L[key] || L.safe;
}

// ─── TTS ──────────────────────────────────────────────────────────────
function speakOut(text, lang, onEnd) {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang   = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN' }[lang] || 'en-IN';
  u.rate   = 0.87;
  u.pitch  = 1;
  u.volume = 1;
  const voices = window.speechSynthesis.getVoices();
  const v = voices.find(x => x.lang === u.lang)
          || voices.find(x => x.lang.startsWith(u.lang.split('-')[0]))
          || null;
  if (v) u.voice = v;
  if (onEnd) u.onend = onEnd;
  window.speechSynthesis.speak(u);
}

// ─── Constants ────────────────────────────────────────────────────────
const ST = { IDLE:'idle', LISTENING:'listening', PROCESSING:'processing', SPEAKING:'speaking', DONE:'done' };
const LANGS = [
  { code:'en', label:'🇬🇧 English', speech:'en-IN' },
  { code:'hi', label:'🇮🇳 हिंदी',  speech:'hi-IN' },
  { code:'te', label:'🇮🇳 తెలుగు', speech:'te-IN' },
];

// ─── Main Component ───────────────────────────────────────────────────
export default function VoicePage() {
  const nav = useNavigate();

  const [status,     setStatus]     = useState(ST.IDLE);
  const [lang,       setLang]       = useState('en');
  const [transcript, setTranscript] = useState('');
  const [result,     setResult]     = useState(null);
  const [stepMsg,    setStepMsg]    = useState('');
  const [error,      setError]      = useState('');
  const [modelMsg,   setModelMsg]   = useState('');
  const [history,    setHistory]    = useState([]);

  const liveRef = useRef('');
  const recRef  = useRef(null);

  useEffect(() => {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    // Preload model in background silently
    loadModel(() => {}).catch(() => {});
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const col = result
    ? result.scamScore <= 30 ? '#22c55e'
    : result.scamScore <= 70 ? '#f59e0b' : '#ef4444'
    : '#3b82f6';

  // ── Mic: continuous=true so it never auto-stops ───────────────────
  function startListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError('Please use Chrome browser for voice input.'); return; }

    setError(''); setTranscript(''); setResult(null);
    liveRef.current = '';
    setStatus(ST.LISTENING);

    const rec = new SR();
    rec.lang           = LANGS.find(l => l.code === lang)?.speech || 'en-IN';
    rec.continuous     = true;       // ← never auto-stops
    rec.interimResults = true;

    rec.onresult = e => {
      let final = '', interim = '';
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      liveRef.current = final;
      setTranscript((final + interim).trim());
    };

    rec.onerror = e => {
      if (e.error === 'no-speech') return; // ignore silence, keep listening
      setError(`Mic error: ${e.error}. Allow microphone access in Chrome.`);
      setStatus(ST.IDLE);
    };

    rec.onend = () => {
      // Chrome stops after ~60s — auto restart if still active
      if (recRef.current?._active) {
        try { rec.start(); } catch (_) {}
      }
    };

    recRef.current = rec;
    recRef.current._active = true;
    rec.start();
  }

  function stopListening() {
    if (recRef.current) {
      recRef.current._active = false;
      recRef.current.stop();
    }
    const text = (liveRef.current || transcript).trim();
    if (text.length > 2) runAnalysis(text);
    else {
      setStatus(ST.IDLE);
      setError('Nothing captured. Tap mic and speak the suspicious message clearly.');
    }
  }

  // ── Analysis using pretrained model + keyword fallback ────────────
  async function runAnalysis(text) {
    setStatus(ST.PROCESSING);
    setTranscript(text);
    setModelMsg('🧠 Analyzing with AI model...');

    let fraudType = 'None';
    let score     = 5;

    try {
      const model = await loadModel(setModelMsg);
      if (model) {
        setModelMsg('🤖 Running fraud classification...');
        const res = await model(text, FRAUD_LABELS, { multi_label: false });
        const topLabel = res.labels[0];
        const topScore = res.scores[0];
        fraudType = LABEL_MAP[topLabel] || 'None';

        // Convert model confidence to 0-100 scam score
        if (fraudType !== 'None') {
          score = Math.round(topScore * 95);
          // Boost with keyword signals
          const kw = keywordAnalyze(text);
          score = Math.min(99, Math.round((score + kw.score) / 2));
        } else {
          score = Math.round((1 - topScore) * 30); // low score for safe
          score = Math.max(3, score);
        }
      } else {
        // Model unavailable — use keyword engine
        setModelMsg('🔍 Using pattern analysis...');
        const kw = keywordAnalyze(text);
        fraudType = kw.fraudType;
        score     = kw.score;
      }
    } catch (e) {
      setModelMsg('🔍 Using pattern analysis...');
      const kw = keywordAnalyze(text);
      fraudType = kw.fraudType;
      score     = kw.score;
    }

    const risk     = getRisk(score);
    const response = buildResponse(text, fraudType, risk, score, lang);

    const analysis = {
      scamScore:          score,
      riskLevel:          risk,
      fraudType,
      suspiciousKeywords: [],
      explanation:        response.headline,
      whatToDoNow:        response.steps,
      preventiveTips:     response.avoid,
      reportTo:           '1930 or cybercrime.gov.in',
    };

    setResult(analysis);
    setModelMsg('');
    saveAnalysis({ message: text, ...analysis }).catch(() => {});
    setHistory(p => [{
      id: Date.now(), text: text.substring(0, 55),
      risk, score, fraudType, time: new Date().toLocaleTimeString(),
    }, ...p].slice(0, 8));

    doSpeak(response);
  }

  // ── TTS steps ─────────────────────────────────────────────────────
  function doSpeak(response) {
    setStatus(ST.SPEAKING);
    const helpline = {
      en: 'Remember, you can always call 1930, the national cyber crime helpline. It is free and available 24 hours. Stay safe.',
      hi: 'याद रखें, 1930 पर कॉल करें। यह मुफ्त और 24 घंटे उपलब्ध है। सुरक्षित रहें।',
      te: 'గుర్తుంచుకోండి, 1930కు కాల్ చేయండి. ఉచితం, 24 గంటలు అందుబాటులో ఉంటుంది.',
    }[lang];

    const steps = [
      { label: '📢 Summary...',       text: response.headline },
      { label: '✅ What to do...',    text: (lang==='en'?'Here is what you should do. ': lang==='hi'?'यहाँ क्या करें: ':'ఏం చేయాలంటే: ') + response.steps.join('. ') },
      { label: '🚫 What to avoid...', text: (lang==='en'?'Here is what you must avoid. ':lang==='hi'?'इनसे बचें: ':'వీటిని నివారించండి: ') + response.avoid.join('. ') },
      { label: '📞 Helpline...',       text: helpline },
    ];

    let i = 0;
    function next() {
      if (i >= steps.length) { setStatus(ST.DONE); setStepMsg(''); return; }
      setStepMsg(steps[i].label);
      speakOut(steps[i].text, lang, () => { i++; setTimeout(next, 350); });
    }
    next();
  }

  function stopSpeaking() { window.speechSynthesis.cancel(); setStatus(ST.DONE); setStepMsg(''); }

  function reset() {
    window.speechSynthesis.cancel();
    if (recRef.current) { recRef.current._active = false; try { recRef.current.stop(); } catch(_){} }
    setStatus(ST.IDLE); setTranscript(''); setResult(null);
    setError(''); setStepMsg(''); setModelMsg(''); liveRef.current = '';
  }

  const LABELS = {
    en: { idle:'Tap mic & speak the suspicious message', listening:'🔴 Listening — tap ⏹ to stop & analyze', processing:'Analyzing...', speaking:'Speaking result...', done:'✅ Done! Tap mic to check another.' },
    hi: { idle:'माइक दबाएं और संदिग्ध संदेश बोलें', listening:'🔴 सुन रहा हूं — ⏹ दबाएं', processing:'जांच हो रही है...', speaking:'बोल रहा है...', done:'✅ हो गया!' },
    te: { idle:'మైక్ నొక్కి సందేశం చెప్పండి', listening:'🔴 వింటున్నాను — ⏹ నొక్కండి', processing:'విశ్లేషిస్తోంది...', speaking:'మాట్లాడుతోంది...', done:'✅ పూర్తయింది!' },
  };
  const L = LABELS[lang];

  return (
    <main style={{ maxWidth:680, margin:'0 auto', padding:'28px 20px 100px' }}>

      {/* Header */}
      <div style={{ textAlign:'center', marginBottom:28 }}>
        <div style={{ fontSize:52, marginBottom:10 }}>🎙️🛡️</div>
        <h1 style={{
          fontFamily:'Syne,sans-serif', fontSize:'clamp(22px,5vw,34px)', fontWeight:800, marginBottom:8,
          background:'linear-gradient(135deg,#f1f5f9,#3b82f6)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
        }}>Voice Fraud Detector</h1>
        <p style={{ color:'#64748b', fontSize:14 }}>
          Speak any suspicious message • AI analyzes & replies in your language
        </p>
      </div>

      {/* Language */}
      <div style={{ display:'flex', gap:8, justifyContent:'center', marginBottom:24 }}>
        {LANGS.map(l => (
          <button key={l.code} onClick={() => { setLang(l.code); reset(); }} style={{
            padding:'8px 20px', borderRadius:10, cursor:'pointer',
            fontFamily:'Space Grotesk,sans-serif', fontSize:13, fontWeight:700,
            background: lang===l.code ? 'linear-gradient(135deg,#3b82f6,#06b6d4)' : '#0a0f1e',
            color: lang===l.code ? 'white' : '#64748b',
            border: lang===l.code ? '1px solid transparent' : '1px solid #1e3a5f',
            transition:'all 0.2s',
          }}>{l.label}</button>
        ))}
      </div>

      {/* Mic Card */}
      <div className="card" style={{ textAlign:'center', padding:'40px 24px', marginBottom:20 }}>

        {/* Ripple + Mic */}
        <div style={{ position:'relative', display:'inline-flex', alignItems:'center', justifyContent:'center', marginBottom:28 }}>
          {(status===ST.LISTENING||status===ST.SPEAKING) && [0,1,2].map(i=>(
            <div key={i} style={{
              position:'absolute', borderRadius:'50%',
              width:120+i*44, height:120+i*44,
              background: status===ST.LISTENING
                ? `rgba(239,68,68,${0.13-i*0.04})`
                : `rgba(59,130,246,${0.13-i*0.04})`,
              animation:`ripple ${1.1+i*0.35}s ease-out infinite ${i*0.35}s`,
            }}/>
          ))}
          <button
            onClick={
              status===ST.IDLE||status===ST.DONE ? startListening
              : status===ST.LISTENING ? stopListening
              : status===ST.SPEAKING  ? stopSpeaking
              : undefined
            }
            disabled={status===ST.PROCESSING}
            style={{
              width:112, height:112, borderRadius:'50%', border:'none',
              cursor: status===ST.PROCESSING?'not-allowed':'pointer',
              fontSize:46, position:'relative', zIndex:2, transition:'all 0.3s',
              background:
                status===ST.LISTENING   ? 'radial-gradient(circle,#ef4444,#b91c1c)'
                : status===ST.SPEAKING  ? 'radial-gradient(circle,#3b82f6,#1d4ed8)'
                : status===ST.PROCESSING? 'radial-gradient(circle,#f59e0b,#b45309)'
                : 'linear-gradient(135deg,#3b82f6,#06b6d4)',
              boxShadow:
                status===ST.LISTENING  ? '0 0 55px rgba(239,68,68,0.6)'
                : status===ST.SPEAKING ? '0 0 55px rgba(59,130,246,0.6)'
                : '0 0 30px rgba(59,130,246,0.4)',
            }}>
            {status===ST.LISTENING   ? '⏹️'
             : status===ST.PROCESSING ? '⏳'
             : status===ST.SPEAKING   ? '🔊'
             : '🎙️'}
          </button>
        </div>

        {/* Status */}
        <div style={{ fontSize:15, fontWeight:700, color:'#94a3b8', marginBottom:6 }}>
          {L[status] || L.idle}
        </div>

        {/* Instruction hint */}
        {status===ST.IDLE && (
          <div style={{ color:'#475569', fontSize:12, marginTop:4 }}>
            {lang==='en'?'Tap 🎙️ → Speak → Tap ⏹️ to stop → Hear the result'
             :lang==='hi'?'🎙️ दबाएं → बोलें → ⏹️ दबाएं → परिणाम सुनें'
             :'🎙️ నొక్కండి → మాట్లాడండి → ⏹️ నొక్కండి → ఫలితం వినండి'}
          </div>
        )}

        {/* Sound bars while listening */}
        {status===ST.LISTENING && (
          <div style={{ display:'flex', gap:4, justifyContent:'center', alignItems:'flex-end', height:32, marginTop:8 }}>
            {[0,1,2,3,4,5,6].map(i=>(
              <div key={i} style={{
                width:4, borderRadius:4, background:'#ef4444',
                animation:`bar 0.7s ease-in-out infinite ${i*0.1}s`,
                minHeight:4,
              }}/>
            ))}
          </div>
        )}

        {/* Processing */}
        {status===ST.PROCESSING && (
          <div style={{ marginTop:8 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              <div style={{ width:18,height:18,border:'3px solid #f59e0b',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.7s linear infinite' }}/>
              <span style={{ color:'#f59e0b', fontSize:13 }}>{modelMsg || 'Analyzing...'}</span>
            </div>
          </div>
        )}

        {/* Speaking step label */}
        {status===ST.SPEAKING && stepMsg && (
          <div style={{ marginTop:8, color:'#93c5fd', fontSize:13, display:'flex', alignItems:'center', gap:6, justifyContent:'center' }}>
            <div style={{ width:8,height:8,borderRadius:'50%',background:'#3b82f6',animation:'pulse 0.9s infinite' }}/>
            {stepMsg}
          </div>
        )}

        {/* Live transcript */}
        {transcript && (
          <div style={{
            marginTop:14, padding:'10px 14px', borderRadius:10,
            background:'#0a0f1e', border:'1px solid #1e3a5f',
            color:'#94a3b8', fontSize:13, lineHeight:1.6,
            textAlign:'left', fontStyle:'italic', maxHeight:80, overflowY:'auto',
          }}>
            💬 "{transcript}"
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ marginTop:12, padding:'10px 14px', borderRadius:10, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', color:'#fca5a5', fontSize:13 }}>
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Result */}
      {result && (status===ST.SPEAKING||status===ST.DONE) && (
        <div className="card fade-up" style={{ marginBottom:20, borderColor:col+'44' }}>

          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20, flexWrap:'wrap' }}>
            <div style={{
              width:80, height:80, borderRadius:'50%', flexShrink:0,
              border:`6px solid ${col}`,
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
              boxShadow:`0 0 24px ${col}44`,
            }}>
              <div style={{ fontSize:22, fontWeight:800, color:col, lineHeight:1 }}>{result.scamScore}</div>
              <div style={{ fontSize:10, color:'#64748b' }}>/100</div>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:21, fontWeight:800, color:col }}>
                {result.riskLevel==='Safe'?'✅':result.riskLevel==='Suspicious'?'⚠️':'🚨'} {result.riskLevel}
              </div>
              <div style={{ color:'#64748b', fontSize:13, marginTop:2 }}>
                {result.fraudType==='None' ? 'Safe Message' : result.fraudType}
              </div>
            </div>
            {status===ST.DONE && (
              <button onClick={() => {
                const resp = buildResponse(transcript, result.fraudType, result.riskLevel, result.scamScore, lang);
                doSpeak(resp);
              }} style={{ padding:'8px 14px', borderRadius:8, cursor:'pointer', background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.3)', color:'#93c5fd', fontSize:13, fontWeight:600 }}>
                🔊 Replay
              </button>
            )}
          </div>

          <div style={{ padding:'14px 16px', borderRadius:10, marginBottom:16, background:`${col}0f`, border:`1px solid ${col}33`, fontSize:14, lineHeight:1.8, color:'#f1f5f9', fontWeight:500 }}>
            {result.explanation}
          </div>

          <div style={{ marginBottom:14 }}>
            <div style={{ color:'#64748b', fontSize:11, fontWeight:700, letterSpacing:1, textTransform:'uppercase', marginBottom:10 }}>⚡ What To Do Now</div>
            {result.whatToDoNow.map((s,i)=>(
              <div key={i} style={{ display:'flex', gap:12, marginBottom:10, alignItems:'flex-start' }}>
                <span style={{ width:26,height:26,borderRadius:'50%',flexShrink:0,background:'linear-gradient(135deg,#3b82f6,#06b6d4)',color:'white',fontSize:12,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center' }}>{i+1}</span>
                <span style={{ color:'#e2e8f0', fontSize:14, lineHeight:1.65, paddingTop:3 }}>{s}</span>
              </div>
            ))}
          </div>

          <div style={{ marginBottom:16 }}>
            <div style={{ color:'#64748b', fontSize:11, fontWeight:700, letterSpacing:1, textTransform:'uppercase', marginBottom:10 }}>🚫 What To Avoid</div>
            {result.preventiveTips.map((t,i)=>(
              <div key={i} style={{ display:'flex', gap:10, marginBottom:8, color:'#94a3b8', fontSize:14, lineHeight:1.6 }}>
                <span>❌</span><span>{t}</span>
              </div>
            ))}
          </div>

          <div style={{ padding:'12px 16px', borderRadius:10, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', gap:12 }}>
            <span style={{ fontSize:24 }}>📞</span>
            <div style={{ flex:1 }}>
              <div style={{ color:'#fca5a5', fontWeight:700, fontSize:14 }}>Cyber Crime Helpline</div>
              <div style={{ color:'#64748b', fontSize:12 }}>Call 1930 • Free • 24/7</div>
            </div>
            <a href="tel:1930" style={{ padding:'8px 18px', borderRadius:8, background:'#ef4444', color:'white', fontWeight:700, fontSize:15, textDecoration:'none' }}>📞 1930</a>
          </div>
        </div>
      )}

      {/* Buttons */}
      {(status===ST.DONE||status===ST.SPEAKING) && (
        <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:24 }}>
          <button onClick={reset} className="btn btn-primary" style={{ flex:1, justifyContent:'center' }}>🔄 Check Another</button>
          <button onClick={()=>nav('/analyze',{state:{result,message:transcript}})} className="btn btn-ghost" style={{ flex:1, justifyContent:'center' }}>📊 Full Report</button>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="card">
          <div style={{ color:'#64748b', fontSize:11, fontWeight:700, letterSpacing:1, textTransform:'uppercase', marginBottom:12 }}>🕒 Recent Checks</div>
          {history.map((h,idx)=>{
            const c = h.score<=30?'#22c55e':h.score<=70?'#f59e0b':'#ef4444';
            return (
              <div key={h.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:idx<history.length-1?'1px solid #0f1f36':'none' }}>
                <div style={{ width:36,height:36,borderRadius:'50%',border:`3px solid ${c}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800,color:c,flexShrink:0 }}>{h.score}</div>
                <div style={{ flex:1, overflow:'hidden' }}>
                  <div style={{ color:'#e2e8f0', fontSize:13, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>"{h.text}..."</div>
                  <div style={{ color:'#475569', fontSize:11 }}>{h.fraudType==='None'?'Safe':h.fraudType} • {h.time}</div>
                </div>
                <span style={{ fontSize:11, color:c, fontWeight:700, flexShrink:0 }}>{h.risk}</span>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @keyframes spin   { to{transform:rotate(360deg)} }
        @keyframes ripple { 0%{transform:scale(0.8);opacity:1} 100%{transform:scale(1.9);opacity:0} }
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes bar    { 0%,100%{height:6px} 50%{height:28px} }
      `}</style>
    </main>
  );
}