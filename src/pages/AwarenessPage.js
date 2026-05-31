import React, { useState } from 'react';

const LANGS = [
  { key:'English', flag:'🇬🇧', short:'EN' },
  { key:'Telugu',  flag:'🇮🇳', short:'TE' },
  { key:'Hindi',   flag:'🇮🇳', short:'HI' },
  { key:'Kannada', flag:'🇮🇳', short:'KN' },
];

const UI = {
  English: {
    title:'📚 Awareness Center', sub:'Learn to identify scams before they trick you',
    warnSigns:'Warning Signs', dosTitle:"Do's & Don'ts",
    alwaysDo:'✅ Always Do', neverDo:'❌ Never Do',
    victimTitle:'Victim of Cyber Fraud?',
    victimSub:'Call immediately — quick reporting increases recovery chances',
    helplineNote:'National Cyber Crime Helpline • Available 24/7',
    helpline:'Cyber Crime Helpline',
    scams:[
      {icon:'💸',title:'UPI Fraud',
        signs:['Asks you to send money to "receive" more','Fake UPI IDs like moneydouble@paytm','Urgency to act within minutes'],
        tip:'Real banks NEVER ask you to send money first.'},
      {icon:'🎣',title:'Phishing / KYC',
        signs:['Link to fake bank website (check URL carefully)','Threatens to block account/SIM','Asks for OTP or Aadhaar number'],
        tip:'Never click links in SMS. Visit bank website directly.'},
      {icon:'🎰',title:'Lottery / KBC Scam',
        signs:['You won a prize you never entered','Pay a "fee" to claim prize','Contact via Gmail (not official)'],
        tip:'No legitimate lottery asks you to pay to claim prizes.'},
      {icon:'💼',title:'Job Scam',
        signs:['Work from home, unrealistic salary','"No experience needed"','WhatsApp-only contact'],
        tip:'Legitimate companies use official websites and email.'},
    ],
    dos:['Verify sender via official website','Never share OTP with anyone','Report to 1930 immediately','Screenshot and preserve evidence','Warn your family members'],
    donts:["Click links in unknown SMS","Share OTP, PIN or Aadhaar","Send money to 'receive' money","Pay fees to claim a prize","Trust urgent threatening calls"],
  },
  Telugu: {
    title:'📚 అవగాహన కేంద్రం', sub:'స్కాములు మిమ్మల్ని మోసం చేయడానికి ముందే గుర్తించడం నేర్చుకోండి',
    warnSigns:'హెచ్చరిక సంకేతాలు', dosTitle:'చేయవలసినవి & చేయకూడనివి',
    alwaysDo:'✅ ఎల్లప్పుడూ చేయండి', neverDo:'❌ ఎప్పుడూ చేయవద్దు',
    victimTitle:'సైబర్ మోసానికి బాధితుడయ్యారా?',
    victimSub:'వెంటనే కాల్ చేయండి — త్వరగా నివేదించడం వలన డబ్బు రికవరీ అవకాశాలు పెరుగుతాయి',
    helplineNote:'జాతీయ సైబర్ క్రైమ్ హెల్ప్‌లైన్ • 24/7 అందుబాటులో',
    helpline:'సైబర్ క్రైమ్ హెల్ప్‌లైన్',
    scams:[
      {icon:'💸',title:'యూపీఐ మోసం',
        signs:['"అందుకోవడానికి" డబ్బు పంపమని అడుగుతారు','moneydouble@paytm వంటి నకిలీ UPI IDలు','నిమిషాల్లో వ్యవహరించాలని ఒత్తిడి'],
        tip:'నిజమైన బ్యాంకులు మీకు ముందు డబ్బు పంపమని ఎప్పుడూ అడగవు.'},
      {icon:'🎣',title:'ఫిషింగ్ / KYC',
        signs:['నకిలీ బ్యాంక్ వెబ్‌సైట్‌కు లింక్','ఖాతా/SIM బ్లాక్ చేస్తామని భయపెడతారు','OTP లేదా ఆధార్ నంబర్ అడుగుతారు'],
        tip:'SMS లోని లింక్‌లను క్లిక్ చేయవద్దు. బ్యాంక్ వెబ్‌సైట్‌ను నేరుగా సందర్శించండి.'},
      {icon:'🎰',title:'లాటరీ / KBC మోసం',
        signs:['మీరు పాల్గొనని పోటీలో బహుమతి గెలిచారని చెప్తారు','బహుమతి పొందడానికి "ఫీజు" చెల్లించమని','Gmail ద్వారా సంప్రదించడం'],
        tip:'అధికారిక లాటరీలు బహుమతి పొందడానికి ఎప్పుడూ పాయ్ చేయమని అడగవు.'},
      {icon:'💼',title:'ఉద్యోగ మోసం',
        signs:['ఇంటి నుండి పని, అవాస్తవ జీతం','"అనుభవం అవసరం లేదు"','WhatsApp మాత్రమే సంప్రదింపు'],
        tip:'నిజమైన కంపెనీలు అధికారిక వెబ్‌సైట్లు మరియు ఇమెయిల్ ఉపయోగిస్తాయి.'},
    ],
    dos:['అధికారిక వెబ్‌సైట్ ద్వారా పంపినవారిని ధృవీకరించండి','OTPని ఎవరికీ చెప్పవద్దు','వెంటనే 1930కు నివేదించండి','స్క్రీన్‌షాట్ తీసుకుని ఆధారం ఉంచుకోండి','మీ కుటుంబ సభ్యులను హెచ్చరించండి'],
    donts:['తెలియని SMS లోని లింక్‌లు క్లిక్ చేయవద్దు','OTP, PIN లేదా ఆధార్ చెప్పవద్దు','డబ్బు "అందుకోవడానికి" డబ్బు పంపవద్దు','బహుమతి పొందడానికి ఫీజు చెల్లించవద్దు','అత్యవసర భయపెట్టే కాల్‌లను నమ్మవద్దు'],
  },
  Hindi: {
    title:'📚 जागरूकता केंद्र', sub:'स्कैम को पहचानना सीखें — धोखा खाने से पहले',
    warnSigns:'चेतावनी के संकेत', dosTitle:'करें और न करें',
    alwaysDo:'✅ हमेशा करें', neverDo:'❌ कभी न करें',
    victimTitle:'साइबर धोखाधड़ी का शिकार हुए?',
    victimSub:'तुरंत कॉल करें — जल्दी रिपोर्ट करने से रिकवरी के अवसर बढ़ते हैं',
    helplineNote:'राष्ट्रीय साइबर क्राइम हेल्पलाइन • 24/7 उपलब्ध',
    helpline:'साइबर क्राइम हेल्पलाइन',
    scams:[
      {icon:'💸',title:'यूपीआई धोखाधड़ी',
        signs:['"पाने के लिए" पैसे भेजने को कहते हैं','moneydouble@paytm जैसे नकली UPI ID','मिनटों में कार्य करने की जल्दी'],
        tip:'असली बैंक कभी पहले पैसे भेजने को नहीं कहते।'},
      {icon:'🎣',title:'फिशिंग / KYC',
        signs:['नकली बैंक वेबसाइट का लिंक','खाता/SIM बंद करने की धमकी','OTP या आधार नंबर माँगते हैं'],
        tip:'SMS के लिंक पर क्लिक न करें। बैंक वेबसाइट सीधे खोलें।'},
      {icon:'🎰',title:'लॉटरी / KBC स्कैम',
        signs:['बिना भाग लिए पुरस्कार जीतने का दावा','इनाम पाने के लिए "फीस" माँगते हैं','Gmail से संपर्क (आधिकारिक नहीं)'],
        tip:'कोई वैध लॉटरी पुरस्कार पाने के लिए भुगतान नहीं माँगती।'},
      {icon:'💼',title:'नौकरी धोखाधड़ी',
        signs:['घर से काम, अवास्तविक वेतन','"अनुभव जरूरी नहीं"','केवल WhatsApp पर संपर्क'],
        tip:'वैध कंपनियाँ आधिकारिक वेबसाइट और ईमेल का उपयोग करती हैं।'},
    ],
    dos:['आधिकारिक वेबसाइट से भेजने वाले की पुष्टि करें','OTP किसी को न बताएं','तुरंत 1930 पर रिपोर्ट करें','स्क्रीनशॉट लेकर सबूत रखें','परिवार को सतर्क करें'],
    donts:['अज्ञात SMS के लिंक क्लिक न करें','OTP, PIN या आधार न दें','पैसे "पाने के लिए" पैसे न भेजें','इनाम पाने के लिए फीस न दें','तत्काल धमकी भरे कॉल पर भरोसा न करें'],
  },
  Kannada: {
    title:'📚 ಜಾಗೃತಿ ಕೇಂದ್ರ', sub:'ವಂಚನೆಗಳು ನಿಮ್ಮನ್ನು ಮೋಸ ಮಾಡುವ ಮೊದಲೇ ಗುರುತಿಸಲು ಕಲಿಯಿರಿ',
    warnSigns:'ಎಚ್ಚರಿಕೆ ಸಂಕೇತಗಳು', dosTitle:'ಮಾಡಬೇಕಾದ ಮತ್ತು ಮಾಡಬಾರದ ಕೆಲಸಗಳು',
    alwaysDo:'✅ ಯಾವಾಗಲೂ ಮಾಡಿ', neverDo:'❌ ಎಂದಿಗೂ ಮಾಡಬೇಡಿ',
    victimTitle:'ಸೈಬರ್ ವಂಚನೆಗೆ ಬಲಿಯಾದಿರಾ?',
    victimSub:'ತಕ್ಷಣ ಕರೆ ಮಾಡಿ — ಬೇಗ ವರದಿ ಮಾಡಿದರೆ ಹಣ ಮರಳಿ ಪಡೆಯುವ ಅವಕಾಶ ಹೆಚ್ಚುತ್ತದೆ',
    helplineNote:'ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯ ವಾಣಿ • 24/7 ಲಭ್ಯ',
    helpline:'ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯ ವಾಣಿ',
    scams:[
      {icon:'💸',title:'ಯುಪಿಐ ವಂಚನೆ',
        signs:['"ಪಡೆಯಲು" ಹಣ ಕಳುಹಿಸಲು ಕೇಳುತ್ತಾರೆ','moneydouble@paytm ನಂತಹ ನಕಲಿ UPI IDಗಳು','ನಿಮಿಷಗಳಲ್ಲಿ ಕ್ರಮ ತೆಗೆದುಕೊಳ್ಳಲು ಒತ್ತಡ'],
        tip:'ನಿಜವಾದ ಬ್ಯಾಂಕ್‌ಗಳು ಮೊದಲು ಹಣ ಕಳುಹಿಸಲು ಎಂದಿಗೂ ಕೇಳುವುದಿಲ್ಲ.'},
      {icon:'🎣',title:'ಫಿಶಿಂಗ್ / KYC',
        signs:['ನಕಲಿ ಬ್ಯಾಂಕ್ ವೆಬ್‌ಸೈಟ್‌ಗೆ ಲಿಂಕ್','ಖಾತೆ/SIM ಬ್ಲಾಕ್ ಮಾಡುವ ಬೆದರಿಕೆ','OTP ಅಥವಾ ಆಧಾರ್ ಸಂಖ್ಯೆ ಕೇಳುತ್ತಾರೆ'],
        tip:'SMS ನಲ್ಲಿ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ. ಬ್ಯಾಂಕ್ ವೆಬ್‌ಸೈಟ್ ನೇರವಾಗಿ ತೆರೆಯಿರಿ.'},
      {icon:'🎰',title:'ಲಾಟರಿ / KBC ಹಗರಣ',
        signs:['ಭಾಗವಹಿಸದ ಸ್ಪರ್ಧೆಯಲ್ಲಿ ಗೆದ್ದಿದ್ದೀರಿ ಎನ್ನುತ್ತಾರೆ','ಬಹುಮಾನ ಪಡೆಯಲು "ಶುಲ್ಕ" ಕೇಳುತ್ತಾರೆ','Gmail ಮೂಲಕ ಸಂಪರ್ಕ (ಅಧಿಕೃತ ಅಲ್ಲ)'],
        tip:'ಯಾವ ಅಧಿಕೃತ ಲಾಟರಿಯೂ ಬಹುಮಾನ ಪಡೆಯಲು ಹಣ ಕೇಳುವುದಿಲ್ಲ.'},
      {icon:'💼',title:'ಉದ್ಯೋಗ ಹಗರಣ',
        signs:['ಮನೆಯಿಂದ ಕೆಲಸ, ಅವಾಸ್ತವ ವೇತನ','"ಅನುಭವ ಅಗತ್ಯವಿಲ್ಲ"','ಕೇವಲ WhatsApp ಸಂಪರ್ಕ'],
        tip:'ಅಧಿಕೃತ ಕಂಪೆನಿಗಳು ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಮತ್ತು ಇಮೇಲ್ ಬಳಸುತ್ತವೆ.'},
    ],
    dos:['ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಮೂಲಕ ಕಳುಹಿಸಿದವರನ್ನು ಪರಿಶೀಲಿಸಿ','OTP ಯಾರಿಗೂ ಕೊಡಬೇಡಿ','ತಕ್ಷಣ 1930 ಗೆ ವರದಿ ಮಾಡಿ','ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ತೆಗೆದು ಸಾಕ್ಷ್ಯ ಇರಿಸಿ','ಕುಟುಂಬ ಸದಸ್ಯರನ್ನು ಎಚ್ಚರಿಸಿ'],
    donts:['ಅಪರಿಚಿತ SMS ನ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ','OTP, PIN ಅಥವಾ ಆಧಾರ್ ಕೊಡಬೇಡಿ','ಹಣ "ಪಡೆಯಲು" ಹಣ ಕಳುಹಿಸಬೇಡಿ','ಬಹುಮಾನ ಪಡೆಯಲು ಶುಲ್ಕ ಪಾವತಿಸಬೇಡಿ','ಅತ್ಯವಶ್ಯ ಬೆದರಿಕೆ ಕರೆಗಳನ್ನು ನಂಬಬೇಡಿ'],
  },
};

export default function AwarenessPage() {
  const [lang,setLang] = useState('English');
  const ui = UI[lang];

  return (
    <main style={{maxWidth:900,margin:'0 auto',padding:'32px 24px 100px',fontFamily:"'DM Sans',sans-serif",color:'#f1f5f9'}}>

      {/* Lang switcher */}
      <div style={{display:'flex',justifyContent:'flex-end',marginBottom:24}}>
        <div style={{display:'flex',gap:3,background:'rgba(255,255,255,0.06)',borderRadius:10,padding:3}}>
          {LANGS.map(l=>(
            <button key={l.key} onClick={()=>setLang(l.key)}
              style={{padding:'6px 11px',borderRadius:7,fontSize:11,fontWeight:700,cursor:'pointer',border:'none',transition:'all 0.2s',background:lang===l.key?'linear-gradient(135deg,#818CF8,#C084FC)':'transparent',color:lang===l.key?'#fff':'#64748b'}}>
              {l.flag} {l.short}
            </button>
          ))}
        </div>
      </div>

      <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,marginBottom:8}}>{ui.title}</h2>
      <p style={{color:'#64748b',marginBottom:32}}>{ui.sub}</p>

      {/* Scam cards */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(380px,1fr))',gap:20,marginBottom:40}}>
        {ui.scams.map((s,i)=>(
          <div key={i} style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:16,padding:'24px'}}>
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
              <span style={{fontSize:36}}>{s.icon}</span>
              <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:700}}>{s.title}</h3>
            </div>
            <div style={{color:'#64748b',fontSize:12,fontWeight:700,marginBottom:10,letterSpacing:1,textTransform:'uppercase'}}>{ui.warnSigns}</div>
            {s.signs.map((sign,j)=>(
              <div key={j} style={{display:'flex',gap:10,marginBottom:8,color:'#cbd5e1',fontSize:14}}>
                <span style={{color:'#ef4444'}}>⚠️</span><span>{sign}</span>
              </div>
            ))}
            <div style={{marginTop:16,padding:12,background:'rgba(59,130,246,0.08)',borderRadius:8,borderLeft:'3px solid #3b82f6'}}>
              <span style={{color:'#60a5fa',fontSize:14}}>💡 {s.tip}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Do's & Don'ts */}
      <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:16,padding:'24px',marginBottom:24}}>
        <h3 style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:20,marginBottom:20}}>{ui.dosTitle}</h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
          <div>
            <div style={{color:'#22c55e',fontWeight:700,marginBottom:12}}>{ui.alwaysDo}</div>
            {ui.dos.map((d,i)=>(
              <div key={i} style={{color:'#94a3b8',fontSize:14,marginBottom:8,display:'flex',gap:8}}>
                <span style={{color:'#22c55e',flexShrink:0}}>✓</span>{d}
              </div>
            ))}
          </div>
          <div>
            <div style={{color:'#ef4444',fontWeight:700,marginBottom:12}}>{ui.neverDo}</div>
            {ui.donts.map((d,i)=>(
              <div key={i} style={{color:'#94a3b8',fontSize:14,marginBottom:8,display:'flex',gap:8}}>
                <span style={{color:'#ef4444',flexShrink:0}}>✗</span>{d}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Victim CTA */}
      <div style={{background:'rgba(239,68,68,0.05)',border:'1px solid #991b1b',borderRadius:16,padding:'32px 24px',textAlign:'center'}}>
        <div style={{fontSize:40,marginBottom:12}}>🚨</div>
        <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:800,marginBottom:8}}>{ui.victimTitle}</h3>
        <p style={{color:'#94a3b8',marginBottom:20}}>{ui.victimSub}</p>
        <a href="tel:1930" style={{display:'inline-block',background:'linear-gradient(135deg,#ef4444,#b91c1c)',color:'white',padding:'16px 48px',borderRadius:12,fontFamily:"'Syne',sans-serif",fontSize:32,fontWeight:800,letterSpacing:2,marginBottom:12,textDecoration:'none'}}>1930</a>
        <div style={{color:'#64748b',fontSize:13}}>{ui.helplineNote}</div>
        <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer"
          style={{display:'inline-block',marginTop:12,color:'#60a5fa',fontSize:14,textDecoration:'underline'}}>
          cybercrime.gov.in →
        </a>
      </div>

      {/* Helpline bar */}
      <div style={{position:'fixed',bottom:0,left:0,right:0,zIndex:100,background:'linear-gradient(90deg,rgba(120,12,12,0.97),rgba(153,27,27,0.97))',backdropFilter:'blur(14px)',borderTop:'1px solid rgba(239,68,68,0.3)',padding:'10px 28px',display:'flex',alignItems:'center',justifyContent:'center',gap:22,flexWrap:'wrap'}}>
        <span style={{fontSize:13,color:'#FCA5A5',fontWeight:700}}>🚨 {ui.helpline}</span>
        <a href="tel:1930" style={{fontSize:18,fontFamily:"'Syne',sans-serif",fontWeight:900,color:'#FFF',textDecoration:'none',padding:'5px 20px',borderRadius:9,background:'rgba(239,68,68,0.5)',border:'1px solid rgba(239,68,68,0.7)'}}>📞 1930</a>
        <span style={{fontSize:12,color:'#FCA5A5',opacity:0.8}}>cybercrime.gov.in</span>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing:border-box; }
      `}</style>
    </main>
  );
}