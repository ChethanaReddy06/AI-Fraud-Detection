// ─── Fraud Detection Engine — Multilingual (English + Telugu + Hindi) ──────────

const PATTERNS = {
  'UPI Fraud': {
    kw: [
      // English
      'upi','paytm','gpay','google pay','phonepe','bhim','send money','transfer',
      'kyc','account blocked','neft','verify upi','one rupee','rs 1','re 1',
      'upi id','account suspend','wallet','rupay','qr code','scan and pay',
      'send rs','transfer money','money transfer',
      // Telugu
      'డబ్బు పంపండి','డబ్బు ట్రాన్స్ఫర్','యుపిఐ','ఖాతా బ్లాక్','కెవైసి',
      'పంపించండి','చెల్లింపు','రూపాయి పంపు','అకౌంట్ సస్పెండ్',
      // Hindi
      'पैसे भेजें','पैसा भेजो','upi आईडी','खाता बंद','केवाईसी',
      'ट्रांसफर करें','रुपये भेजें','अकाउंट ब्लॉक','वॉलेट',
    ],
    w: 1.6,
  },
  'Phishing': {
    kw: [
      // English
      'click link','click here','verify now','login','password','otp','http',
      'www.','update now','account expire','suspended','bit.ly','.xyz',
      'verify your','enter your','confirm your','open link','submit',
      'share otp','send otp','give otp','provide otp',
      // Telugu — THIS IS WHAT WAS MISSING
      'otp','ఓటీపీ','ఓటిపి','otp పంపండి','otp సెండ్','otp ని సెండ్',
      'otp చెప్పండి','otp ఇవ్వండి','లింక్ క్లిక్','లింక్ తెరవండి',
      'పాస్‌వర్డ్','వెరిఫై','కార్డు రద్దు','రద్దు చేయబడింది',
      'బ్లాక్ అవుతుంది','సస్పెండ్','అకౌంట్ బ్లాక్','బ్యాంక్ అకౌంట్',
      'వెంటనే','వెరిఫికేషన్','కన్ఫర్మ్','నంబర్ ఇవ్వండి',
      // Hindi
      'ओटीपी','otp भेजें','otp दें','otp शेयर','लिंक पर क्लिक',
      'पासवर्ड','वेरीफाई','ब्लॉक हो जाएगा','सस्पेंड','खाता बंद',
      'अभी क्लिक करें','तुरंत','वेरिफिकेशन','कार्ड ब्लॉक',
    ],
    w: 1.7,
  },
  'Lottery Scam': {
    kw: [
      // English
      'you have won','you won','winner','prize','lucky draw','lakh','crore',
      'kbc','lottery','claim your','congratulations','jackpot','selected',
      'reward','cash prize','gift voucher','free iphone','free gift',
      // Telugu
      'మీరు గెలిచారు','బహుమతి','లాటరీ','కోటి','లక్ష','అభినందనలు',
      'ఎంపికయ్యారు','జాక్‌పాట్','రివార్డ్','ఉచిత','క్లెయిమ్',
      // Hindi
      'आपने जीता','इनाम','लॉटरी','करोड़','लाख','बधाई','चुना गया',
      'जैकपॉट','इनाम','मुफ्त','दावा करें','केबीसी',
    ],
    w: 1.5,
  },
  'Job Scam': {
    kw: [
      // English
      'work from home','earn money','per month','no experience','registration fee',
      'joining fee','typing job','data entry','part time','daily payment',
      'online job','earn daily','whatsapp job','simple job','easy job',
      'weekly payout','no investment','earn from mobile',
      // Telugu
      'ఇంటి నుండి పని','సంపాదించండి','నెలకు','అనుభవం అవసరం లేదు',
      'రిజిస్ట్రేషన్ ఫీజు','జాయినింగ్ ఫీజు','టైపింగ్ జాబ్',
      'పార్ట్ టైమ్','డైలీ పేమెంట్','ఆన్‌లైన్ జాబ్',
      // Hindi
      'घर से काम','कमाई','प्रति माह','अनुभव जरूरी नहीं',
      'रजिस्ट्रेशन फीस','जॉइनिंग फीस','टाइपिंग जॉब',
      'पार्ट टाइम','डेली पेमेंट','ऑनलाइन जॉब',
    ],
    w: 1.5,
  },
};

const BOOSTERS = [
  { r: /pay|fee|deposit|charge/i,                           b: 20 },
  { r: /urgent|immediately|right now|hurry|last chance/i,   b: 22 },
  { r: /వెంటనే|అర్జెంట్|ఇప్పుడే|చివరి అవకాశం/,            b: 22 },
  { r: /तुरंत|अभी|जल्दी|आखिरी मौका/,                       b: 22 },
  { r: /https?:\/\/|bit\.ly|\.xyz|\.click/i,                b: 26 },
  { r: /lakh|crore|\d{5,}/i,                                b: 16 },
  { r: /లక్ష|కోటి|లక్షల/,                                   b: 16 },
  { r: /लाख|करोड़/,                                          b: 16 },
  { r: /aadhaar|pan card|bank account/i,                    b: 18 },
  { r: /ఆధార్|పాన్ కార్డ్|బ్యాంక్ అకౌంట్/,                b: 18 },
  { r: /आधार|पैन कार्ड|बैंक अकाउंट/,                        b: 18 },
  { r: /free|guaranteed|100%|no risk/i,                     b: 13 },
  { r: /ఉచిత|గ్యారెంటీ/,                                    b: 13 },
  { r: /मुफ्त|गारंटी/,                                       b: 13 },
  { r: /[6-9]\d{9}/,                                        b: 10 },
  { r: /[\w.-]+@(?:oksbi|ybl|paytm|apl|okaxis)/i,           b: 15 },
  // Extra boost for OTP-sharing requests (very high risk)
  { r: /otp.*send|send.*otp|otp.*share|share.*otp/i,        b: 35 },
  { r: /otp.*సెండ్|సెండ్.*otp|otp.*ఇవ్వండి|otp.*చెప్పండి/, b: 35 },
  { r: /otp.*भेज|भेज.*otp|otp.*दें|otp.*शेयर/,             b: 35 },
  // Card cancellation / block threats
  { r: /కార్డు రద్దు|రద్దు చేయబడింది|బ్లాక్ అవుతుంది/,    b: 30 },
  { r: /card.*cancel|account.*block|block.*account/i,       b: 25 },
  { r: /कार्ड.*कैंसिल|खाता.*बंद|ब्लॉक.*हो/,               b: 30 },
];

// SAFE_SIGNALS — only trigger if message has NO fraud keywords
// Removed generic 'otp' match to avoid false safe on OTP-theft messages
const SAFE_SIGNALS = [
  'your otp for login is',
  'otp for your transaction',
  'do not share this otp with anyone',
  'debited from your account',
  'credited to your account',
  'your order has been',
  'booking confirmed',
  'out for delivery',
  'recharge successful',
  'emi due',
  'bill payment due',
  'transaction alert',
  'your balance is',
  'atm withdrawal',
];

function detectFraud(text) {
  const low = text.toLowerCase();

  const scores = {};
  for (const [type, { kw, w }] of Object.entries(PATTERNS)) {
    const hits = kw.filter(k => low.includes(k.toLowerCase()));
    scores[type] = { n: hits.length, s: hits.length * w * 10, hits };
  }

  const top = Object.entries(scores).sort((a, b) => b[1].s - a[1].s)[0];
  const fraudType = top[1].n > 0 ? top[0] : 'None';
  const keywords  = [...new Set(Object.values(scores).flatMap(s => s.hits))];

  // Only mark safe if it has safe signals AND no fraud keywords at all
  const hasFraudKeywords = top[1].n > 0;
  if (!hasFraudKeywords && SAFE_SIGNALS.some(s => low.includes(s))) {
    return { fraudType: 'None', scamScore: 5, keywords: [] };
  }

  let sc = top[1].s;
  for (const { r, b } of BOOSTERS) if (r.test(text)) sc += b;

  // Minimum score of 72 if OTP sharing is requested (always High Risk)
  const otpSharePattern = /otp.*సెండ్|సెండ్.*otp|otp.*ని సెండ్|otp.*send|send.*otp|otp.*share|otp.*dें|otp.*भेज/i;
  if (otpSharePattern.test(text)) {
    sc = Math.max(sc, 72);
  }

  return {
    fraudType,
    scamScore: Math.min(99, Math.max(3, Math.round(sc))),
    keywords,
  };
}

function getRiskLevel(s) {
  return s <= 30 ? 'Safe' : s <= 70 ? 'Suspicious' : 'High Risk';
}

function extractDetails(text) {
  return {
    amt:   (text.match(/Rs\.?\s*[\d,]+|₹[\d,]+|\d+\s*(?:lakh|crore)/gi) || [])[0] || '',
    phone: (text.match(/[6-9]\d{9}/g) || [])[0] || '',
    link:  (text.match(/https?:\/\/\S+|www\.\S+|bit\.ly\/\S+/gi) || [])[0] || '',
    upi:   (text.match(/[\w.-]+@(?:oksbi|ybl|paytm|apl|okaxis|okicici)/gi) || [])[0] || '',
  };
}

function buildDynamicResponse(text, fraudType, riskLevel, scamScore, keywords) {
  const { amt, phone, link, upi } = extractDetails(text);

  if (riskLevel === 'Safe') {
    return {
      explanation: `This message appears safe. No fraud patterns were detected. ${amt ? `The amount ${amt} mentioned looks like a legitimate transaction.` : 'The content is consistent with normal messages.'}`,
      whatToDoNow: [
        'This message is safe to read and act on.',
        'Never share your OTP or bank PIN with anyone — not even bank employees.',
        'Always verify transactions directly in your bank app.',
      ],
      preventiveTips: [
        'Real banks never ask for your OTP or password over SMS.',
        "Save your bank's official helpline number to verify suspicious messages.",
      ],
    };
  }

  const responses = {
    'UPI Fraud': {
      explanation: `This is a UPI fraud attempt${amt ? ` involving ${amt}` : ''}. ${upi ? `The UPI ID "${upi}" is fake — created by scammers to steal your money.` : 'Scammers are tricking you into sending money or sharing your UPI PIN.'} ${phone ? `The number ${phone} is operated by fraudsters.` : ''}`,
      whatToDoNow: [
        upi ? `Do NOT send any money to "${upi}" — this is a fake UPI ID` : `Do NOT send any money${amt ? ` of ${amt}` : ''} — this is a trap`,
        phone ? `Block ${phone} immediately from your phone settings` : 'Block the sender immediately',
        'Call your bank helpline right now and report this message',
        'Report cyber fraud: call 1930 or visit cybercrime.gov.in',
      ],
      preventiveTips: [
        'Sending money to "receive" money back is always a scam — no exceptions',
        'Your bank will NEVER ask you to send money or share your UPI PIN via SMS',
      ],
    },
    'Phishing': {
      explanation: `This is a phishing attack designed to steal your personal information. ${link ? `The link "${link.substring(0, 50)}" leads to a FAKE website.` : 'The message is trying to get your OTP or personal details.'} Asking you to share your OTP is a major red flag — your bank or any official body will NEVER ask for your OTP.`,
      whatToDoNow: [
        'Do NOT share your OTP with anyone — ever. Not even your bank will ask for it.',
        link ? `Do NOT open this link: "${link.substring(0, 45)}..." — it is a fake website` : 'Do NOT click any links in this message',
        'Block the sender immediately and delete this message',
        'Report at cybercrime.gov.in or call 1930 immediately',
      ],
      preventiveTips: [
        'Your OTP is only for YOU — sharing it with anyone instantly gives them access to your account',
        'If a message creates fear (like "card cancelled"), it is almost certainly a scam to steal your OTP',
      ],
    },
    'Lottery Scam': {
      explanation: `This is a fake lottery scam${amt ? ` claiming you won ${amt}` : ''}. You have NOT won anything. ${phone ? `The number ${phone} belongs to scammers.` : ''} They will ask for a "processing fee" first — then disappear with your money.`,
      whatToDoNow: [
        `You have NOT won ${amt || 'any prize'} — this message is completely fake. Delete it immediately.`,
        amt ? `Do NOT pay any "processing fee" or "tax" to claim ${amt}` : 'Do NOT pay any fee to claim a prize — real prizes are always free',
        phone ? `Block and report ${phone} immediately` : 'Block the sender and do not respond',
        'Call 1930 to report this — especially if you already shared any information',
      ],
      preventiveTips: [
        'You CANNOT win a lottery you never entered — this is always a scam',
        `Any prize that requires upfront payment is 100% a scam`,
      ],
    },
    'Job Scam': {
      explanation: `This is a fake job scam${amt ? ` asking you to pay ${amt} as a registration fee` : ''}. ${phone ? `The WhatsApp number ${phone} belongs to scammers posing as recruiters.` : ''} Legitimate companies NEVER charge you to work for them.`,
      whatToDoNow: [
        amt ? `Do NOT pay ${amt} — real companies never charge money to give you a job` : 'Do NOT pay any registration, training, or joining fee',
        phone ? `Do NOT WhatsApp or call ${phone} — block this number immediately` : 'Block the sender and do not respond',
        'Search the company name on Google with "scam" to find complaints from other victims',
        'If you already paid money, call 1930 immediately to file a complaint',
      ],
      preventiveTips: [
        'Work from home jobs promising high salary with no experience are ALWAYS scams',
        'Never share your Aadhaar, PAN card, or bank details for any online job application',
      ],
    },
  };

  return responses[fraudType] || {
    explanation: `This message contains ${keywords?.length > 0 ? `suspicious words like "${keywords.slice(0,3).join('", "')}"` : 'multiple fraud patterns'}. ${amt ? `The mention of ${amt} is a common trick to make scams appear legitimate.` : ''} Be very careful before taking any action.`,
    whatToDoNow: [
      'Do NOT share any personal or financial information',
      phone ? `Block ${phone} immediately` : 'Block the sender',
      link ? `Do NOT open ${link.substring(0,40)}...` : 'Do not click any links',
      'Report to 1930 if you feel threatened or already shared information',
    ],
    preventiveTips: [
      'When in doubt, call 1930 — the cyber fraud helpline available 24/7',
      'Never share Aadhaar, PAN, OTP, or bank details over SMS or WhatsApp',
    ],
  };
}

// ─── Main export ──────────────────────────────────────────────────────
export async function analyzeMessage(message, onProgress) {
  onProgress?.('🔍 Scanning message...');
  await new Promise(r => setTimeout(r, 300));

  onProgress?.('🧠 Detecting fraud patterns...');
  await new Promise(r => setTimeout(r, 400));

  const { fraudType, scamScore, keywords } = detectFraud(message);
  const riskLevel = getRiskLevel(scamScore);

  onProgress?.('✍️ Building response...');
  await new Promise(r => setTimeout(r, 200));

  const { explanation, whatToDoNow, preventiveTips } =
    buildDynamicResponse(message, fraudType, riskLevel, scamScore, keywords);

  onProgress?.('✅ Done!');

  return {
    scamScore,
    riskLevel,
    fraudType,
    suspiciousKeywords: keywords,
    explanation,
    whatToDoNow,
    preventiveTips,
    reportTo: '1930 or cybercrime.gov.in',
  };
}