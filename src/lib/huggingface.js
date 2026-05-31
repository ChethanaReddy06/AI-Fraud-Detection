// ─── ScamShield Fraud Detection Engine v5.0 ─────────────────────────────────
// Voice-optimized: handles English, Telugu (script + romanized), Hindi, Kannada
// Score bands:  Safe ≤ 30 | Suspicious 31–70 | High Risk 71–99
// Tier system:
//   Tier 1 (weight 4.0) — definitive fraud phrase → single match = High Risk
//   Tier 2 (weight 2.5) — strong fraud indicator → needs 1-2 more signals
//   Tier 3 (weight 1.5) — weak signal → needs multiple + boosters
// ─────────────────────────────────────────────────────────────────────────────

/* ═══════════════════════════════════════════════════════════════════════════
   SAFE SIGNALS
   Only applied when NO Tier-1 or Tier-2 fraud keyword has matched.
═══════════════════════════════════════════════════════════════════════════ */
const SAFE_SIGNALS = [
  // English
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
  'has been shipped',
  'order has been shipped',
  'arrives at',
  'submit assignment',
  // Telugu script
  'మీ ఖాతాకు జమ అయింది',
  'మీ ఆర్డర్ పంపబడింది',
  'ఓటీపీ మీ లాగిన్ కోసం',
  // Telugu romanized
  'aapki order dispatch',
  'account mein credited',
  // Hindi
  'आपके खाते में जमा हुए',
  'आपका ऑर्डर भेजा गया',
  'ओटीपी आपके लॉगिन के लिए',
  // Kannada
  'ನಿಮ್ಮ ಆರ್ಡರ್ ರವಾನೆಯಾಗಿದೆ',
  'ಖಾತೆಗೆ ಜಮಾ ಆಗಿದೆ',
];

/* ═══════════════════════════════════════════════════════════════════════════
   FRAUD KEYWORD MAP
   Each entry: [phrase, weight, tier]
   Tier 1 (4.0) = one match alone → High Risk territory after boosters
   Tier 2 (2.5) = strong, two matches → High Risk
   Tier 3 (1.5) = weak, needs several + boosters
═══════════════════════════════════════════════════════════════════════════ */
const FRAUD_KEYWORDS = {

  /* ── UPI FRAUD ──────────────────────────────────────────────────────── */
  'UPI Fraud': [
    // ── Tier 1: definitive (4.0) ──
    // English
    ['upi account will be blocked',          4.0],
    ['your upi will be blocked',             4.0],
    ['upi block ho jayega',                  4.0],
    ['upi band ho jayega',                   4.0],
    ['share otp immediately',                4.0],
    ['send your otp now',                    4.0],
    ['send otp to activate',                 4.0],
    ['send otp to unblock',                  4.0],
    ['upi pin to reactivate',                4.0],
    ['upi will stop working',                4.0],
    ['bank account is suspended',            4.0],
    ['bank account suspended verify',        4.0],
    ['account blocked due to suspicious',    4.0],
    ['unauthorized transaction detected',    4.0],
    ['share otp to receive',                 4.0],
    ['send your upi pin',                    4.0],
    ['enter debit card details',             4.0],
    ['debit card details to receive',        4.0],
    ['upi server upgrade',                   4.0],
    ['confirm your account number',          4.0],
    ['account is suspended verify',          4.0],
    // Telugu script Tier 1
    ['upi ఖాతా బ్లాక్ అవుతుంది',           4.0],
    ['otp పంపండి',                          4.0],
    ['otp పంపు',                            4.0],
    ['otp చెప్పండి',                        4.0],
    ['otp ఇవ్వండి',                         4.0],
    ['otp సెండ్ చేయండి',                    4.0],
    ['ఖాతా బ్లాక్ అవుతుంది',               4.0],
    ['బ్యాంక్ ఖాతా సస్పెండ్',              4.0],
    ['otp తో రిఆక్టివేట్',                  4.0],
    // Telugu romanized (voice recognition output) Tier 1
    ['otp pampandi',                         4.0],
    ['otp pampu',                            4.0],
    ['otp cheppandi',                        4.0],
    ['otp ivvandi',                          4.0],
    ['otp send cheyandi',                    4.0],
    ['upi block avutundi',                   4.0],
    ['upi block avutondi',                   4.0],
    ['upi band avutundi',                    4.0],
    ['account block avutundi',               4.0],
    ['account suspend avutundi',             4.0],
    ['kyc update cheyandi',                  4.0],
    ['kyc verify cheyandi',                  4.0],
    ['bank account block avutundi',          4.0],
    ['mee upi bandhi',                       4.0],
    ['otp share cheyandi',                   4.0],
    ['unauthorized transaction jarigindi',   4.0],
    // Hindi Tier 1
    ['otp भेजें',                            4.0],
    ['otp भेजिए',                            4.0],
    ['otp दें',                              4.0],
    ['otp share करें',                       4.0],
    ['खाता बंद हो जाएगा',                   4.0],
    ['upi बंद हो जाएगा',                    4.0],
    ['upi block ho jayega',                  4.0],
    ['खाता सस्पेंड हो जाएगा',               4.0],
    ['otp bhejiye',                          4.0],
    ['otp batayein',                         4.0],
    ['otp bataiye',                          4.0],
    ['otp share karo',                       4.0],
    ['account band ho jayega',               4.0],
    ['kyc update karein',                    4.0],
    // Hindi romanized Tier 1
    ['otp bhejo',                            4.0],
    ['otp do',                               4.0],
    ['account block ho jayega',              4.0],
    ['upi band ho jayegi',                   4.0],
    // Kannada Tier 1
    ['otp ಕಳುಹಿಸಿ',                          4.0],
    ['otp ಹೇಳಿ',                             4.0],
    ['ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ',               4.0],
    ['upi ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ',                  4.0],
    // Kannada romanized Tier 1
    ['otp kalisiri',                         4.0],
    ['otp heli',                             4.0],
    ['account block aagutide',               4.0],
    ['upi block aagutide',                   4.0],

    // ── Tier 2: strong (2.5) ──
    ['upi account',                          2.5],
    ['share otp',                            2.5],
    ['send otp',                             2.5],
    ['upi pin',                              2.5],
    ['debit card details',                   2.5],
    ['account blocked',                      2.5],
    ['suspicious activity',                  2.5],
    ['bank alert',                           2.5],
    ['unauthorized transaction',             2.5],
    ['kyc update',                           2.5],
    ['kyc verify',                           2.5],
    ['upi server',                           2.5],
    // Telugu script Tier 2
    ['upi ఖాతా',                             2.5],
    ['ఖాతా బ్లాక్',                          2.5],
    ['అకౌంట్ సస్పెండ్',                      2.5],
    ['అనధికారిక లావాదేవీ',                   2.5],
    ['కెవైసి',                               2.5],
    // Telugu romanized Tier 2
    ['upi account block',                    2.5],
    ['otp pampinchu',                        2.5],
    ['kyc update',                           2.5],
    ['account block cheyabadindi',           2.5],
    ['suspicious activity jarigindi',        2.5],
    ['mee account suspend',                  2.5],
    // Hindi Tier 2
    ['upi खाता',                             2.5],
    ['खाता बंद',                             2.5],
    ['केवाईसी',                              2.5],
    ['अकाउंट ब्लॉक',                         2.5],
    // Hindi romanized Tier 2
    ['upi account block',                    2.5],
    ['account block karo',                   2.5],
    ['kyc update karo',                      2.5],
    // Kannada Tier 2
    ['ಖಾತೆ ಬ್ಲಾಕ್',                          2.5],
    ['ಕೆವೈಸಿ',                               2.5],
    // Kannada romanized Tier 2
    ['khate block',                          2.5],
    ['kyc madiri',                           2.5],

    // ── Tier 3: weak signals (1.5) ──
    ['upi',                                  1.5],
    ['kyc',                                  1.5],
    ['suspended',                            1.5],
    ['blocked',                              1.5],
    ['otp',                                  1.5],
    ['యుపిఐ',                                1.5],
    ['upi आईडी',                             1.5],
    ['ಯುಪಿಐ',                                1.5],
  ],

  /* ── JOB SCAM ───────────────────────────────────────────────────────── */
  'Job Scam': [
    // ── Tier 1 (4.0) ──
    // English
    ['pay registration fee',                 4.0],
    ['registration fee to confirm',          4.0],
    ['pay processing fee',                   4.0],
    ['pay joining fee',                      4.0],
    ['pay training fee',                     4.0],
    ['confirm job by paying',                4.0],
    ['pay security deposit',                 4.0],
    ['earn without investment',              4.0],
    ['work from home earn daily',            4.0],
    ['work from home earn weekly',           4.0],
    ['earn 50000 monthly',                   4.0],
    ['earn fifty thousand',                  4.0],
    ['send aadhaar and pan',                 4.0],
    ['limited vacancy registration',         4.0],
    ['registration closes today',            4.0],
    ['data entry job earn',                  4.0],
    // Telugu script Tier 1
    ['రిజిస్ట్రేషన్ ఫీజు కట్టండి',           4.0],
    ['ఫీజు చెల్లించండి జాబ్',               4.0],
    ['అనుభవం అవసరం లేదు సంపాదించు',         4.0],
    ['ఇంటి నుండి పని చేసి సంపాదించు',       4.0],
    // Telugu romanized Tier 1
    ['registration fee kattu',               4.0],
    ['joining fee pay cheyyi',               4.0],
    ['fee kattali job vastundi',             4.0],
    ['work from home job undi fee',          4.0],
    ['anubhavam avasaram ledu sampadhinchu', 4.0],
    ['registration fee kattandi',            4.0],
    ['fee kattu job confirm avutundi',       4.0],
    ['fee pay chesi job get cheyyi',         4.0],
    // Hindi Tier 1
    ['रजिस्ट्रेशन फीस दें',                  4.0],
    ['जॉइनिंग फीस भरें',                     4.0],
    ['फीस देकर काम पाएं',                    4.0],
    ['बिना अनुभव के कमाई',                   4.0],
    ['घर से काम करके कमाएं',                 4.0],
    // Hindi romanized Tier 1
    ['registration fees do',                 4.0],
    ['fee bharke job pao',                   4.0],
    ['ghar se kaam karo earn karo',          4.0],
    ['anubhav zaruri nahi kamai karo',       4.0],
    // Kannada Tier 1
    ['ನೋಂದಣಿ ಶುಲ್ಕ ಕಟ್ಟಿ',                  4.0],
    ['ಫೀಸ್ ಕೊಟ್ಟು ಕೆಲಸ ಪಡೆಯಿರಿ',            4.0],
    // Kannada romanized Tier 1
    ['registration fee katti',               4.0],
    ['fee kotte kelsa sigutide',             4.0],

    // ── Tier 2 (2.5) ──
    ['work from home',                       2.5],
    ['registration fee',                     2.5],
    ['processing fee',                       2.5],
    ['joining fee',                          2.5],
    ['training fee',                         2.5],
    ['security deposit',                     2.5],
    ['earn money',                           2.5],
    ['no experience',                        2.5],
    ['job offer',                            2.5],
    ['data entry',                           2.5],
    ['limited vacancy',                      2.5],
    ['airport job',                          2.5],
    ['daily payment',                        2.5],
    ['earn daily',                           2.5],
    ['part time job',                        2.5],
    // Telugu script Tier 2
    ['రిజిస్ట్రేషన్ ఫీజు',                   2.5],
    ['ఇంటి నుండి పని',                       2.5],
    ['అనుభవం అవసరం లేదు',                    2.5],
    // Telugu romanized Tier 2
    ['work from home job',                   2.5],
    ['registration fee',                     2.5],
    ['fee kattu',                            2.5],
    ['anubhavam ledu',                       2.5],
    ['sampaadinchu',                         2.5],
    ['daily payment',                        2.5],
    // Hindi Tier 2
    ['रजिस्ट्रेशन फीस',                      2.5],
    ['घर से काम',                            2.5],
    ['अनुभव जरूरी नहीं',                     2.5],
    // Hindi romanized Tier 2
    ['ghar se kaam',                         2.5],
    ['registration fees',                    2.5],
    ['anubhav zaruri nahi',                  2.5],
    // Kannada Tier 2
    ['ನೋಂದಣಿ ಶುಲ್ಕ',                         2.5],
    ['ಮನೆಯಿಂದ ಕೆಲಸ',                          2.5],
    // Kannada romanized Tier 2
    ['mane inda kelsa',                      2.5],
    ['registration shulka',                  2.5],

    // ── Tier 3 (1.5) ──
    ['registration',                         1.5],
    ['vacancy',                              1.5],
    ['hiring',                               1.5],
    ['aadhaar',                              1.5],
    ['job',                                  1.5],
    ['earn',                                 1.5],
    ['రిజిస్ట్రేషన్',                         1.5],
    ['उपार्जन',                               1.5],
    ['ರಿಜಿಸ್ಟ್ರೇಶನ್',                         1.5],
  ],

  /* ── LOTTERY SCAM ──────────────────────────────────────────────────── */
  'Lottery Scam': [
    // ── Tier 1 (4.0) ──
    // English
    ['you have won',                         4.0],
    ['you won rs',                           4.0],
    ['lucky winner selected',                4.0],
    ['claim your prize now',                 4.0],
    ['claim prize by clicking',              4.0],
    ['send processing fee to receive prize', 4.0],
    ['send fee to claim',                    4.0],
    ['you won ten lakh',                     4.0],
    ['you won fifty lakh',                   4.0],
    ['you won one crore',                    4.0],
    ['lottery prize claim',                  4.0],
    ['international lottery prize',          4.0],
    ['won smartphone and cash',              4.0],
    ['you won in lucky draw',                4.0],
    ['mega lucky draw winner',               4.0],
    // Telugu script Tier 1
    ['మీరు గెలిచారు లాటరీ',                  4.0],
    ['బహుమతి క్లెయిమ్ చేయండి',              4.0],
    ['ఫీజు చెల్లించి బహుమతి పొందండి',       4.0],
    ['లాటరీ లో మీరు ఎంపికయ్యారు',           4.0],
    // Telugu romanized Tier 1
    ['meru gelcharu lottery',                4.0],
    ['lottery lo gelcharu',                  4.0],
    ['prize claim cheyandi',                 4.0],
    ['prize vastundi fee kattu',             4.0],
    ['lucky draw lo select ayyaru',          4.0],
    ['you won prize claim cheyyi',           4.0],
    ['prize claim cheyali fee kattali',      4.0],
    ['lakh rupees gelcharu',                 4.0],
    ['crore rupees gelcharu',                4.0],
    ['congratulations meru gelcharu',        4.0],
    // Hindi Tier 1
    ['आपने लॉटरी जीती',                      4.0],
    ['इनाम जीत लिया',                        4.0],
    ['इनाम पाने के लिए फीस दें',             4.0],
    ['लकी ड्रॉ में चुने गए',                 4.0],
    // Hindi romanized Tier 1
    ['aapne lottery jeeti',                  4.0],
    ['prize claim karo fee do',              4.0],
    ['lucky draw mein jeet gaye',            4.0],
    ['inaam pane ke liye fees do',           4.0],
    // Kannada Tier 1
    ['ನೀವು ಲಾಟರಿ ಗೆದ್ದಿದ್ದೀರಿ',               4.0],
    ['ಬಹುಮಾನ ಕ್ಲೈಮ್ ಮಾಡಿ',                  4.0],
    // Kannada romanized Tier 1
    ['neevu lottery geddiddiri',             4.0],
    ['prize claim madi',                     4.0],
    ['geledu fee katti',                     4.0],

    // ── Tier 2 (2.5) ──
    ["today's lucky winner",                 2.5],
    ['you won',                              2.5],
    ['claim your',                           2.5],
    ['lucky winner',                         2.5],
    ['lucky draw',                           2.5],
    ['cash reward',                          2.5],
    ['prize money',                          2.5],
    ['claim prize',                          2.5],
    ['send bank details',                    2.5],
    // Telugu script Tier 2
    ['మీరు గెలిచారు',                        2.5],
    ['బహుమతి',                               2.5],
    ['లాటరీ',                                2.5],
    ['అభినందనలు',                            2.5],
    // Telugu romanized Tier 2
    ['lottery lo gelcharu',                  2.5],
    ['prize vastundi',                       2.5],
    ['lucky draw select',                    2.5],
    ['gelcharu abhinandanalu',               2.5],
    // Hindi Tier 2
    ['आपने जीता',                            2.5],
    ['इनाम',                                 2.5],
    ['लॉटरी',                                2.5],
    ['बधाई',                                 2.5],
    // Hindi romanized Tier 2
    ['aapne jeeta',                          2.5],
    ['inaam mila',                           2.5],
    ['lucky draw jeeta',                     2.5],
    // Kannada Tier 2
    ['ನೀವು ಗೆದ್ದಿದ್ದೀರಿ',                     2.5],
    ['ಬಹುಮಾನ',                               2.5],
    ['ಲಾಟರಿ',                                2.5],
    // Kannada romanized Tier 2
    ['neevu geddiddiri',                     2.5],
    ['bahuman sigutide',                     2.5],

    // ── Tier 3 (1.5) ──
    ['lottery',                              1.5],
    ['winner',                               1.5],
    ['prize',                                1.5],
    ['reward',                               1.5],
    ['jackpot',                              1.5],
    ['lakh',                                 1.5],
    ['crore',                                1.5],
    ['congratulations',                      1.5],
    ['లాటరీ',                                1.5],
    ['బహుమతి',                               1.5],
    ['लॉटरी',                                1.5],
    ['ಲಾಟರಿ',                                1.5],
  ],

  /* ── PHISHING ───────────────────────────────────────────────────────── */
  'Phishing': [
    // ── Tier 1 (4.0) ──
    // English
    ['click this link to verify',            4.0],
    ['update password immediately',          4.0],
    ['suspicious login attempt',             4.0],
    ['confirm bank details',                 4.0],
    ['email storage is full',                4.0],
    ['security alert reset password',        4.0],
    ['reset password now',                   4.0],
    ['verify aadhaar details',               4.0],
    ['income tax refund available',          4.0],
    ['urgent action required verify',        4.0],
    ['payment failed update card',           4.0],
    ['update card information',              4.0],
    ['your card has been blocked',           4.0],
    ['card will be cancelled',               4.0],
    ['account will be deactivated',          4.0],
    ['click link to avoid suspension',       4.0],
    // Telugu script Tier 1
    ['లింక్ క్లిక్ చేసి వెరిఫై చేయండి',     4.0],
    ['పాస్‌వర్డ్ రీసెట్ చేయండి',             4.0],
    ['కార్డు రద్దు చేయబడింది',               4.0],
    ['లింక్ తెరవండి వెంటనే',                 4.0],
    ['కార్డు బ్లాక్ అవుతుంది',               4.0],
    // Telugu romanized Tier 1
    ['link click cheyandi verify',           4.0],
    ['password reset cheyandi',              4.0],
    ['card cancel avutundi link click',      4.0],
    ['card block avutundi',                  4.0],
    ['link teravandi verify cheyandi',       4.0],
    ['income tax refund vastundi link',      4.0],
    ['link click chesi confirm cheyandi',    4.0],
    ['suspicious login jarigindi',           4.0],
    // Hindi Tier 1
    ['लिंक पर क्लिक करके वेरीफाई करें',      4.0],
    ['पासवर्ड रीसेट करें',                   4.0],
    ['कार्ड रद्द हो जाएगा',                  4.0],
    ['इनकम टैक्स रिफंड मिलेगा',              4.0],
    ['संदिग्ध लॉगिन हुआ',                    4.0],
    // Hindi romanized Tier 1
    ['link click karo verify karo',          4.0],
    ['password reset karo',                  4.0],
    ['card cancel ho jayega link click',     4.0],
    ['income tax refund link click',         4.0],
    ['suspicious login hua link click',      4.0],
    // Kannada Tier 1
    ['ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿ ಪರಿಶೀಲಿಸಿ',            4.0],
    ['ಕಾರ್ಡ್ ರದ್ದಾಗುತ್ತದೆ',                  4.0],
    ['ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ',                     4.0],
    // Kannada romanized Tier 1
    ['link click madi verify madi',          4.0],
    ['card cancel aagutide',                 4.0],
    ['password change madi',                 4.0],

    // ── Tier 2 (2.5) ──
    ['click link',                           2.5],
    ['verify account',                       2.5],
    ['reset password',                       2.5],
    ['update password',                      2.5],
    ['aadhaar details',                      2.5],
    ['income tax refund',                    2.5],
    ['update card',                          2.5],
    ['confirm bank',                         2.5],
    ['security alert',                       2.5],
    ['suspicious login',                     2.5],
    ['login attempt',                        2.5],
    ['card blocked',                         2.5],
    // Telugu script Tier 2
    ['లింక్ క్లిక్',                          4.5],
    ['పాస్‌వర్డ్ రీసెట్',                     6.5],
    ['కార్డు రద్దు',                           7.5],
    // Telugu romanized Tier 2
    ['link click',                           2.5],
    ['password reset',                       2.5],
    ['card block',                           2.5],
    ['verify cheyandi',                      2.5],
    // Hindi Tier 2
    ['लिंक पर क्लिक',                        2.5],
    ['पासवर्ड रीसेट',                         2.5],
    ['कार्ड ब्लॉक',                           2.5],
    // Hindi romanized Tier 2
    ['link click karo',                      2.5],
    ['password reset karo',                  2.5],
    // Kannada Tier 2
    ['ಲಿಂಕ್ ಕ್ಲಿಕ್',                          2.5],
    ['ಪಾಸ್‌ವರ್ಡ್ ರೀಸೆಟ್',                     2.5],
    // Kannada romanized Tier 2
    ['link click madi',                      2.5],

    // ── Tier 3 (1.5) ──
    ['password',                             1.5],
    ['suspension',                           1.5],
    ['verify',                               1.5],
    ['పాస్‌వర్డ్',                             1.5],
    ['पासवर्ड',                               1.5],
    ['ಪಾಸ್‌ವರ್ಡ್',                             1.5],
  ],
};

/* ═══════════════════════════════════════════════════════════════════════════
   BOOSTERS — add to raw score after keyword matching
═══════════════════════════════════════════════════════════════════════════ */
const BOOSTERS = [
  // Payment pressure
  [/pay|fee|deposit|charge|kattu|kattali|fee\s*do|fees\s*do/i,                    80],
  // Urgency
  [/urgent|immediately|right now|hurry|last chance|abhi|turant|ventane|ipude/i,   82],
  [/వెంటనే|అర్జెంట్|ఇప్పుడే|చివరి అవకాశం/,                                       72],
  [/तुरंत|अभी|जल्दी|आखिरी मौका/,                                                  82],
  [/ತಕ್ಷಣ|ಈಗಲೇ|ಕೊನೆಯ ಅವಕಾಶ/,                                                    82],
  // Suspicious URL
  [/https?:\/\/|bit\.ly|\.xyz|\.click|shorturl|tinyurl/i,                         86],
  // Large amounts
  [/lakh|crore|\d{5,}|లక్ష|కోటి|लाख|करोड़|ಲಕ್ಷ|ಕೋಟಿ/i,                          86],
  // Sensitive data request
  [/aadhaar|pan card|bank account|aadhar|ఆధార్|పాన్ కార్డ్|आधार|पैन कार्ड/i,     88],
  // Free/guaranteed
  [/free|guaranteed|100%|no risk|uchita|ఉచిత|గ్యారెంటీ|मुफ्त|गारंटी/i,           83],
  // Phone number present
  [/(?<![\d₹,])(?<![Rr][Ss]\.?\s{0,2})[6-9]\d{9}(?!\d)/,                         80],
  // UPI ID
  [/[\w.-]+@(?:oksbi|ybl|paytm|apl|okaxis|okicici)/i,                             85],
  // OTP sharing — any language/form — HIGH boost
  [/otp.*(send|share|give|bhej|de\b|do\b|pampu|pampandi|cheppandi|ivvandi|kalisiri|heli)/i, 85],
  [/otp.*సెండ్|otp.*పంపు|otp.*చెప్పు|otp.*ఇవ్వు/,                               85],
  [/otp.*भेज|otp.*दे|otp.*शेयर/,                                                  85],
  [/otp.*ಕಳುಹಿಸು|otp.*ಹೇಳು/,                                                      85],
  [/(send|share|give|bhej|de\b|do\b|pampu|pampandi).*(otp)/i,                     85],
  // Romanized send OTP patterns
  [/otp\s*(pampu|pampandi|cheppandi|ivvandi|share\s*cheyandi|send\s*cheyyi)/i,    85],
  [/otp\s*(bhejo|bhejiye|batao|bataiye|share\s*karo|dedo)/i,                      75],
  // Card/account threats
  [/card.*cancel|card.*block|account.*block|account.*suspend|card.*raddhu/i,       95],
  [/కార్డు రద్దు|కార్డు బ్లాక్|ఖాతా బ్లాక్/,                                     90],
  [/कार्ड.*कैंसिल|कार्ड.*ब्लॉक|खाता.*बंद/,                                       85],
  [/ಕಾರ್ಡ್.*ರದ್ದು|ಖಾತೆ.*ಬ್ಲಾಕ್/,                                                   75],
  // KYC threats
  [/kyc.*update|kyc.*verify|kyc.*madiri|kyc.*cheyandi/i,                           80],
  // Job fee patterns (romanized)
  [/fee.*kattu|fee.*kattali|fee.*pay|fee.*bharke|fee.*kotte/i,                     90],
  // Lucky draw win
  [/gelcharu.*prize|prize.*gelcharu|jeeta.*prize|prize.*jeeta/i,                   90],
];

/* ═══════════════════════════════════════════════════════════════════════════
   CORE DETECTION ENGINE
═══════════════════════════════════════════════════════════════════════════ */
function detectFraud(text) {
  const low = text.toLowerCase();

  // Step 1: Safe signal check
  const hasSafeSignal = SAFE_SIGNALS.some(s => low.includes(s.toLowerCase()));

  // Step 2: Keyword matching — track best type, score, highest tier matched
  let bestType              = 'None';
  let bestScore             = 0;
  let bestHits              = [];
  let highestTierMatched    = 0; // highest weight of any single matched keyword

  for (const [fraudType, phrases] of Object.entries(FRAUD_KEYWORDS)) {
    let sc   = 0;
    const hits = [];
    let topWeight = 0;

    for (const [phrase, weight] of phrases) {
      if (low.includes(phrase.toLowerCase())) {
        sc += weight;
        hits.push(phrase);
        if (weight > topWeight) topWeight = weight;
      }
    }

    if (sc > bestScore) {
      bestScore          = sc;
      bestType           = fraudType;
      bestHits           = hits;
      highestTierMatched = topWeight;
    }
  }

  // Step 3: Safe signal wins only when no high-confidence keyword (Tier 1 or Tier 2) matched
  if (hasSafeSignal && highestTierMatched < 2.5) {
    return { fraudType: 'None', scamScore: 5, keywords: [] };
  }

  // Step 4: No keywords at all
  if (bestScore === 0) {
    let sc = 0;
    for (const [pattern, boost] of BOOSTERS) {
      if (pattern.test(text)) sc += boost;
    }
    // OTP sharing with no keywords = UPI Fraud, minimum High Risk
    if (/otp.*(send|share|give|bhej|pampu|pampandi|cheppandi|ivvandi|kalisiri|do\b|de\b)/i.test(text) ||
        /otp.*సెండ్|otp.*పంపు|otp.*చెప్పు|otp.*ఇవ్వు/.test(text) ||
        /otp.*भेज|otp.*दे/.test(text) ||
        /otp.*ಕಳುಹಿಸು|otp.*ಹೇಳು/.test(text)) {
      return { fraudType: 'UPI Fraud', scamScore: Math.min(99, Math.max(72, Math.round(sc))), keywords: [] };
    }
    if (sc > 30) return { fraudType: 'Phishing', scamScore: Math.min(99, Math.max(3, Math.round(sc))), keywords: [] };
    return { fraudType: 'None', scamScore: Math.min(20, Math.max(3, Math.round(sc))), keywords: [] };
  }

  // Step 5: Apply boosters to keyword score
  // Base: weight sum → scale to meaningful score
  // Tier 1 single match (4.0) → base 40 (needs 31+ boosters to reach High Risk)
  // Tier 1 + one booster → ~60-66 = Suspicious; two boosters → ~80 = High Risk
  // Tier 1 + urgency(22) + OTP(35) = 40+22+35=97 = High Risk ✓
  let sc = bestScore * 10;

  for (const [pattern, boost] of BOOSTERS) {
    if (pattern.test(text)) sc += boost;
  }

  // OTP sharing = floor at High Risk regardless of keyword score
  const otpShareRegex = /otp.*(send|share|give|bhej|de\b|do\b|pampu|pampandi|cheppandi|ivvandi|kalisiri)/i;
  const otpShareTe    = /otp.*సెండ్|otp.*పంపు|otp.*చెప్పు|otp.*ఇవ్వు|otp.*pampandi|otp.*pampu/i;
  const otpShareHi    = /otp.*भेज|otp.*दे|otp.*bhejo|otp.*bhejiye/i;
  const otpShareKa    = /otp.*ಕಳುಹಿಸು|otp.*ಹೇಳು|otp.*kalisiri/i;
  if (otpShareRegex.test(text) || otpShareTe.test(text) || otpShareHi.test(text) || otpShareKa.test(text)) {
    sc = Math.max(sc, 72);
  }

  return {
    fraudType: bestType,
    scamScore: Math.min(99, Math.max(3, Math.round(sc))),
    keywords:  [...new Set(bestHits)].sort((a, b) => b.length - a.length).slice(0, 6),
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   RISK LEVEL — enforced bands per user requirement
   Safe:      score ≤ 30  (displayed as "Safe", no score shown)
   Suspicious: 31–70
   High Risk:  71–99
═══════════════════════════════════════════════════════════════════════════ */
function getRiskLevel(score) {
  if (score <= 30) return 'Safe';
  if (score <= 70) return 'Suspicious';
  return 'High Risk';
}

/* ═══════════════════════════════════════════════════════════════════════════
   DETAIL EXTRACTOR
═══════════════════════════════════════════════════════════════════════════ */
function extractDetails(text) {
  return {
    amt:   (text.match(/Rs\.?\s*[\d,]+|₹[\d,]+|\d+\s*(?:lakh|crore)/gi) || [])[0] || '',
    // Negative lookbehind prevents matching digits inside amounts (e.g. ₹9876543210)
    phone: (text.match(/(?<![\d₹])(?<![Rr][Ss]\.?\s{0,2})[6-9]\d{9}(?!\d)/g) || [])[0] || '',
    link:  (text.match(/https?:\/\/\S+|www\.\S+|bit\.ly\/\S+/gi) || [])[0] || '',
    upi:   (text.match(/[\w.-]+@(?:oksbi|ybl|paytm|apl|okaxis|okicici)/gi) || [])[0] || '',
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   RESPONSE BUILDER
═══════════════════════════════════════════════════════════════════════════ */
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
        'Any prize that requires upfront payment is 100% a scam',
      ],
    },
    'Job Scam': {
      explanation: `This is a fake job scam${amt ? ` asking you to pay ${amt} as a registration fee` : ''}. ${phone ? `The WhatsApp number ${phone} belongs to scammers posing as recruiters.` : ''} Legitimate companies NEVER charge you to work for them.`,
      whatToDoNow: [
        amt ? `Do NOT pay ${amt} — real companies never charge money to give you a job` : 'Do NOT pay any registration, training, joining, or verification fee',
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
    explanation: `This message contains ${keywords.length > 0 ? `suspicious words like "${keywords.slice(0, 3).join('", "')}"` : 'multiple fraud patterns'}. ${amt ? `The mention of ${amt} is a common trick to make scams appear legitimate.` : ''} Be very careful before taking any action.`,
    whatToDoNow: [
      'Do NOT share any personal or financial information',
      phone ? `Block ${phone} immediately` : 'Block the sender',
      link ? `Do NOT open ${link.substring(0, 40)}...` : 'Do not click any links',
      'Report to 1930 if you feel threatened or already shared information',
    ],
    preventiveTips: [
      'When in doubt, call 1930 — the cyber fraud helpline available 24/7',
      'Never share Aadhaar, PAN, OTP, or bank details over SMS or WhatsApp',
    ],
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════════════════════════════
   TRANSLATE CONTENT
   Translates analyzeMessage result fields or strings into Telugu/Hindi/Kannada.
   Accepts: string | string[] | full result object
═══════════════════════════════════════════════════════════════════════════ */
const TRANSLATIONS = {
  Telugu: {
    'Safe': 'సురక్షితం', 'Suspicious': 'అనుమానాస్పదం', 'High Risk': 'అధిక ప్రమాదం',
    'UPI Fraud': 'యూపీఐ మోసం', 'Job Scam': 'ఉద్యోగ మోసం',
    'Lottery Scam': 'లాటరీ మోసం', 'Phishing': 'ఫిషింగ్', 'None': 'సురక్షితం',
    'This message appears safe. No fraud patterns were detected. The content is consistent with normal messages.': 'ఈ సందేశం సురక్షితంగా కనిపిస్తోంది. మోసం సూచనలు ఏమీ కనుగొనబడలేదు.',
    'This message is safe to read and act on.': 'ఈ సందేశం సురక్షితంగా చదవచ్చు.',
    'Never share your OTP or bank PIN with anyone — not even bank employees.': 'OTP లేదా బ్యాంక్ PIN ఎవరికీ చెప్పవద్దు — బ్యాంక్ ఉద్యోగులకు కూడా.',
    'Always verify transactions directly in your bank app.': 'లావాదేవీలు నేరుగా మీ బ్యాంక్ యాప్‌లో ధృవీకరించండి.',
    'Real banks never ask for your OTP or password over SMS.': 'నిజమైన బ్యాంకులు ఎప్పుడూ SMS ద్వారా OTP లేదా పాస్‌వర్డ్ అడగవు.',
    "Save your bank's official helpline number to verify suspicious messages.": 'అనుమానాస్పద సందేశాలను ధృవీకరించడానికి మీ బ్యాంక్ అధికారిక హెల్ప్‌లైన్ నంబర్ సేవ్ చేయండి.',
    'Scammers are tricking you into sending money or sharing your UPI PIN.': 'మోసగాళ్ళు మీరు డబ్బు పంపేలా లేదా UPI PIN చెప్పేలా మోసం చేస్తున్నారు.',
    'Block the sender immediately': 'పంపినవారిని వెంటనే బ్లాక్ చేయండి',
    'Block the sender immediately and delete this message': 'పంపినవారిని వెంటనే బ్లాక్ చేసి ఈ సందేశాన్ని తొలగించండి',
    'Call your bank helpline right now and report this message': 'ఇప్పుడే మీ బ్యాంక్ హెల్ప్‌లైన్‌కు కాల్ చేసి ఈ సందేశాన్ని నివేదించండి',
    'Report cyber fraud: call 1930 or visit cybercrime.gov.in': 'సైబర్ మోసాన్ని నివేదించండి: 1930కు కాల్ చేయండి లేదా cybercrime.gov.in సందర్శించండి',
    'Sending money to "receive" money back is always a scam — no exceptions': 'డబ్బు తిరిగి పొందడానికి డబ్బు పంపడం ఎప్పుడూ మోసమే',
    'Your bank will NEVER ask you to send money or share your UPI PIN via SMS': 'మీ బ్యాంక్ ఎప్పుడూ SMS ద్వారా డబ్బు పంపమని లేదా UPI PIN చెప్పమని అడగదు',
    'The message is trying to get your OTP or personal details.': 'ఈ సందేశం మీ OTP లేదా వ్యక్తిగత వివరాలు పొందడానికి ప్రయత్నిస్తోంది.',
    'Asking you to share your OTP is a major red flag — your bank or any official body will NEVER ask for your OTP.': 'OTP చెప్పమని అడగడం చాలా ప్రమాదకర సంకేతం — మీ బ్యాంక్ లేదా అధికారిక సంస్థ ఎప్పుడూ OTP అడగదు.',
    'Do NOT share your OTP with anyone — ever. Not even your bank will ask for it.': 'OTP ఎవరికీ చెప్పవద్దు — ఎప్పుడూ. మీ బ్యాంక్ కూడా అడగదు.',
    'Do NOT click any links in this message': 'ఈ సందేశంలోని ఏ లింక్‌నూ క్లిక్ చేయవద్దు',
    'Report at cybercrime.gov.in or call 1930 immediately': 'cybercrime.gov.in లో నివేదించండి లేదా వెంటనే 1930కు కాల్ చేయండి',
    "Your OTP is only for YOU — sharing it with anyone instantly gives them access to your account": 'OTP కేవలం మీకు మాత్రమే — దాన్ని ఎవరికైనా చెప్పడం వెంటనే మీ ఖాతాకు యాక్సెస్ ఇస్తుంది',
    'You have NOT won any prize — this message is completely fake. Delete it immediately.': 'మీరు ఏ బహుమతీ గెలవలేదు — ఈ సందేశం పూర్తిగా నకిలీది. వెంటనే తొలగించండి.',
    'Do NOT pay any fee to claim a prize — real prizes are always free': 'బహుమతి పొందడానికి ఏ ఫీజూ చెల్లించవద్దు — నిజమైన బహుమతులు ఎప్పుడూ ఉచితం',
    'Block the sender and do not respond': 'పంపినవారిని బ్లాక్ చేసి స్పందించవద్దు',
    'Call 1930 to report this — especially if you already shared any information': 'దీన్ని నివేదించడానికి 1930కు కాల్ చేయండి — ముఖ్యంగా ఇప్పటికే సమాచారం పంచుకుంటే',
    'You CANNOT win a lottery you never entered — this is always a scam': 'మీరు పాల్గొనని లాటరీలో గెలవడం అసాధ్యం — ఇది ఎప్పుడూ మోసమే',
    'Any prize that requires upfront payment is 100% a scam': 'ముందే చెల్లింపు అవసరమయ్యే ఏ బహుమతైనా 100% మోసమే',
    'Legitimate companies NEVER charge you to work for them.': 'నిజమైన కంపెనీలు మీ దగ్గర పని చేయడానికి ఎప్పుడూ డబ్బు తీసుకోవు.',
    'Do NOT pay any registration, training, joining, or verification fee': 'నమోదు, శిక్షణ, చేరడం లేదా ధృవీకరణ ఫీజు చెల్లించవద్దు',
    'Search the company name on Google with "scam" to find complaints from other victims': 'ఇతర బాధితుల ఫిర్యాదులు కనుగొనడానికి Google లో కంపెనీ పేరు + "scam" వెతకండి',
    'If you already paid money, call 1930 immediately to file a complaint': 'ఇప్పటికే డబ్బు చెల్లించినట్టయితే, వెంటనే 1930కు కాల్ చేసి ఫిర్యాదు నమోదు చేయండి',
    'Work from home jobs promising high salary with no experience are ALWAYS scams': 'అనుభవం లేకుండా అధిక వేతనం వాగ్దానం చేసే వర్క్ ఫ్రమ్ హోమ్ ఉద్యోగాలు ఎప్పుడూ మోసాలే',
    'Never share your Aadhaar, PAN card, or bank details for any online job application': 'ఏ ఆన్‌లైన్ ఉద్యోగ దరఖాస్తుకూ మీ ఆధార్, PAN కార్డు లేదా బ్యాంక్ వివరాలు చెప్పవద్దు',
    'Do NOT share any personal or financial information': 'వ్యక్తిగత లేదా ఆర్థిక సమాచారం ఏమీ చెప్పవద్దు',
    'Do not click any links': 'ఏ లింక్‌నూ క్లిక్ చేయవద్దు',
    'Report to 1930 if you feel threatened or already shared information': 'భయపడినట్టు అనిపిస్తే లేదా సమాచారం చెప్పినట్టయితే 1930కు నివేదించండి',
    'When in doubt, call 1930 — the cyber fraud helpline available 24/7': 'సందేహమైతే 1930కు కాల్ చేయండి — 24/7 అందుబాటులో ఉండే సైబర్ మోసం హెల్ప్‌లైన్',
    'Never share Aadhaar, PAN, OTP, or bank details over SMS or WhatsApp': 'SMS లేదా WhatsApp ద్వారా ఆధార్, PAN, OTP లేదా బ్యాంక్ వివరాలు ఎప్పుడూ చెప్పవద్దు',
    'Be very careful before taking any action.': 'ఏదైనా చర్య తీసుకునే ముందు చాలా జాగ్రత్తగా ఉండండి.',
  },
  Hindi: {
    'Safe': 'सुरक्षित', 'Suspicious': 'संदिग्ध', 'High Risk': 'उच्च जोखिम',
    'UPI Fraud': 'यूपीआई धोखाधड़ी', 'Job Scam': 'नौकरी धोखाधड़ी',
    'Lottery Scam': 'लॉटरी धोखाधड़ी', 'Phishing': 'फिशिंग', 'None': 'सुरक्षित',
    'This message appears safe. No fraud patterns were detected. The content is consistent with normal messages.': 'यह संदेश सुरक्षित लगता है। कोई धोखाधड़ी नहीं मिली।',
    'This message is safe to read and act on.': 'यह संदेश पढ़ना और उस पर कार्रवाई करना सुरक्षित है।',
    'Never share your OTP or bank PIN with anyone — not even bank employees.': 'OTP या बैंक PIN कभी किसी को न बताएं — बैंक कर्मचारियों को भी नहीं।',
    'Always verify transactions directly in your bank app.': 'हमेशा लेनदेन सीधे अपने बैंक ऐप में जांचें।',
    'Real banks never ask for your OTP or password over SMS.': 'असली बैंक कभी SMS के ज़रिए OTP या पासवर्ड नहीं मांगते।',
    "Save your bank's official helpline number to verify suspicious messages.": 'संदिग्ध संदेशों की जांच के लिए अपने बैंक का आधिकारिक हेल्पलाइन नंबर सेव करें।',
    'Scammers are tricking you into sending money or sharing your UPI PIN.': 'जालसाज आपको पैसे भेजने या UPI PIN शेयर करने के लिए धोखा दे रहे हैं।',
    'Block the sender immediately': 'भेजने वाले को तुरंत ब्लॉक करें',
    'Block the sender immediately and delete this message': 'भेजने वाले को तुरंत ब्लॉक करें और यह संदेश हटाएं',
    'Call your bank helpline right now and report this message': 'अभी अपने बैंक हेल्पलाइन को कॉल करें और यह संदेश रिपोर्ट करें',
    'Report cyber fraud: call 1930 or visit cybercrime.gov.in': 'साइबर धोखाधड़ी रिपोर्ट करें: 1930 पर कॉल करें या cybercrime.gov.in जाएं',
    'Sending money to "receive" money back is always a scam — no exceptions': 'पैसे वापस "पाने" के लिए पैसे भेजना हमेशा धोखाधड़ी है',
    'Your bank will NEVER ask you to send money or share your UPI PIN via SMS': 'आपका बैंक कभी SMS के ज़रिए पैसे भेजने या UPI PIN शेयर करने को नहीं कहेगा',
    'The message is trying to get your OTP or personal details.': 'यह संदेश आपका OTP या निजी जानकारी चुराने की कोशिश कर रहा है।',
    'Do NOT share your OTP with anyone — ever. Not even your bank will ask for it.': 'OTP कभी किसी को न दें — कभी भी नहीं। बैंक भी नहीं मांगता।',
    'Do NOT click any links in this message': 'इस संदेश के किसी भी लिंक पर क्लिक न करें',
    'Report at cybercrime.gov.in or call 1930 immediately': 'cybercrime.gov.in पर रिपोर्ट करें या तुरंत 1930 पर कॉल करें',
    "Your OTP is only for YOU — sharing it with anyone instantly gives them access to your account": 'OTP सिर्फ आपके लिए है — किसी को भी बताने पर वो तुरंत आपके खाते तक पहुंच जाते हैं',
    'You have NOT won any prize — this message is completely fake. Delete it immediately.': 'आपने कोई इनाम नहीं जीता — यह संदेश पूरी तरह नकली है। तुरंत डिलीट करें।',
    'Do NOT pay any fee to claim a prize — real prizes are always free': 'इनाम पाने के लिए कोई भी फीस न दें — असली इनाम हमेशा मुफ्त होते हैं',
    'Block the sender and do not respond': 'भेजने वाले को ब्लॉक करें और जवाब न दें',
    'Call 1930 to report this — especially if you already shared any information': '1930 पर कॉल करके रिपोर्ट करें — खासकर अगर आपने कोई जानकारी दे दी हो',
    'You CANNOT win a lottery you never entered — this is always a scam': 'जिस लॉटरी में हिस्सा नहीं लिया उसमें जीत नहीं सकते — यह हमेशा धोखाधड़ी है',
    'Any prize that requires upfront payment is 100% a scam': 'पहले भुगतान मांगने वाला हर इनाम 100% धोखाधड़ी है',
    'Legitimate companies NEVER charge you to work for them.': 'असली कंपनियां काम के लिए कभी पैसे नहीं लेतीं।',
    'Do NOT pay any registration, training, joining, or verification fee': 'कोई भी रजिस्ट्रेशन, ट्रेनिंग, ज्वाइनिंग या वेरिफिकेशन फीस न दें',
    'Search the company name on Google with "scam" to find complaints from other victims': 'अन्य पीड़ितों की शिकायत ढूंढने के लिए Google पर कंपनी नाम + "scam" खोजें',
    'If you already paid money, call 1930 immediately to file a complaint': 'अगर आपने पैसे दे दिए हैं, तो तुरंत 1930 पर कॉल करके शिकायत दर्ज करें',
    'Work from home jobs promising high salary with no experience are ALWAYS scams': 'बिना अनुभव के ज़्यादा तनख्वाह का वादा करने वाली घर से काम की नौकरियां हमेशा धोखाधड़ी हैं',
    'Never share your Aadhaar, PAN card, or bank details for any online job application': 'किसी भी ऑनलाइन नौकरी के लिए आधार, PAN कार्ड या बैंक विवरण कभी न दें',
    'Do NOT share any personal or financial information': 'कोई भी व्यक्तिगत या वित्तीय जानकारी साझा न करें',
    'Report to 1930 if you feel threatened or already shared information': 'अगर खतरा महसूस हो या जानकारी दे दी हो तो 1930 पर रिपोर्ट करें',
    'When in doubt, call 1930 — the cyber fraud helpline available 24/7': 'संदेह हो तो 1930 पर कॉल करें — 24/7 उपलब्ध साइबर धोखाधड़ी हेल्पलाइन',
    'Never share Aadhaar, PAN, OTP, or bank details over SMS or WhatsApp': 'SMS या WhatsApp पर आधार, PAN, OTP या बैंक विवरण कभी न दें',
    'Be very careful before taking any action.': 'कोई भी कदम उठाने से पहले बहुत सावधान रहें।',
  },
  Kannada: {
    'Safe': 'ಸುರಕ್ಷಿತ', 'Suspicious': 'ಸಂಶಯಾಸ್ಪದ', 'High Risk': 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
    'UPI Fraud': 'ಯುಪಿಐ ವಂಚನೆ', 'Job Scam': 'ಉದ್ಯೋಗ ಹಗರಣ',
    'Lottery Scam': 'ಲಾಟರಿ ಹಗರಣ', 'Phishing': 'ಫಿಶಿಂಗ್', 'None': 'ಸುರಕ್ಷಿತ',
    'This message appears safe. No fraud patterns were detected. The content is consistent with normal messages.': 'ಈ ಸಂದೇಶ ಸುರಕ್ಷಿತವಾಗಿದೆ. ಯಾವುದೇ ವಂಚನೆ ಕಂಡುಬಂದಿಲ್ಲ.',
    'This message is safe to read and act on.': 'ಈ ಸಂದೇಶವನ್ನು ಓದಲು ಮತ್ತು ಕ್ರಮ ತೆಗೆದುಕೊಳ್ಳಲು ಸುರಕ್ಷಿತ.',
    'Never share your OTP or bank PIN with anyone — not even bank employees.': 'OTP ಅಥವಾ ಬ್ಯಾಂಕ್ PIN ಯಾರಿಗೂ ಹೇಳಬೇಡಿ — ಬ್ಯಾಂಕ್ ಸಿಬ್ಬಂದಿಗೂ ಸಹ.',
    'Always verify transactions directly in your bank app.': 'ವ್ಯವಹಾರಗಳನ್ನು ನೇರವಾಗಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಅಪ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
    'Real banks never ask for your OTP or password over SMS.': 'ನಿಜವಾದ ಬ್ಯಾಂಕ್‌ಗಳು SMS ಮೂಲಕ OTP ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ.',
    'Block the sender immediately': 'ಕಳುಹಿಸಿದವರನ್ನು ತಕ್ಷಣ ಬ್ಲಾಕ್ ಮಾಡಿ',
    'Call your bank helpline right now and report this message': 'ಈಗಲೇ ಬ್ಯಾಂಕ್ ಸಹಾಯ ಸಾಲಿಗೆ ಕರೆ ಮಾಡಿ ಮತ್ತು ಈ ಸಂದೇಶ ವರದಿ ಮಾಡಿ',
    'Report cyber fraud: call 1930 or visit cybercrime.gov.in': 'ಸೈಬರ್ ವಂಚನೆ ವರದಿ ಮಾಡಿ: 1930 ಕರೆ ಮಾಡಿ ಅಥವಾ cybercrime.gov.in ಭೇಟಿ ನೀಡಿ',
    'Do NOT share your OTP with anyone — ever. Not even your bank will ask for it.': 'OTP ಯಾರಿಗೂ ಹೇಳಬೇಡಿ — ಎಂದಿಗೂ ಇಲ್ಲ. ಬ್ಯಾಂಕ್ ಕೂಡ ಕೇಳುವುದಿಲ್ಲ.',
    'Do NOT click any links in this message': 'ಈ ಸಂದೇಶದ ಯಾವ ಲಿಂಕ್ ಅನ್ನೂ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ',
    'You CANNOT win a lottery you never entered — this is always a scam': 'ನೀವು ಭಾಗವಹಿಸದ ಲಾಟರಿಯಲ್ಲಿ ಗೆಲ್ಲಲು ಸಾಧ್ಯವಿಲ್ಲ — ಇದು ಯಾವಾಗಲೂ ವಂಚನೆ',
    'Any prize that requires upfront payment is 100% a scam': 'ಮೊದಲು ಪಾವತಿ ಕೇಳುವ ಯಾವ ಬಹುಮಾನವೂ 100% ವಂಚನೆ',
    'Work from home jobs promising high salary with no experience are ALWAYS scams': 'ಅನುಭವವಿಲ್ಲದೆ ಹೆಚ್ಚಿನ ಸಂಬಳ ಭರವಸೆ ನೀಡುವ ಮನೆಯಿಂದ ಕೆಲಸ ಯಾವಾಗಲೂ ವಂಚನೆ',
    'When in doubt, call 1930 — the cyber fraud helpline available 24/7': 'ಸಂಶಯ ಬಂದರೆ 1930 ಕರೆ ಮಾಡಿ — 24/7 ಲಭ್ಯವಿರುವ ಸೈಬರ್ ವಂಚನೆ ಸಹಾಯ ಸಾಲು',
    'Never share Aadhaar, PAN, OTP, or bank details over SMS or WhatsApp': 'SMS ಅಥವಾ WhatsApp ನಲ್ಲಿ ಆಧಾರ್, PAN, OTP ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ಹಂಚಬೇಡಿ',
  },
};

export function translateContent(content, lang) {
  if (!lang || lang === 'English') return content;
  const map = TRANSLATIONS[lang];
  if (!map) return content;

  function translateString(str) {
    if (typeof str !== 'string') return str;
    if (map[str]) return map[str];
    let result = str;
    const keys = Object.keys(map).sort((a, b) => b.length - a.length);
    for (const key of keys) {
      if (result.includes(key)) result = result.split(key).join(map[key]);
    }
    return result;
  }

  if (Array.isArray(content)) return content.map(translateString);

  if (content !== null && typeof content === 'object') {
    const out = { ...content };
    if (typeof out.explanation   === 'string') out.explanation   = translateString(out.explanation);
    if (typeof out.riskLevel     === 'string') out.riskLevel     = map[out.riskLevel]  || out.riskLevel;
    if (typeof out.fraudType     === 'string') out.fraudType     = map[out.fraudType]  || out.fraudType;
    if (Array.isArray(out.whatToDoNow))    out.whatToDoNow    = out.whatToDoNow.map(translateString);
    if (Array.isArray(out.preventiveTips)) out.preventiveTips = out.preventiveTips.map(translateString);
    return out;
  }

  return translateString(content);
}