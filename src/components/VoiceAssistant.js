import React, { useState, useEffect, useRef } from 'react';

// ─── IMPORTANT NOTE ON AI ────────────────────────────────────────────────────
// Free HF models (Zephyr, Mistral etc.) cannot reliably respond in Telugu.
// They answer in English even when asked in Telugu.
// Solution: Use our own rich local responses in Telugu/Hindi — they are
// faster, always work, and give BETTER scam-specific answers than generic AI.
// ─────────────────────────────────────────────────────────────────────────────

const LANG_CONFIG = {
  English: { code: 'en-US', bcp: 'en' },
  Telugu:  { code: 'te-IN', bcp: 'te' },
  Hindi:   { code: 'hi-IN', bcp: 'hi' },
};

// ─── OPENING SPEECH ───────────────────────────────────────────────────────────
function getOpeningSpeech(lang, result) {
  const { scamScore, riskLevel, fraudType, suspiciousKeywords } = result;
  const kw = suspiciousKeywords?.slice(0, 2).join(', ') || '';

  if (lang === 'Telugu') {
    if (riskLevel === 'Safe')
      return `మీ సందేశం సురక్షితంగా కనిపిస్తోంది. స్కామ్ స్కోర్ వంద లో ${scamScore} మాత్రమే. మీరు నిరభ్యంతరంగా ఉండవచ్చు.`;
    if (riskLevel === 'Suspicious')
      return `జాగ్రత్త! ఈ సందేశం అనుమానాస్పదంగా ఉంది. స్కామ్ స్కోర్ ${scamScore}. ఇది ${fraudType} కావచ్చు. ${kw ? `${kw} వంటి పదాలు అనుమానాస్పదంగా ఉన్నాయి.` : ''} వెంటనే జాగ్రత్త వహించండి.`;
    return `హెచ్చరిక! ఇది చాలా ప్రమాదకరమైన సందేశం. స్కామ్ స్కోర్ వంద లో ${scamScore}. ఇది ${fraudType}. ${kw ? `${kw} అనే పదాలు మోసానికి సూచన.` : ''} ఈ సందేశంపై ఎటువంటి చర్య తీసుకోవద్దు!`;
  }

  if (lang === 'Hindi') {
    if (riskLevel === 'Safe')
      return `आपका संदेश सुरक्षित लगता है। स्कैम स्कोर सिर्फ ${scamScore} में से सौ है। आप निश्चिंत रह सकते हैं।`;
    if (riskLevel === 'Suspicious')
      return `सावधान! यह संदेश संदिग्ध है। स्कैम स्कोर ${scamScore} है। यह ${fraudType} हो सकता है। सतर्क रहें।`;
    return `खतरा! यह बहुत खतरनाक संदेश है। स्कैम स्कोर ${scamScore} में से सौ है। यह ${fraudType} है। इस पर कोई कार्रवाई न करें!`;
  }

  // English
  if (riskLevel === 'Safe')
    return `Good news! This message appears safe with a scam score of only ${scamScore} out of 100. No suspicious patterns detected.`;
  if (riskLevel === 'Suspicious')
    return `Warning! This message is suspicious with a scam score of ${scamScore} out of 100. It shows signs of ${fraudType}. ${kw ? `Watch out for: ${kw}.` : ''} Be careful before taking any action.`;
  return `High Alert! This is a dangerous message. Scam score is ${scamScore} out of 100. This is likely ${fraudType}. ${kw ? `Red flags: ${kw}.` : ''} Do not respond, click any links, or send any money!`;
}

// ─── RICH LOCAL RESPONSES (better than generic AI for scam context) ───────────
function getSmartResponse(lang, result, userText) {
  const q = userText.toLowerCase();
  const { scamScore, riskLevel, fraudType, suspiciousKeywords, whatToDoNow, preventiveTips } = result;
  const kw = suspiciousKeywords?.slice(0, 3).join(', ') || '';

  // ── Telugu responses ──
  if (lang === 'Telugu') {
    // Score questions
    if (q.includes('score') || q.includes('స్కోర్') || q.includes('ఎంత') || q.includes('number') || q.includes('marks')) {
      if (scamScore > 70) return `స్కామ్ స్కోర్ వంద లో ${scamScore} — ఇది చాలా అధికం! ఇది ${fraudType} అని స్పష్టంగా తెలుస్తోంది. ${kw ? `"${kw}" వంటి పదాలు మోసానికి సంకేతాలు.` : ''} వెంటనే జాగ్రత్త పడండి.`;
      if (scamScore > 30) return `స్కామ్ స్కోర్ వంద లో ${scamScore} — అనుమానాస్పదంగా ఉంది. ${kw ? `"${kw}" వంటి పదాలు మీమీద అనుమానం కలిగిస్తున్నాయి.` : ''} జాగ్రత్తగా వ్యవహరించండి.`;
      return `స్కామ్ స్కోర్ వంద లో ${scamScore} — సురక్షితంగా కనిపిస్తోంది. కానీ ఎప్పుడూ మీ OTP లేదా బ్యాంక్ వివరాలు ఎవరితోనూ పంచుకోవద్దు.`;
    }

    // Fraud type questions
    if (q.includes('రకం') || q.includes('type') || q.includes('ఏమిటి') || q.includes('fraud') || q.includes('మోసం ఏమిటి')) {
      const typeInfo = {
        'Phishing': 'ఫిషింగ్ మోసం అంటే మీ OTP, పాస్‌వర్డ్ లేదా బ్యాంక్ వివరాలు దొంగిలించే ప్రయత్నం. నిజమైన బ్యాంకులు ఎన్నడూ SMS ద్వారా OTP అడగవు.',
        'UPI Fraud': 'UPI మోసం అంటే మీ డబ్బు దొంగిలించే ప్రయత్నం. "డబ్బు పొందడానికి పంపండి" అని చెప్పడం ఎల్లప్పుడూ మోసమే.',
        'Lottery Scam': 'లాటరీ మోసం అంటే మీరు బహుమతి గెలిచారని చెప్పి ఫీజు అడగడం. మీరు పాల్గొనని లాటరీలో మీరు గెలవలేరు.',
        'Job Scam': 'నౌకరీ మోసం అంటే రిజిస్ట్రేషన్ ఫీజు అడిగే నకిలీ ఉద్యోగాలు. నిజమైన కంపెనీలు నౌకరీ ఇవ్వడానికి ఫీజు వసూలు చేయవు.',
      };
      return `ఈ సందేశం ${fraudType} రకానికి చెందినది. ${typeInfo[fraudType] || 'చాలా జాగ్రత్తగా ఉండండి.'}`;
    }

    // What to do questions
    if (q.includes('చేయాలి') || q.includes('చేయ') || q.includes('do') || q.includes('action') || q.includes('ఏం') || q.includes('తర్వాత')) {
      const steps = whatToDoNow?.slice(0, 3) || [];
      if (steps.length > 0) {
        return `మీరు ఇప్పుడు చేయవలసినది:\n1. ${steps[0]}\n2. ${steps[1] || '1930కు కాల్ చేయండి'}\n3. ${steps[2] || 'cybercrime.gov.in లో నివేదించండి'}`;
      }
      return `వెంటనే పంపినవారిని బ్లాక్ చేయండి. ఏ లింక్‌లపై క్లిక్ చేయవద్దు. మీ OTP ఎవరికీ చెప్పవద్దు. 1930కు కాల్ చేసి నివేదించండి.`;
    }

    // OTP specific
    if (q.includes('otp') || q.includes('ఓటీపీ') || q.includes('పంపవ') || q.includes('ఇవ్వాలా')) {
      return `వద్దు! మీ OTP ఎవరికీ ఇవ్వకూడదు — బ్యాంక్ ఉద్యోగులకు కూడా కాదు. OTP మీకు మాత్రమే చెందినది. OTP పంపితే మీ అకౌంట్ నుండి వెంటనే డబ్బు పోతుంది.`;
    }

    // Keywords questions
    if (q.includes('పదాలు') || q.includes('keyword') || q.includes('word') || q.includes('అనుమానం')) {
      return kw
        ? `ఈ సందేశంలో అనుమానాస్పద పదాలు: "${kw}". ఈ పదాలు మోసగాళ్ళు వాడే సాధారణ పదాలు — ఇవి చాలా ప్రమాదకరమైన సంకేతాలు.`
        : `ఈ సందేశంలో నిర్దిష్ట అనుమానాస్పద పదాలు కనుగొనబడలేదు. కానీ మొత్తం సందేశం యొక్క నమూనా అనుమానాస్పదంగా ఉంది.`;
    }

    // Report questions
    if (q.includes('నివేదించ') || q.includes('report') || q.includes('పోలీస్') || q.includes('1930') || q.includes('complaint')) {
      return `సైబర్ క్రైమ్ నివేదించడానికి:\n• 1930కు కాల్ చేయండి (24/7 అందుబాటు)\n• cybercrime.gov.in వెబ్‌సైట్ సందర్శించండి\n• మీ స్థానిక పోలీస్ స్టేషన్‌కు వెళ్ళండి\nత్వరగా నివేదిస్తే మీ డబ్బు తిరిగి రావడం సాధ్యం!`;
    }

    // Safe message questions
    if (riskLevel === 'Safe' && (q.includes('safe') || q.includes('సురక్షిత') || q.includes('బాగుందా') || q.includes('నమ్మవచ్చా'))) {
      return `ఈ సందేశం సురక్షితంగా కనిపిస్తోంది. కానీ గుర్తుంచుకోండి: ఎప్పుడూ మీ OTP, PIN లేదా బ్యాంక్ వివరాలు ఎవరితోనూ పంచుకోవద్దు — బ్యాంక్ ఉద్యోగులకు కూడా కాదు.`;
    }

    // Tips
    if (q.includes('చిట్కా') || q.includes('tip') || q.includes('prevent') || q.includes('భవిష్యత్') || q.includes('safe')) {
      return `సురక్షితంగా ఉండటానికి చిట్కాలు:\n• మీ OTP ఎవరితోనూ పంచుకోవద్దు\n• అజ్ఞాత లింక్‌లు తెరవకండి\n• డబ్బు పొందడానికి పంపమని ఎవరైనా అడిగితే అది మోసమే\n• సందేహం వస్తే 1930కు కాల్ చేయండి`;
    }

    // Default Telugu
    return `నేను మీకు సహాయం చేయగలను! మీరు ఇవి అడగవచ్చు:\n• "స్కోర్ ఎంత?" — రిస్క్ స్కోర్ గురించి\n• "ఏమి చేయాలి?" — తీసుకోవలసిన చర్యలు\n• "ఎలా నివేదించాలి?" — సైబర్ క్రైమ్ నివేదించడం\n• "ఏ రకం మోసం?" — మోసం రకం గురించి`;
  }

  // ── Hindi responses ──
  if (lang === 'Hindi') {
    if (q.includes('score') || q.includes('स्कोर') || q.includes('कितना') || q.includes('number')) {
      if (scamScore > 70) return `स्कैम स्कोर ${scamScore}/100 है — यह बहुत ज्यादा है! यह ${fraudType} है। ${kw ? `"${kw}" जैसे शब्द धोखाधड़ी के संकेत हैं।` : ''} तुरंत सावधान रहें।`;
      if (scamScore > 30) return `स्कैम स्कोर ${scamScore}/100 है — संदिग्ध है। ${kw ? `"${kw}" जैसे शब्द संदिग्ध हैं।` : ''} सावधानी से काम करें।`;
      return `स्कैम स्कोर ${scamScore}/100 है — सुरक्षित लगता है। लेकिन कभी भी OTP या बैंक विवरण किसी से साझा न करें।`;
    }
    if (q.includes('प्रकार') || q.includes('type') || q.includes('fraud') || q.includes('क्या है') || q.includes('किस')) {
      const typeInfo = {
        'Phishing': 'फ़िशिंग में आपका OTP, पासवर्ड या बैंक विवरण चुराने की कोशिश होती है। असली बैंक SMS पर OTP कभी नहीं मांगते।',
        'UPI Fraud': 'UPI धोखाधड़ी में पैसे भेजकर पैसे पाने का झांसा दिया जाता है। यह हमेशा धोखाधड़ी है।',
        'Lottery Scam': 'लॉटरी स्कैम में इनाम का झांसा देकर फीस मांगी जाती है। जिस लॉटरी में भाग नहीं लिया उसमें जीत नहीं सकते।',
        'Job Scam': 'जॉब स्कैम में फर्जी नौकरी के लिए रजिस्ट्रेशन फीस मांगी जाती है। असली कंपनियां कभी फीस नहीं लेतीं।',
      };
      return `यह संदेश ${fraudType} है। ${typeInfo[fraudType] || 'बहुत सावधान रहें।'}`;
    }
    if (q.includes('करें') || q.includes('do') || q.includes('action') || q.includes('क्या') || q.includes('बताओ')) {
      const steps = whatToDoNow?.slice(0, 3) || [];
      return steps.length > 0
        ? `अभी यह करें:\n1. ${steps[0]}\n2. ${steps[1] || '1930 पर कॉल करें'}\n3. ${steps[2] || 'cybercrime.gov.in पर रिपोर्ट करें'}`
        : `तुरंत भेजने वाले को ब्लॉक करें। कोई लिंक न खोलें। OTP किसी को न दें। 1930 पर कॉल करके रिपोर्ट करें।`;
    }
    if (q.includes('otp') || q.includes('ओटीपी') || q.includes('भेजें') || q.includes('दें')) {
      return `नहीं! OTP किसी को न दें — बैंक कर्मचारियों को भी नहीं। OTP सिर्फ आपके लिए है। OTP देने से आपका खाता तुरंत खाली हो सकता है।`;
    }
    if (q.includes('रिपोर्ट') || q.includes('report') || q.includes('पुलिस') || q.includes('1930') || q.includes('शिकायत')) {
      return `साइबर क्राइम रिपोर्ट करें:\n• 1930 पर कॉल करें (24/7)\n• cybercrime.gov.in पर जाएं\n• नजदीकी पुलिस स्टेशन जाएं\nजल्दी रिपोर्ट करने से पैसे वापस मिल सकते हैं!`;
    }
    if (q.includes('शब्द') || q.includes('keyword') || q.includes('word') || q.includes('संदिग्ध')) {
      return kw
        ? `इस संदेश में संदिग्ध शब्द: "${kw}"। ये शब्द धोखेबाज आमतौर पर इस्तेमाल करते हैं।`
        : `कोई विशेष संदिग्ध शब्द नहीं मिले, लेकिन पूरे संदेश का पैटर्न संदिग्ध है।`;
    }
    if (q.includes('सुझाव') || q.includes('tip') || q.includes('safe') || q.includes('बचाव')) {
      return `सुरक्षित रहने के सुझाव:\n• OTP कभी किसी से साझा न करें\n• अनजान लिंक न खोलें\n• पैसे पाने के लिए भेजना हमेशा धोखाधड़ी है\n• संदेह हो तो 1930 पर कॉल करें`;
    }
    return `मैं आपकी मदद कर सकता हूं! आप पूछ सकते हैं:\n• "स्कोर क्या है?" — जोखिम स्कोर\n• "क्या करें?" — जरूरी कदम\n• "कैसे रिपोर्ट करें?" — साइबर क्राइम रिपोर्ट\n• "किस प्रकार का है?" — धोखाधड़ी का प्रकार`;
  }

  // ── English responses ──
  if (q.includes('score') || q.includes('number') || q.includes('risk level') || q.includes('how bad')) {
    if (scamScore > 70) return `The scam score is ${scamScore}/100 — very dangerous! This is clearly ${fraudType}. ${kw ? `Keywords like "${kw}" are major red flags.` : ''} Take action immediately.`;
    if (scamScore > 30) return `The scam score is ${scamScore}/100 — suspicious. ${kw ? `Words like "${kw}" raised the score.` : ''} Proceed with extreme caution.`;
    return `The scam score is ${scamScore}/100 — looks safe. But always be careful — never share your OTP or bank details with anyone.`;
  }
  if (q.includes('type') || q.includes('fraud') || q.includes('what kind') || q.includes('what is')) {
    const typeInfo = {
      'Phishing': 'Phishing tries to steal your OTP, password, or bank details. Real banks NEVER ask for your OTP via SMS.',
      'UPI Fraud': 'UPI fraud tricks you into sending money with a promise of receiving more. This is always a scam.',
      'Lottery Scam': 'Lottery scam claims you won a prize then asks for a processing fee. You cannot win a lottery you never entered.',
      'Job Scam': 'Job scam offers fake jobs and asks for a registration fee. Legitimate companies NEVER charge you to work for them.',
    };
    return `This message is ${fraudType}. ${typeInfo[fraudType] || 'Be very careful before taking any action.'}`;
  }
  if (q.includes('do') || q.includes('action') || q.includes('step') || q.includes('help') || q.includes('now')) {
    const steps = whatToDoNow?.slice(0, 3) || [];
    return steps.length > 0
      ? `Here is what to do:\n1. ${steps[0]}\n2. ${steps[1] || 'Call 1930 immediately'}\n3. ${steps[2] || 'Report at cybercrime.gov.in'}`
      : `Block the sender immediately. Do not click any links. Never share your OTP. Call 1930 to report.`;
  }
  if (q.includes('otp') || q.includes('share') || q.includes('send money') || q.includes('should i')) {
    return `No! Never share your OTP with anyone — not even bank employees. Your OTP is only for you. Sharing it gives scammers instant access to your account.`;
  }
  if (q.includes('report') || q.includes('police') || q.includes('1930') || q.includes('complaint') || q.includes('cybercrime')) {
    return `To report this fraud:\n• Call 1930 (24/7 cyber helpline)\n• Visit cybercrime.gov.in\n• Go to your nearest police station\nReporting quickly increases chances of recovering your money!`;
  }
  if (q.includes('keyword') || q.includes('word') || q.includes('suspicious word')) {
    return kw
      ? `Suspicious keywords found: "${kw}". These are commonly used by scammers to manipulate victims.`
      : `No specific suspicious keywords detected, but the overall pattern of the message is suspicious.`;
  }
  if (q.includes('tip') || q.includes('prevent') || q.includes('safe') || q.includes('protect')) {
    return `Safety tips:\n• Never share OTP with anyone\n• Never open unknown links\n• "Send money to receive money" is always a scam\n• When in doubt, call 1930`;
  }
  if (q.includes('telugu') || q.includes('hindi') || q.includes('language')) {
    return `You can switch language using the EN / TE / HI buttons at the top of the page! I will then respond in that language.`;
  }
  return `I can help you understand this analysis! Ask me:\n• "What's the score?" — risk score details\n• "What should I do?" — action steps\n• "How to report?" — report to cybercrime\n• "What type of fraud?" — fraud type details`;
}

// ─── TTS with fallback to English voice for Telugu/Hindi ─────────────────────
function speak(text, langCode, onEnd) {
  window.speechSynthesis.cancel();

  const trySpeak = () => {
    const voices = window.speechSynthesis.getVoices();

    const utter  = new SpeechSynthesisUtterance(text);
    utter.rate   = 0.88;
    utter.pitch  = 1.0;
    utter.volume = 1;

    // Try to find best voice
    const exact   = voices.find(v => v.lang === langCode);
    const partial = voices.find(v => v.lang.startsWith(langCode.split('-')[0]));
    // Fallback: if no Telugu/Hindi voice found, use English but still speak the text
    const english = voices.find(v => v.lang === 'en-IN') // Indian English sounds better for mixed
                 || voices.find(v => v.lang === 'en-US')
                 || voices.find(v => v.lang.startsWith('en'));

    utter.voice = exact || partial || english || voices[0] || null;
    utter.lang  = utter.voice?.lang || langCode;

    const timer = setInterval(() => {
      if (!window.speechSynthesis.speaking) clearInterval(timer);
      else { window.speechSynthesis.pause(); window.speechSynthesis.resume(); }
    }, 8000);

    utter.onend  = () => { clearInterval(timer); onEnd?.(); };
    utter.onerror= () => { clearInterval(timer); onEnd?.(); };
    window.speechSynthesis.speak(utter);
  };

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) { trySpeak(); return; }
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.onvoiceschanged = null;
    trySpeak();
  };
  setTimeout(() => { if (window.speechSynthesis.getVoices().length > 0) trySpeak(); }, 500);
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function VoiceAssistant({ result, message, lang = 'English' }) {
  const [isOpen,      setIsOpen]      = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking,  setIsSpeaking]  = useState(false);
  const [isThinking,  setIsThinking]  = useState(false);
  const [transcript,  setTranscript]  = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [error,       setError]       = useState('');
  const [hasGreeted,  setHasGreeted]  = useState(false);
  const [inputText,   setInputText]   = useState('');

  const recognitionRef = useRef(null);
  const chatEndRef     = useRef(null);
  const langConfig     = LANG_CONFIG[lang] || LANG_CONFIG.English;

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatHistory]);

  // Greet on open
  useEffect(() => {
    if (isOpen && !hasGreeted && result) {
      setHasGreeted(true);
      const txt = getOpeningSpeech(lang, result);
      addMsg('assistant', txt);
      setIsSpeaking(true);
      speak(txt, langConfig.code, () => setIsSpeaking(false));
    }
  }, [isOpen]);

  // Re-greet on language change
  useEffect(() => {
    if (isOpen && result) {
      window.speechSynthesis.cancel();
      setChatHistory([]); setHasGreeted(false); setError('');
      setTimeout(() => {
        const txt = getOpeningSpeech(lang, result);
        addMsg('assistant', txt);
        setIsSpeaking(true);
        speak(txt, LANG_CONFIG[lang]?.code || 'en-US', () => setIsSpeaking(false));
        setHasGreeted(true);
      }, 300);
    }
  }, [lang]);

  function addMsg(role, content) {
    setChatHistory(prev => [...prev, { role, content, time: new Date().toLocaleTimeString() }]);
  }

  // ── Mic ──
  function startListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError('Voice not supported. Please type.'); return; }
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = langConfig.code;
    rec.interimResults = true;
    let final = '';
    rec.onstart  = () => { setIsListening(true); setTranscript(''); setError(''); };
    rec.onresult = e => { final = Array.from(e.results).map(r => r[0].transcript).join(''); setTranscript(final); };
    rec.onend    = () => { setIsListening(false); setTranscript(''); if (final.trim()) handleMsg(final.trim()); };
    rec.onerror  = e => { setIsListening(false); if (e.error !== 'no-speech') setError(`Mic: ${e.error}`); };
    window.speechSynthesis.cancel();
    rec.start();
  }
  function stopListening() { recognitionRef.current?.stop(); setIsListening(false); }

  // ── Handle message — instant smart local responses ──
  async function handleMsg(userText) {
    if (!userText.trim()) return;
    addMsg('user', userText);
    setIsThinking(true);
    setError('');

    // Small delay so the thinking animation shows
    await new Promise(r => setTimeout(r, 600));

    const reply = getSmartResponse(lang, result, userText);
    addMsg('assistant', reply);
    setIsThinking(false);
    setIsSpeaking(true);
    speak(reply, langConfig.code, () => setIsSpeaking(false));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (inputText.trim()) { handleMsg(inputText.trim()); setInputText(''); }
  }

  const riskColor  = result?.scamScore > 70 ? '#ef4444' : result?.scamScore > 30 ? '#f59e0b' : '#22c55e';
  const statusText = isSpeaking ? '🔊 మాట్లాడుతోంది...' : isThinking ? '🧠 ఆలోచిస్తోంది...' : isListening ? '🎙️ వింటోంది...' : '● Ready';
  const statusClr  = isSpeaking ? '#06b6d4' : isThinking ? '#f59e0b' : isListening ? '#ef4444' : '#22c55e';

  // Quick questions per language
  const quickQs = lang === 'Telugu'
    ? ['స్కోర్ ఎంత?', 'ఏమి చేయాలి?', 'OTP ఇవ్వాలా?', 'ఎలా నివేదించాలి?']
    : lang === 'Hindi'
    ? ['स्कोर कितना?', 'क्या करें?', 'OTP दें?', 'कैसे रिपोर्ट करें?']
    : ["What's the score?", 'What should I do?', 'Should I share OTP?', 'How to report?'];

  return (
    <>
      {/* Floating button */}
      <button onClick={() => setIsOpen(o => !o)} style={{
        position: 'fixed', bottom: 80, right: 24, zIndex: 1000,
        width: 60, height: 60, borderRadius: '50%', border: 'none', cursor: 'pointer', fontSize: 26,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: isOpen ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#3b82f6,#06b6d4)',
        boxShadow: `0 4px 24px ${isOpen ? '#ef444488' : '#3b82f688'}`,
        transition: 'all 0.3s ease',
        animation: !isOpen && isSpeaking ? 'pulse 1.5s infinite' : 'none',
      }}>
        {isOpen ? '✕' : '🤖'}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div style={{
          position: 'fixed', bottom: 150, right: 24, zIndex: 999,
          width: 370, maxHeight: 540, background: '#0d1424',
          border: `1px solid ${riskColor}44`, borderRadius: 20,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          boxShadow: '0 8px 48px #00000088', animation: 'slideUp 0.3s ease',
        }}>

          {/* Header */}
          <div style={{
            padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10,
            background: `linear-gradient(135deg,${riskColor}22,transparent)`,
            borderBottom: `1px solid ${riskColor}33`,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', fontSize: 18,
              background: 'linear-gradient(135deg,#3b82f6,#06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: isSpeaking ? 'pulse 1s infinite' : 'none',
            }}>🤖</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#f1f5f9' }}>ScamShield AI</div>
              <div style={{ fontSize: 11, color: statusClr }}>{statusText}</div>
            </div>
            {/* Language badge */}
            <div style={{
              fontSize: 11, padding: '3px 10px', borderRadius: 999, fontWeight: 700,
              background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', color: '#93c5fd',
            }}>
              {lang === 'Telugu' ? '🇮🇳 తెలుగు' : lang === 'Hindi' ? '🇮🇳 हिंदी' : '🇬🇧 English'}
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {chatHistory.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '88%', padding: '10px 14px', fontSize: 13.5, lineHeight: 1.7, color: '#f1f5f9',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: msg.role === 'user' ? 'linear-gradient(135deg,#3b82f6,#06b6d4)' : '#1e293b',
                  border: msg.role === 'assistant' ? '1px solid #334155' : 'none',
                  whiteSpace: 'pre-line', // renders \n as newlines
                }}>
                  {msg.content}
                  <div style={{ fontSize: 10, color: msg.role === 'user' ? '#bfdbfe' : '#475569', marginTop: 4, textAlign: 'right' }}>
                    {msg.time}
                  </div>
                </div>
              </div>
            ))}
            {isThinking && (
              <div style={{ display: 'flex', gap: 6, padding: '10px 14px', background: '#1e293b', borderRadius: '18px 18px 18px 4px', width: 'fit-content', border: '1px solid #334155' }}>
                {[0,1,2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', animation: `bounce 1s ${i*0.2}s infinite` }} />)}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {error && (
            <div style={{ padding: '6px 14px', background: '#ef444411', borderTop: '1px solid #ef444433', fontSize: 11, color: '#fca5a5' }}>
              ⚠️ {error}
            </div>
          )}

          {/* Quick questions */}
          {chatHistory.length <= 1 && (
            <div style={{ padding: '8px 14px', borderTop: '1px solid #1e293b', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {quickQs.map((q, i) => (
                <button key={i} onClick={() => handleMsg(q)} style={{
                  padding: '5px 11px', borderRadius: 999, fontSize: 11.5, cursor: 'pointer',
                  background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', color: '#93c5fd',
                  transition: 'all 0.15s',
                }}>{q}</button>
              ))}
            </div>
          )}

          {/* Input + mic */}
          <div style={{ padding: '10px 14px', borderTop: '1px solid #1e293b', display: 'flex', gap: 8, alignItems: 'center', position: 'relative' }}>
            {isListening && transcript && (
              <div style={{ position: 'absolute', bottom: 64, left: 14, right: 14, background: '#1e293b', borderRadius: 10, padding: '6px 10px', fontSize: 12, color: '#94a3b8', border: '1px solid #334155' }}>
                🎙️ {transcript}
              </div>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flex: 1, gap: 8 }}>
              <input
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder={lang === 'Telugu' ? 'తెలుగులో అడగండి...' : lang === 'Hindi' ? 'हिंदी में पूछें...' : 'Ask in English...'}
                style={{ flex: 1, padding: '8px 12px', borderRadius: 10, background: '#111827', border: '1px solid #334155', color: '#f1f5f9', fontSize: 13, outline: 'none' }}
              />
              <button type="submit" disabled={!inputText.trim()} style={{
                padding: '8px 12px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 14, color: 'white',
                background: 'linear-gradient(135deg,#3b82f6,#06b6d4)', opacity: inputText.trim() ? 1 : 0.5,
              }}>➤</button>
            </form>
            <button
              onClick={isListening ? stopListening : startListening}
              disabled={isSpeaking || isThinking}
              style={{
                width: 40, height: 40, borderRadius: '50%', flexShrink: 0, fontSize: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isListening ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#1e293b,#0f172a)',
                border: `2px solid ${isListening ? '#ef4444' : '#334155'}`,
                color: isListening ? 'white' : '#64748b',
                cursor: isSpeaking || isThinking ? 'not-allowed' : 'pointer',
                animation: isListening ? 'pulse 1s infinite' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {isListening ? '⏹' : '🎙️'}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse   { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.1);opacity:0.8} }
        @keyframes bounce  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </>
  );
}