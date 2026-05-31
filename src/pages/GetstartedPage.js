import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LANGS = [
  { key:'English', flag:'🇬🇧', short:'EN' },
  { key:'Telugu',  flag:'🇮🇳', short:'TE' },
  { key:'Hindi',   flag:'🇮🇳', short:'HI' },
  { key:'Kannada', flag:'🇮🇳', short:'KN' },
];

const UI = {
  English: {
    helpline:'Cyber Crime Helpline', signIn:'Sign In →',
    heroLine1:['Every ','Scam ','Message '], heroLine2:'Exposed Instantly.',
    heroPara:'ScamShield uses AI to detect UPI fraud, phishing, fake jobs & lottery scams — ',
    heroLangs:'Telugu, Hindi & Kannada', heroSuffix:'. Built for every Indian.',
    ctaPrimary:'Get Started Free ', ctaDash:'📊 Live Dashboard', scrollLabel:'scroll',
    offerLabel:'What we offer', offerH2a:'Built for real India.', offerH2b:'Built for everyone.',
    offerSub:'Every feature is designed to make fraud detection accessible — no technical knowledge required.',
    exploreLabel:'Explore feature', scamLabel:'Scam types we detect',
    ctaReadyH:'Ready to stay safe online?',
    ctaReadyP:'Join thousands of Indians using ScamShield to detect and stop fraud — completely free.',
    ctaStart:'Start Checking Now →',
    stats:[{n:'1,000+',l:'Scams Detected'},{n:'97%',l:'Accuracy Rate'},{n:'4',l:'Languages'}],
    features:[
      {icon:'📱',title:'SMS Analysis',desc:'Paste any suspicious SMS and get an instant AI-powered risk score with red-highlighted danger keywords and plain-language explanation.'},
      {icon:'📸',title:'Screenshot OCR',desc:'Upload a screenshot of any suspicious message — ScamShield reads, extracts and analyses the text automatically using Tesseract OCR.'},
      {icon:'🎤',title:'Voice Input',desc:'Speak your message in Telugu, Hindi or English — the Web Speech API captures and converts your voice to text for instant analysis.'},
      {icon:'🌐',title:'Regional Languages',desc:'Full Telugu, Hindi & Kannada language support built specifically for rural Indian citizens who may have low digital literacy.'},
      {icon:'📊',title:'Live Dashboard',desc:'View real-time scam statistics, fraud type breakdowns, and the latest flagged messages collected from users across India.'},
      {icon:'🔗',title:'Shareable Cards',desc:'Generate a safety awareness card with your analysis result and share it instantly with family via WhatsApp in one tap.'},
    ],
    scams:[{icon:'💳',label:'UPI Fraud'},{icon:'🎰',label:'Lottery Scam'},{icon:'💼',label:'Job Scam'},{icon:'🎣',label:'Phishing'},{icon:'📋',label:'Fake KYC'},{icon:'📞',label:'OTP Theft'}],
  },
  Telugu: {
    helpline:'సైబర్ క్రైమ్ హెల్ప్‌లైన్', signIn:'సైన్ ఇన్ →',
    heroLine1:['ప్రతి ','స్కామ్ ','సందేశం '], heroLine2:'తక్షణమే బయటపడుతుంది.',
    heroPara:'ScamShield AI ని ఉపయోగించి UPI మోసం, ఫిషింగ్, నకిలీ ఉద్యోగాలు & లాటరీ స్కాములను గుర్తిస్తుంది — ',
    heroLangs:'తెలుగు, హిందీ & కన్నడలో', heroSuffix:'. ప్రతి భారతీయుడి కోసం నిర్మించబడింది.',
    ctaPrimary:'ఉచితంగా ప్రారంభించండి ', ctaDash:'📊 లైవ్ డాష్‌బోర్డ్', scrollLabel:'స్క్రోల్',
    offerLabel:'మేము అందించేది', offerH2a:'నిజమైన భారత్ కోసం నిర్మించబడింది.', offerH2b:'అందరి కోసం నిర్మించబడింది.',
    offerSub:'ప్రతి ఫీచర్ మోసం గుర్తింపును అందరికీ అందుబాటులో ఉంచడానికి రూపొందించబడింది — సాంకేతిక జ్ఞానం అవసరం లేదు.',
    exploreLabel:'లక్షణాన్ని అన్వేషించండి', scamLabel:'మేము గుర్తించే స్కామ్ రకాలు',
    ctaReadyH:'ఆన్‌లైన్‌లో సురక్షితంగా ఉండటానికి సిద్ధంగా ఉన్నారా?',
    ctaReadyP:'మోసాన్ని గుర్తించి ఆపడానికి ScamShield ఉపయోగిస్తున్న వేలాది మంది భారతీయులతో చేరండి — పూర్తిగా ఉచితం.',
    ctaStart:'ఇప్పుడే తనిఖీ ప్రారంభించండి →',
    stats:[{n:'1,000+',l:'స్కాములు గుర్తించబడ్డాయి'},{n:'97%',l:'ఖచ్చితత్వ రేటు'},{n:'4',l:'భాషలు'}],
    features:[
      {icon:'📱',title:'SMS విశ్లేషణ',desc:'అనుమానాస్పద SMS పేస్ట్ చేయండి — AI ఆధారిత రిస్క్ స్కోర్ మరియు ప్రమాదకర కీవర్డ్‌లు హైలైట్ చేయబడతాయి.'},
      {icon:'📸',title:'స్క్రీన్‌షాట్ OCR',desc:'అనుమానాస్పద సందేశం యొక్క స్క్రీన్‌షాట్ అప్‌లోడ్ చేయండి — ScamShield Tesseract OCR ఉపయోగించి టెక్స్ట్ స్వయంచాలకంగా చదువుతుంది.'},
      {icon:'🎤',title:'వాయిస్ ఇన్‌పుట్',desc:'తెలుగు, హిందీ లేదా ఇంగ్లీషులో మీ సందేశాన్ని మాట్లాడండి — Web Speech API మీ వాయిస్‌ని టెక్స్ట్‌కి మారుస్తుంది.'},
      {icon:'🌐',title:'ప్రాంతీయ భాషలు',desc:'తెలుగు, హిందీ & కన్నడ భాషల్లో పూర్తి మద్దతు — డిజిటల్ అక్షరాస్యత తక్కువగా ఉన్న గ్రామీణ భారతీయుల కోసం.'},
      {icon:'📊',title:'లైవ్ డాష్‌బోర్డ్',desc:'రియల్-టైమ్ స్కామ్ గణాంకాలు, మోసం రకాల విభజన మరియు తాజా ఫ్లాగ్ చేయబడిన సందేశాలు చూడండి.'},
      {icon:'🔗',title:'షేర్ చేయదగిన కార్డులు',desc:'మీ విశ్లేషణ ఫలితంతో సురక్షత అవగాహన కార్డ్ తయారు చేసి WhatsApp ద్వారా కుటుంబంతో పంచుకోండి.'},
    ],
    scams:[{icon:'💳',label:'యూపీఐ మోసం'},{icon:'🎰',label:'లాటరీ స్కామ్'},{icon:'💼',label:'ఉద్యోగ మోసం'},{icon:'🎣',label:'ఫిషింగ్'},{icon:'📋',label:'నకిలీ KYC'},{icon:'📞',label:'OTP దొంగతనం'}],
  },
  Hindi: {
    helpline:'साइबर क्राइम हेल्पलाइन', signIn:'साइन इन →',
    heroLine1:['हर ','स्कैम ','संदेश '], heroLine2:'तुरंत उजागर होता है।',
    heroPara:'ScamShield AI का उपयोग करके UPI धोखाधड़ी, फिशिंग, नकली नौकरियाँ और लॉटरी स्कैम पकड़ता है — ',
    heroLangs:'तेलुगु, हिंदी और कन्नड़ में', heroSuffix:'। हर भारतीय के लिए बना।',
    ctaPrimary:'मुफ्त में शुरू करें ', ctaDash:'📊 लाइव डैशबोर्ड', scrollLabel:'स्क्रॉल',
    offerLabel:'हम क्या देते हैं', offerH2a:'असली भारत के लिए बना।', offerH2b:'सबके लिए बना।',
    offerSub:'हर फीचर इस तरह बनाया गया है कि धोखाधड़ी की पहचान सबके लिए आसान हो — कोई तकनीकी ज्ञान ज़रूरी नहीं।',
    exploreLabel:'फीचर देखें', scamLabel:'हम जो स्कैम पकड़ते हैं',
    ctaReadyH:'ऑनलाइन सुरक्षित रहने के लिए तैयार हैं?',
    ctaReadyP:'हजारों भारतीयों के साथ जुड़ें जो ScamShield से धोखाधड़ी पकड़ते हैं — पूरी तरह मुफ्त।',
    ctaStart:'अभी जाँच शुरू करें →',
    stats:[{n:'1,000+',l:'स्कैम पकड़े गए'},{n:'97%',l:'सटीकता दर'},{n:'4',l:'भाषाएँ'}],
    features:[
      {icon:'📱',title:'SMS विश्लेषण',desc:'कोई भी संदिग्ध SMS पेस्ट करें — AI-आधारित रिस्क स्कोर और खतरनाक कीवर्ड तुरंत हाइलाइट होते हैं।'},
      {icon:'📸',title:'स्क्रीनशॉट OCR',desc:'संदिग्ध संदेश का स्क्रीनशॉट अपलोड करें — ScamShield Tesseract OCR से टेक्स्ट अपने आप पढ़ता है।'},
      {icon:'🎤',title:'वॉयस इनपुट',desc:'तेलुगु, हिंदी या अंग्रेज़ी में बोलें — Web Speech API आपकी आवाज़ को टेक्स्ट में बदल देता है।'},
      {icon:'🌐',title:'क्षेत्रीय भाषाएँ',desc:'तेलुगु, हिंदी और कन्नड़ में पूर्ण समर्थन — कम डिजिटल साक्षरता वाले ग्रामीण भारतीयों के लिए।'},
      {icon:'📊',title:'लाइव डैशबोर्ड',desc:'रियल-टाइम स्कैम आँकड़े, धोखाधड़ी के प्रकार और नवीनतम फ्लैग किए गए संदेश देखें।'},
      {icon:'🔗',title:'शेयर करने योग्य कार्ड',desc:'अपने विश्लेषण परिणाम के साथ सुरक्षा जागरूकता कार्ड बनाएं और WhatsApp से तुरंत परिवार को भेजें।'},
    ],
    scams:[{icon:'💳',label:'यूपीआई धोखाधड़ी'},{icon:'🎰',label:'लॉटरी स्कैम'},{icon:'💼',label:'नौकरी धोखाधड़ी'},{icon:'🎣',label:'फिशिंग'},{icon:'📋',label:'नकली KYC'},{icon:'📞',label:'OTP चोरी'}],
  },
  Kannada: {
    helpline:'ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯ ವಾಣಿ', signIn:'ಸೈನ್ ಇನ್ →',
    heroLine1:['ಪ್ರತಿ ','ಹಗರಣ ','ಸಂದೇಶ '], heroLine2:'ತಕ್ಷಣ ಬಯಲಾಗುತ್ತದೆ.',
    heroPara:'ScamShield AI ಬಳಸಿ UPI ವಂಚನೆ, ಫಿಶಿಂಗ್, ನಕಲಿ ಉದ್ಯೋಗಗಳು ಮತ್ತು ಲಾಟರಿ ಹಗರಣಗಳನ್ನು ಪತ್ತೆ ಮಾಡುತ್ತದೆ — ',
    heroLangs:'ತೆಲುಗು, ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ', heroSuffix:'. ಪ್ರತಿ ಭಾರತೀಯನಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.',
    ctaPrimary:'ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ ', ctaDash:'📊 ಲೈವ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', scrollLabel:'ಸ್ಕ್ರೋಲ್',
    offerLabel:'ನಾವು ನೀಡುವುದು', offerH2a:'ನಿಜವಾದ ಭಾರತಕ್ಕಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.', offerH2b:'ಎಲ್ಲರಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.',
    offerSub:'ಪ್ರತಿ ವೈಶಿಷ್ಟ್ಯವನ್ನು ಮೋಸ ಪತ್ತೆಯನ್ನು ಎಲ್ಲರಿಗೂ ಸುಲಭಗೊಳಿಸಲು ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ — ತಾಂತ್ರಿಕ ಜ್ಞಾನ ಅಗತ್ಯವಿಲ್ಲ.',
    exploreLabel:'ವೈಶಿಷ್ಟ್ಯ ಅನ್ವೇಷಿಸಿ', scamLabel:'ನಾವು ಪತ್ತೆ ಮಾಡುವ ಹಗರಣ ಪ್ರಕಾರಗಳು',
    ctaReadyH:'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿರಲು ಸಿದ್ಧರಿದ್ದೀರಾ?',
    ctaReadyP:'ವಂಚನೆ ಪತ್ತೆ ಮಾಡಲು ScamShield ಬಳಸುತ್ತಿರುವ ಸಾವಿರಾರು ಭಾರತೀಯರೊಂದಿಗೆ ಸೇರಿ — ಸಂಪೂರ್ಣ ಉಚಿತ.',
    ctaStart:'ಈಗ ಪರಿಶೀಲನೆ ಪ್ರಾರಂಭಿಸಿ →',
    stats:[{n:'1,000+',l:'ಹಗರಣಗಳು ಪತ್ತೆಯಾದವು'},{n:'97%',l:'ನಿಖರತೆ ದರ'},{n:'4',l:'ಭಾಷೆಗಳು'}],
    features:[
      {icon:'📱',title:'SMS ವಿಶ್ಲೇಷಣೆ',desc:'ಯಾವುದಾದರೂ ಅನುಮಾನಾಸ್ಪದ SMS ಅಂಟಿಸಿ — AI ಆಧಾರಿತ ರಿಸ್ಕ್ ಸ್ಕೋರ್ ಮತ್ತು ಅಪಾಯಕಾರಿ ಕೀವರ್ಡ್‌ಗಳು ಹೈಲೈಟ್ ಆಗುತ್ತವೆ.'},
      {icon:'📸',title:'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ OCR',desc:'ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶದ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ScamShield Tesseract OCR ಬಳಸಿ ಪಠ್ಯ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಓದುತ್ತದೆ.'},
      {icon:'🎤',title:'ವಾಯ್ಸ್ ಇನ್‌ಪುಟ್',desc:'ತೆಲುಗು, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ — Web Speech API ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸುತ್ತದೆ.'},
      {icon:'🌐',title:'ಪ್ರಾದೇಶಿಕ ಭಾಷೆಗಳು',desc:'ತೆಲುಗು, ಹಿಂದಿ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ಸಂಪೂರ್ಣ ಬೆಂಬಲ — ಕಡಿಮೆ ಡಿಜಿಟಲ್ ಸಾಕ್ಷರತೆ ಇರುವ ಗ್ರಾಮೀಣ ಭಾರತೀಯರಿಗಾಗಿ.'},
      {icon:'📊',title:'ಲೈವ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',desc:'ರಿಯಲ್-ಟೈಮ್ ಹಗರಣ ಅಂಕಿ ಅಂಶಗಳು, ವಂಚನೆ ಪ್ರಕಾರ ವಿಭಜನೆ ಮತ್ತು ತಾಜಾ ಫ್ಲಾಗ್ ಮಾಡಿದ ಸಂದೇಶಗಳನ್ನು ನೋಡಿ.'},
      {icon:'🔗',title:'ಹಂಚಿಕೊಳ್ಳಬಹುದಾದ ಕಾರ್ಡ್‌ಗಳು',desc:'ನಿಮ್ಮ ವಿಶ್ಲೇಷಣೆ ಫಲಿತಾಂಶದೊಂದಿಗೆ ಸುರಕ್ಷತಾ ಜಾಗೃತಿ ಕಾರ್ಡ್ ತಯಾರಿಸಿ ಮತ್ತು WhatsApp ಮೂಲಕ ಕುಟುಂಬಕ್ಕೆ ಕಳುಹಿಸಿ.'},
    ],
    scams:[{icon:'💳',label:'ಯುಪಿಐ ವಂಚನೆ'},{icon:'🎰',label:'ಲಾಟರಿ ಹಗರಣ'},{icon:'💼',label:'ಉದ್ಯೋಗ ವಂಚನೆ'},{icon:'🎣',label:'ಫಿಶಿಂಗ್'},{icon:'📋',label:'ನಕಲಿ KYC'},{icon:'📞',label:'OTP ಕಳ್ಳತನ'}],
  },
};

const FEAT_COLORS = [
  {color1:'#818CF8',color2:'#C084FC'},{color1:'#34D399',color2:'#818CF8'},
  {color1:'#C084FC',color2:'#F472B6'},{color1:'#F472B6',color2:'#FB923C'},
  {color1:'#60A5FA',color2:'#34D399'},{color1:'#FB923C',color2:'#FBBF24'},
];
const FEAT_DELAYS = [0.05,0.12,0.19,0.26,0.33,0.40];
const SCAM_COLORS = [
  {c1:'#F87171',c2:'#FB923C'},{c1:'#FB923C',c2:'#FBBF24'},
  {c1:'#A3E635',c2:'#34D399'},{c1:'#C084FC',c2:'#818CF8'},
  {c1:'#60A5FA',c2:'#34D399'},{c1:'#F472B6',c2:'#C084FC'},
];

function ParticleCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const pts = Array.from({length:60}, () => ({
      x:Math.random()*canvas.width, y:Math.random()*canvas.height,
      vx:(Math.random()-0.5)*0.25, vy:(Math.random()-0.5)*0.25,
      r:Math.random()*1.5+0.4,
      c:['99,102,241','168,85,247','52,211,153'][Math.floor(Math.random()*3)],
    }));
    let raf;
    const tick = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      pts.forEach(p => {
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>canvas.width) p.vx*=-1;
        if(p.y<0||p.y>canvas.height) p.vy*=-1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.c},0.45)`; ctx.fill();
      });
      for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.hypot(dx,dy);
        if(d<110){ ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.strokeStyle=`rgba(99,102,241,${0.06*(1-d/110)})`; ctx.lineWidth=0.5; ctx.stroke(); }
      }
      raf=requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize',resize); };
  },[]);
  return <canvas ref={ref} style={{position:'fixed',inset:0,zIndex:0,pointerEvents:'none'}} />;
}

const THREATS = ['🔴 UPI Double-Money Fraud','🟠 Fake KYC Alert','🔴 Lottery Prize Scam','🟠 TRAI SIM Block Threat','🔴 Fake IT Refund Link','🟡 Job Registration Fee Scam','🔴 OTP Theft Attempt','🟠 Bank Freeze Scam','🔴 Phishing SMS Detected'];
function Ticker() {
  return (
    <div style={{overflow:'hidden',width:'100%',padding:'12px 0'}}>
      <div style={{display:'flex',gap:64,animation:'ticker 30s linear infinite',whiteSpace:'nowrap'}}>
        {[...THREATS,...THREATS,...THREATS].map((t,i) => (
          <span key={i} style={{fontSize:12,fontFamily:'monospace',color:'#4B5563',letterSpacing:0.8}}>{t}</span>
        ))}
      </div>
    </div>
  );
}

function FCard({icon,title,desc,color1,color2,delay,exploreLabel}) {
  const [hov,setHov]=useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{borderRadius:24,padding:'36px 32px 32px',minHeight:280,display:'flex',flexDirection:'column',position:'relative',overflow:'hidden',cursor:'default',animation:`fadeUp 0.65s ease ${delay}s both`,transition:'transform 0.3s cubic-bezier(.22,1,.36,1),box-shadow 0.3s ease,border-color 0.3s ease',transform:hov?'translateY(-10px)':'translateY(0)',background:hov?`linear-gradient(145deg,${color1}22 0%,${color2}14 50%,rgba(12,12,28,0.95) 100%)`:'linear-gradient(145deg,rgba(255,255,255,0.05) 0%,rgba(255,255,255,0.02) 50%,rgba(10,10,22,0.9) 100%)',border:hov?`1px solid ${color1}60`:'1px solid rgba(255,255,255,0.09)',boxShadow:hov?`0 30px 70px ${color1}25,0 0 0 1px ${color1}20,inset 0 1px 0 rgba(255,255,255,0.1)`:'0 4px 30px rgba(0,0,0,0.4),inset 0 1px 0 rgba(255,255,255,0.04)'}}>
      <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${color1},${color2})`,opacity:hov?1:0.4,transition:'opacity 0.3s',borderRadius:'24px 24px 0 0'}} />
      <div style={{position:'absolute',top:-30,left:-30,width:160,height:160,borderRadius:'50%',background:`radial-gradient(circle,${color1}18 0%,transparent 70%)`,pointerEvents:'none',opacity:hov?1:0,transition:'opacity 0.4s'}} />
      <div style={{width:62,height:62,borderRadius:18,marginBottom:22,flexShrink:0,background:hov?`linear-gradient(135deg,${color1}40 0%,${color2}28 100%)`:`linear-gradient(135deg,${color1}20 0%,${color2}12 100%)`,border:hov?`1px solid ${color1}55`:`1px solid ${color1}28`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,boxShadow:hov?`0 8px 28px ${color1}35`:'none',transition:'all 0.3s'}}>{icon}</div>
      <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:20,marginBottom:12,lineHeight:1.2,color:hov?color1:'#E2E8F0',transition:'color 0.3s',letterSpacing:-0.3}}>{title}</div>
      <div style={{fontSize:14,color:hov?'#94A3B8':'#64748B',lineHeight:1.75,flex:1,transition:'color 0.3s'}}>{desc}</div>
      <div style={{marginTop:24,display:'flex',alignItems:'center',gap:6,color:color1,fontSize:13,fontWeight:700,letterSpacing:0.5,opacity:hov?1:0,transform:hov?'translateX(0)':'translateX(-10px)',transition:'opacity 0.3s,transform 0.3s'}}>
        {exploreLabel} <span style={{fontSize:17}}>→</span>
      </div>
    </div>
  );
}

function SPill({icon,label,c1,c2}) {
  const [hov,setHov]=useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{display:'flex',alignItems:'center',gap:8,padding:'11px 22px',borderRadius:999,background:hov?`linear-gradient(90deg,${c1}30,${c2}20)`:`linear-gradient(90deg,${c1}12,${c2}08)`,border:`1px solid ${hov?c1+'55':c1+'25'}`,color:hov?'#F1F5F9':c1,fontSize:14,fontWeight:700,transition:'all 0.22s ease',boxShadow:hov?`0 6px 24px ${c1}28`:'none',cursor:'default'}}>
      <span style={{fontSize:18}}>{icon}</span><span>{label}</span>
    </div>
  );
}

function StatBox({n,l,c1,i}) {
  return (
    <div style={{padding:'36px 16px',textAlign:'center',borderRight:i<2?'1px solid rgba(255,255,255,0.06)':'none'}}>
      <div style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:'clamp(32px,4vw,48px)',letterSpacing:-1.5,color:c1,marginBottom:8}}>{n}</div>
      <div style={{fontSize:12,color:'#475569',letterSpacing:1.5,textTransform:'uppercase',fontWeight:700}}>{l}</div>
    </div>
  );
}

export default function GetstartedPage() {
  const navigate = useNavigate();
  const [lang, setLang] = useState('English');
  const ui = UI[lang];
  const STAT_COLORS = ['#818CF8','#C084FC','#34D399'];

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(160deg,#06070F 0%,#0A0C1C 40%,#080A18 75%,#05060E 100%)',color:'#F1F5F9',fontFamily:"'DM Sans',sans-serif",position:'relative',overflowX:'hidden'}}>
      <ParticleCanvas />
      <div style={{position:'fixed',top:'-18%',left:'-12%',width:700,height:700,borderRadius:'50%',background:'radial-gradient(circle,rgba(99,102,241,0.13) 0%,transparent 68%)',pointerEvents:'none',zIndex:0,animation:'orbFloat 11s ease-in-out infinite'}} />
      <div style={{position:'fixed',bottom:'-22%',right:'-10%',width:800,height:800,borderRadius:'50%',background:'radial-gradient(circle,rgba(168,85,247,0.11) 0%,transparent 68%)',pointerEvents:'none',zIndex:0,animation:'orbFloat 14s ease-in-out infinite reverse'}} />
      <div style={{position:'fixed',top:'40%',right:'8%',width:380,height:380,borderRadius:'50%',background:'radial-gradient(circle,rgba(52,211,153,0.07) 0%,transparent 70%)',pointerEvents:'none',zIndex:0,animation:'orbFloat 18s ease-in-out infinite 5s'}} />

      {/* NAVBAR */}
      <nav style={{position:'sticky',top:0,zIndex:50,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 48px',height:70,background:'rgba(6,7,15,0.88)',backdropFilter:'blur(22px)',borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div style={{width:40,height:40,borderRadius:12,background:'linear-gradient(135deg,#818CF8,#C084FC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,boxShadow:'0 0 28px rgba(129,140,248,0.55)'}}>🛡️</div>
          <span style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:22,letterSpacing:-0.8,color:'#F1F5F9'}}>ScamShield</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          {/* Language switcher */}
          <div style={{display:'flex',gap:3,background:'rgba(255,255,255,0.06)',borderRadius:10,padding:3}}>
            {LANGS.map(l => (
              <button key={l.key} onClick={()=>setLang(l.key)}
                style={{padding:'6px 11px',borderRadius:7,fontSize:11,fontWeight:700,cursor:'pointer',border:'none',transition:'all 0.2s',background:lang===l.key?'linear-gradient(135deg,#818CF8,#C084FC)':'transparent',color:lang===l.key?'#fff':'#64748b'}}>
                {l.flag} {l.short}
              </button>
            ))}
          </div>
          <a href="tel:1930" style={{display:'flex',alignItems:'center',gap:7,padding:'7px 18px',borderRadius:999,background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.3)',color:'#FCA5A5',fontSize:12.5,fontWeight:700,textDecoration:'none',letterSpacing:0.5}}>
            <span style={{width:7,height:7,borderRadius:'50%',background:'#EF4444',display:'inline-block',animation:'blink 1.6s infinite'}} />
            1930
          </a>
          <button onClick={()=>navigate('/login')}
            style={{padding:'10px 26px',borderRadius:12,cursor:'pointer',background:'linear-gradient(135deg,#818CF8,#C084FC)',border:'none',color:'#06070F',fontFamily:"'DM Sans',sans-serif",fontWeight:800,fontSize:14,boxShadow:'0 0 24px rgba(129,140,248,0.4)',transition:'all 0.22s'}}
            onMouseEnter={e=>{e.currentTarget.style.transform='scale(1.04)';e.currentTarget.style.boxShadow='0 0 40px rgba(129,140,248,0.6)';}}
            onMouseLeave={e=>{e.currentTarget.style.transform='scale(1)';e.currentTarget.style.boxShadow='0 0 24px rgba(129,140,248,0.4)';}}
          >{ui.signIn}</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{position:'relative',zIndex:1,padding:'110px 24px 60px',textAlign:'center'}}>
        <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:900,lineHeight:1.12,fontSize:'clamp(22px,3.8vw,46px)',letterSpacing:-1.5,marginBottom:28,animation:'fadeUp 0.6s ease both'}}>
          <span style={{display:'block',marginBottom:4,color:'#F1F5F9'}}>
            {ui.heroLine1.map((w,i)=>(
              <span key={i} style={{display:'inline-block',animation:`colorCycle 4s ease-in-out infinite ${i*0.6}s`}}>{w}</span>
            ))}
          </span>
          <span style={{display:'block',background:'linear-gradient(90deg,#34D399 0%,#60A5FA 35%,#34D399 65%,#A3E635 100%)',backgroundSize:'250%',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',animation:'shimmer 4s linear infinite',letterSpacing:-1.5}}>
            {ui.heroLine2}
          </span>
        </h1>
        <p style={{color:'#64748B',fontSize:'clamp(16px,2.2vw,20px)',maxWidth:580,margin:'0 auto 56px',lineHeight:1.8,animation:'fadeUp 0.6s ease 0.12s both'}}>
          {ui.heroPara}<span style={{color:'#A5B4FC',fontWeight:700}}>{ui.heroLangs}</span>{ui.heroSuffix}
        </p>
        <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap',animation:'fadeUp 0.6s ease 0.22s both'}}>
          <button onClick={()=>navigate('/login')}
            style={{padding:'18px 48px',borderRadius:16,border:'none',cursor:'pointer',background:'linear-gradient(135deg,#818CF8 0%,#C084FC 55%,#F472B6 100%)',color:'#06070F',fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:17,letterSpacing:-0.4,boxShadow:'0 0 60px rgba(129,140,248,0.38),0 0 120px rgba(192,132,252,0.2)',display:'flex',alignItems:'center',gap:10,transition:'all 0.22s'}}
            onMouseEnter={e=>{e.currentTarget.style.transform='scale(1.06)';}}
            onMouseLeave={e=>{e.currentTarget.style.transform='scale(1)';}}
          >{ui.ctaPrimary}<span style={{fontSize:22}}>→</span></button>
          <button onClick={()=>navigate('/dashboard')}
            style={{padding:'18px 38px',borderRadius:16,cursor:'pointer',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.12)',color:'#94A3B8',fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:16,transition:'all 0.22s'}}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(129,140,248,0.1)';e.currentTarget.style.color='#A5B4FC';}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.04)';e.currentTarget.style.color='#94A3B8';}}
          >{ui.ctaDash}</button>
        </div>
        <div style={{marginTop:64,animation:'fadeUp 0.6s ease 0.45s both'}}>
          <div style={{fontSize:11,color:'#1E293B',letterSpacing:3,textTransform:'uppercase',fontWeight:700,marginBottom:10}}>{ui.scrollLabel}</div>
          <div style={{display:'flex',justifyContent:'center'}}>
            <div style={{width:1.5,height:44,background:'linear-gradient(180deg,rgba(129,140,248,0.7),transparent)',animation:'scrollLine 2s ease-in-out infinite'}} />
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div style={{position:'relative',zIndex:1,borderTop:'1px solid rgba(255,255,255,0.04)',borderBottom:'1px solid rgba(255,255,255,0.04)',background:'rgba(239,68,68,0.04)'}}>
        <Ticker />
      </div>

      {/* STATS */}
      <section style={{position:'relative',zIndex:1,maxWidth:820,margin:'64px auto 0',padding:'0 28px'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',borderRadius:24,overflow:'hidden',border:'1px solid rgba(129,140,248,0.18)',background:'linear-gradient(145deg,rgba(129,140,248,0.07),rgba(192,132,252,0.04),rgba(8,10,20,0.85))',backdropFilter:'blur(22px)',boxShadow:'0 24px 70px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.07)',animation:'fadeUp 0.7s ease 0.3s both'}}>
          {ui.stats.map((s,i)=><StatBox key={i} n={s.n} l={s.l} c1={STAT_COLORS[i]} i={i} />)}
        </div>
      </section>

      {/* FEATURES */}
      <section style={{position:'relative',zIndex:1,margin:'88px 0 0',padding:'0 40px'}}>
        <div style={{textAlign:'center',marginBottom:56}}>
          <p style={{fontSize:11.5,fontWeight:800,letterSpacing:4,color:'#312E81',textTransform:'uppercase',marginBottom:16}}>{ui.offerLabel}</p>
          <h2 style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:'clamp(26px,4.5vw,46px)',letterSpacing:-1.5,color:'#F1F5F9',marginBottom:16,lineHeight:1.1}}>
            {ui.offerH2a}<br/><span style={{color:'#818CF8'}}>{ui.offerH2b}</span>
          </h2>
          <p style={{color:'#475569',fontSize:15.5,maxWidth:500,margin:'0 auto',lineHeight:1.75}}>{ui.offerSub}</p>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:24,maxWidth:1240,margin:'0 auto'}}>
          {ui.features.map((f,i)=>(
            <FCard key={i} icon={f.icon} title={f.title} desc={f.desc}
              color1={FEAT_COLORS[i].color1} color2={FEAT_COLORS[i].color2}
              delay={FEAT_DELAYS[i]} exploreLabel={ui.exploreLabel} />
          ))}
        </div>
      </section>

      {/* SCAM TYPES */}
      <section style={{position:'relative',zIndex:1,maxWidth:820,margin:'88px auto 0',padding:'0 28px'}}>
        <p style={{textAlign:'center',fontSize:11.5,fontWeight:800,letterSpacing:4,color:'#312E81',textTransform:'uppercase',marginBottom:32}}>{ui.scamLabel}</p>
        <div style={{display:'flex',flexWrap:'wrap',gap:12,justifyContent:'center'}}>
          {ui.scams.map((s,i)=><SPill key={i} icon={s.icon} label={s.label} c1={SCAM_COLORS[i].c1} c2={SCAM_COLORS[i].c2} />)}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section style={{position:'relative',zIndex:1,maxWidth:960,margin:'88px auto 0',padding:'0 28px 130px'}}>
        <div style={{padding:'72px 56px',borderRadius:32,background:'linear-gradient(145deg,rgba(129,140,248,0.1),rgba(192,132,252,0.07),rgba(244,114,182,0.05))',border:'1px solid rgba(129,140,248,0.22)',textAlign:'center',backdropFilter:'blur(24px)',boxShadow:'0 0 120px rgba(129,140,248,0.1),inset 0 1px 0 rgba(255,255,255,0.07)',position:'relative',overflow:'hidden'}}>
          <div style={{position:'absolute',top:-80,right:-80,width:280,height:280,borderRadius:'50%',background:'radial-gradient(circle,rgba(192,132,252,0.2),transparent 70%)',pointerEvents:'none'}} />
          <div style={{position:'absolute',bottom:-80,left:-80,width:280,height:280,borderRadius:'50%',background:'radial-gradient(circle,rgba(129,140,248,0.15),transparent 70%)',pointerEvents:'none'}} />
          <div style={{width:80,height:80,borderRadius:22,background:'linear-gradient(135deg,#818CF8,#C084FC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:38,margin:'0 auto 28px',boxShadow:'0 0 50px rgba(129,140,248,0.5)'}}>🛡️</div>
          <h3 style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:'clamp(24px,4vw,40px)',letterSpacing:-1.2,marginBottom:16,color:'#F1F5F9'}}>{ui.ctaReadyH}</h3>
          <p style={{color:'#64748B',fontSize:16,lineHeight:1.8,marginBottom:40,maxWidth:480,margin:'0 auto 40px'}}>{ui.ctaReadyP}</p>
          <button onClick={()=>navigate('/login')}
            style={{padding:'16px 48px',borderRadius:14,border:'none',cursor:'pointer',background:'linear-gradient(135deg,#818CF8,#C084FC)',color:'#06070F',fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:16,boxShadow:'0 0 44px rgba(129,140,248,0.4)',transition:'all 0.22s'}}
            onMouseEnter={e=>{e.currentTarget.style.transform='scale(1.06)';}}
            onMouseLeave={e=>{e.currentTarget.style.transform='scale(1)';}}
          >{ui.ctaStart}</button>
        </div>
      </section>

      {/* HELPLINE BAR */}
      <div style={{position:'fixed',bottom:0,left:0,right:0,zIndex:100,background:'linear-gradient(90deg,rgba(30,10,60,0.97),rgba(49,16,92,0.97))',backdropFilter:'blur(16px)',borderTop:'1px solid rgba(129,140,248,0.35)',padding:'12px 36px',display:'flex',alignItems:'center',justifyContent:'center',gap:24,flexWrap:'wrap'}}>
        <span style={{fontSize:14,color:'#C4B5FD',fontWeight:700,letterSpacing:0.3}}>🚨 {ui.helpline}</span>
        <a href="tel:1930" style={{fontSize:19,fontFamily:"'Syne',sans-serif",fontWeight:900,color:'#FFF',textDecoration:'none',padding:'6px 22px',borderRadius:10,background:'linear-gradient(135deg,#7C3AED,#6D28D9)',border:'1px solid rgba(167,139,250,0.5)',boxShadow:'0 0 26px rgba(124,58,237,0.5)',letterSpacing:0.5}}>📞 1930</a>
        <span style={{fontSize:12.5,color:'#A5B4FC',opacity:0.85}}>cybercrime.gov.in</span>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp     { from{opacity:0;transform:translateY(26px)} to{opacity:1;transform:translateY(0)} }
        @keyframes colorCycle { 0%{color:#F1F5F9} 20%{color:#818CF8} 40%{color:#C084FC} 60%{color:#F472B6} 80%{color:#60A5FA} 100%{color:#F1F5F9} }
        @keyframes shimmer    { 0%{background-position:0% center} 100%{background-position:300% center} }
        @keyframes ticker     { from{transform:translateX(0)} to{transform:translateX(-33.33%)} }
        @keyframes blink      { 0%,100%{opacity:1} 50%{opacity:0.15} }
        @keyframes orbFloat   { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-28px) scale(1.04)} }
        @keyframes scrollLine { 0%,100%{opacity:1;transform:scaleY(1)} 50%{opacity:0.2;transform:scaleY(0.5)} }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:#06070F; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-thumb { background:linear-gradient(#818CF8,#C084FC); border-radius:3px; }
        @media (max-width:960px) { .feat-grid { grid-template-columns:repeat(2,1fr) !important; } }
        @media (max-width:580px) { .feat-grid { grid-template-columns:1fr !important; } section { padding-left:16px !important; padding-right:16px !important; } }
      `}</style>
    </div>
  );
}