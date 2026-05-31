export type Language = 'en' | 'te' | 'hi';

interface Translations {
  tagline: string;
  subtitle: string;
  checkNow: string;
  pasteMessage: string;
  uploadScreenshot: string;
  voiceInput: string;
  helpline: string;
  helplineDesc: string;
  tips: string[];
  dos: string[];
  donts: string[];
}

export const translations: Record<Language, Translations> = {
  en: {
    tagline: 'Is this message safe?',
    subtitle: 'Paste any suspicious SMS, upload a screenshot or speak — get instant AI fraud analysis',
    checkNow: 'Check Now',
    pasteMessage: 'Paste suspicious message here...',
    uploadScreenshot: 'Upload Screenshot',
    voiceInput: 'Speak Now',
    helpline: '1930 Cybercrime Helpline',
    helplineDesc: 'Report cybercrime immediately. Free, 24/7.',
    tips: [
      'Never share your OTP, PIN or password with anyone',
      'Real banks never ask for KYC through SMS links',
      'If an offer seems too good to be true, it is a scam',
      'Always verify job offers before paying any fee',
    ],
    dos: [
      'Report scams to 1930 helpline',
      'Verify sender identity before clicking links',
      'Use official bank apps only',
      'Keep your phone software updated',
    ],
    donts: [
      'Don\'t share OTP with anyone',
      'Don\'t click unknown links',
      'Don\'t pay fees to claim prizes',
      'Don\'t trust urgent money requests',
    ],
  },
  te: {
    tagline: 'ఈ సందేశం సురక్షితమా?',
    subtitle: 'అనుమానాస్పద SMS పేస్ట్ చేయండి, స్క్రీన్‌షాట్ అప్‌లోడ్ చేయండి లేదా మాట్లాడండి — తక్షణ AI మోసం విశ్లేషణ పొందండి',
    checkNow: 'ఇప్పుడు తనిఖీ చేయండి',
    pasteMessage: 'అనుమానాస్పద సందేశాన్ని ఇక్కడ పేస్ట్ చేయండి...',
    uploadScreenshot: 'స్క్రీన్‌షాట్ అప్‌లోడ్ చేయండి',
    voiceInput: 'ఇప్పుడు మాట్లాడండి',
    helpline: '1930 సైబర్ క్రైమ్ హెల్ప్‌లైన్',
    helplineDesc: 'సైబర్ నేరాన్ని వెంటనే నివేదించండి. ఉచిత, 24/7.',
    tips: [
      'మీ OTP, PIN లేదా పాస్‌వర్డ్ ఎవరితోనూ పంచుకోకండి',
      'నిజమైన బ్యాంకులు SMS లింక్‌ల ద్వారా KYC అడగవు',
      'ఆఫర్ చాలా మంచిగా అనిపిస్తే, అది మోసం',
      'ఏదైనా ఫీజు చెల్లించే ముందు జాబ్ ఆఫర్‌లను ధృవీకరించండి',
    ],
    dos: [
      '1930 హెల్ప్‌లైన్‌కు మోసాలను నివేదించండి',
      'లింక్‌లపై క్లిక్ చేయడానికి ముందు పంపినవారి గుర్తింపును ధృవీకరించండి',
      'అధికారిక బ్యాంక్ యాప్‌లను మాత్రమే ఉపయోగించండి',
      'మీ ఫోన్ సాఫ్ట్‌వేర్‌ను అప్‌డేట్‌గా ఉంచుకోండి',
    ],
    donts: [
      'OTP ఎవరితోనూ పంచుకోకండి',
      'తెలియని లింక్‌లపై క్లిక్ చేయకండి',
      'బహుమతులు క్లెయిమ్ చేయడానికి ఫీజులు చెల్లించకండి',
      'అత్యవసర డబ్బు అభ్యర్థనలను నమ్మకండి',
    ],
  },
  hi: {
    tagline: 'क्या यह संदेश सुरक्षित है?',
    subtitle: 'कोई भी संदिग्ध SMS पेस्ट करें, स्क्रीनशॉट अपलोड करें या बोलें — तुरंत AI धोखाधड़ी विश्लेषण पाएं',
    checkNow: 'अभी जांचें',
    pasteMessage: 'संदिग्ध संदेश यहाँ पेस्ट करें...',
    uploadScreenshot: 'स्क्रीनशॉट अपलोड करें',
    voiceInput: 'अभी बोलें',
    helpline: '1930 साइबर क्राइम हेल्पलाइन',
    helplineDesc: 'तुरंत साइबर अपराध की रिपोर्ट करें। मुफ्त, 24/7।',
    tips: [
      'अपना OTP, PIN या पासवर्ड किसी से भी साझा न करें',
      'असली बैंक SMS लिंक के माध्यम से KYC नहीं मांगते',
      'अगर कोई ऑफर बहुत अच्छा लगे, तो यह धोखाधड़ी है',
      'कोई भी फीस चुकाने से पहले नौकरी के प्रस्तावों को सत्यापित करें',
    ],
    dos: [
      '1930 हेल्पलाइन पर धोखाधड़ी की रिपोर्ट करें',
      'लिंक पर क्लिक करने से पहले प्रेषक की पहचान सत्यापित करें',
      'केवल आधिकारिक बैंक ऐप्स का उपयोग करें',
      'अपना फोन सॉफ्टवेयर अपडेट रखें',
    ],
    donts: [
      'OTP किसी से भी साझा न करें',
      'अज्ञात लिंक पर क्लिक न करें',
      'पुरस्कार पाने के लिए फीस न चुकाएं',
      'जरूरी पैसों की मांग पर भरोसा न करें',
    ],
  },
};
