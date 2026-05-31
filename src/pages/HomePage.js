import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import InputSection from '../components/InputSection';
import { analyzeMessage } from '../lib/huggingface';
import { saveAnalysis } from '../lib/firebase';
import { scamExamples } from '../lib/scamExamples';

const LANGS = [
  { key:'English', flag:'🇬🇧', short:'EN' },
  { key:'Telugu',  flag:'🇮🇳', short:'TE' },
  { key:'Hindi',   flag:'🇮🇳', short:'HI' },
  { key:'Kannada', flag:'🇮🇳', short:'KN' },
];

const UI = {
  English: {
    fraudAlert:'Fraud Alert Centre',
    greeting:['Good morning','Good afternoon','Good evening'],
    heroPara:'Here are the ',
    heroHighlight:'latest government-reported scam alerts',
    heroSuffix:' from across India. Stay informed — scroll down to check any suspicious message yourself.',
    alertsLabel:'Active Alerts from Government Agencies',
    instantAI:'Instant AI Analysis',
    gotMsg:'Got a suspicious message,',
    inputSub:'Paste any SMS, WhatsApp message or upload a screenshot — ScamShield analyses it with ',
    inputAI:'Hugging Face AI',
    inputSuffix:' in seconds.',
    tryExample:'⚡ Try an example scam',
    checkScam:'🔍 Check a Scam',
    helpline:'Cyber Crime Helpline',
    navLabels:['Analyze','Dashboard','Awareness'],
    menuDash:'Dashboard', menuAware:'Awareness Hub', menuHist:'My History',
    signedIn:'Signed in', signOut:'🚪 Sign Out',
    navSection:'Navigation', toolSection:'Quick Tools',
    sideNav:[
      {icon:'🔍',label:'Analyze Message',path:'/home',desc:'Check suspicious SMS'},
      {icon:'📊',label:'Live Dashboard',path:'/dashboard',desc:'Scam stats & trends'},
      {icon:'🎓',label:'Awareness Hub',path:'/awareness',desc:'Learn to stay safe'},
    ],
    sideTools:[
      {icon:'📋',label:'My History',path:'/dashboard',desc:'Past analyses'},
      {icon:'🔗',label:'Share Card',path:'/awareness',desc:'Spread awareness'},
      {icon:'📞',label:'Report Scam',href:'https://cybercrime.gov.in',desc:'cybercrime.gov.in'},
    ],
    helplineBtn:'📞 1930 Helpline',
    stats:[
      {icon:'🔍',l:'Analysed',v:'10,000+',c:'#818CF8'},
      {icon:'🚫',l:'Scams Caught',v:'8,200+',c:'#C084FC'},
      {icon:'🌍',l:'Languages',v:'4',c:'#34D399'},
    ],
    scamTags:[
      {icon:'💳',l:'UPI Fraud',c:'#EF4444'},{icon:'🎰',l:'Lottery',c:'#F97316'},
      {icon:'💼',l:'Job Scam',c:'#FBBF24'},{icon:'🎣',l:'Phishing',c:'#C084FC'},
      {icon:'📋',l:'Fake KYC',c:'#60A5FA'},{icon:'📞',l:'OTP Theft',c:'#F472B6'},
    ],
    errMsg:'Analysis failed. Please try again.',
  },
  Telugu: {
    fraudAlert:'మోసం హెచ్చరిక కేంద్రం',
    greeting:['శుభోదయం','శుభ మధ్యాహ్నం','శుభ సాయంత్రం'],
    heroPara:'ఇవి ',
    heroHighlight:'తాజా ప్రభుత్వ నివేదించిన స్కామ్ హెచ్చరికలు',
    heroSuffix:' భారతదేశం అంతటా నుండి. తెలుసుకోండి — అనుమానాస్పద సందేశం తనిఖీ చేయడానికి క్రిందికి స్క్రోల్ చేయండి.',
    alertsLabel:'ప్రభుత్వ సంస్థల నుండి క్రియాశీల హెచ్చరికలు',
    instantAI:'తక్షణ AI విశ్లేషణ',
    gotMsg:'అనుమానాస్పద సందేశం వచ్చిందా,',
    inputSub:'ఏదైనా SMS, WhatsApp సందేశం పేస్ట్ చేయండి లేదా స్క్రీన్‌షాట్ అప్‌లోడ్ చేయండి — ScamShield దాన్ని ',
    inputAI:'Hugging Face AI',
    inputSuffix:' తో క్షణాల్లో విశ్లేషిస్తుంది.',
    tryExample:'⚡ ఉదాహరణ స్కామ్ ప్రయత్నించండి',
    checkScam:'🔍 స్కామ్ తనిఖీ చేయండి',
    helpline:'సైబర్ క్రైమ్ హెల్ప్‌లైన్',
    navLabels:['విశ్లేషించు','డాష్‌బోర్డ్','అవగాహన'],
    menuDash:'డాష్‌బోర్డ్', menuAware:'అవగాహన హబ్', menuHist:'నా చరిత్ర',
    signedIn:'సైన్ ఇన్ అయ్యారు', signOut:'🚪 సైన్ అవుట్',
    navSection:'నావిగేషన్', toolSection:'త్వరిత సాధనాలు',
    sideNav:[
      {icon:'🔍',label:'సందేశం విశ్లేషించు',path:'/home',desc:'అనుమానాస్పద SMS తనిఖీ చేయండి'},
      {icon:'📊',label:'లైవ్ డాష్‌బోర్డ్',path:'/dashboard',desc:'స్కామ్ గణాంకాలు & ట్రెండ్స్'},
      {icon:'🎓',label:'అవగాహన హబ్',path:'/awareness',desc:'సురక్షితంగా ఉండటం నేర్చుకోండి'},
    ],
    sideTools:[
      {icon:'📋',label:'నా చరిత్ర',path:'/dashboard',desc:'గత విశ్లేషణలు'},
      {icon:'🔗',label:'కార్డ్ షేర్',path:'/awareness',desc:'అవగాహన వ్యాప్తి'},
      {icon:'📞',label:'స్కామ్ నివేదించు',href:'https://cybercrime.gov.in',desc:'cybercrime.gov.in'},
    ],
    helplineBtn:'📞 1930 హెల్ప్‌లైన్',
    stats:[
      {icon:'🔍',l:'విశ్లేషించబడినవి',v:'10,000+',c:'#818CF8'},
      {icon:'🚫',l:'స్కాములు పట్టుబడ్డాయి',v:'8,200+',c:'#C084FC'},
      {icon:'🌍',l:'భాషలు',v:'4',c:'#34D399'},
    ],
    scamTags:[
      {icon:'💳',l:'యూపీఐ మోసం',c:'#EF4444'},{icon:'🎰',l:'లాటరీ',c:'#F97316'},
      {icon:'💼',l:'ఉద్యోగ మోసం',c:'#FBBF24'},{icon:'🎣',l:'ఫిషింగ్',c:'#C084FC'},
      {icon:'📋',l:'నకిలీ KYC',c:'#60A5FA'},{icon:'📞',l:'OTP దొంగతనం',c:'#F472B6'},
    ],
    errMsg:'విశ్లేషణ విఫలమైంది. దయచేసి మళ్ళీ ప్రయత్నించండి.',
  },
  Hindi: {
    fraudAlert:'धोखाधड़ी अलर्ट केंद्र',
    greeting:['सुप्रभात','नमस्ते','शुभ संध्या'],
    heroPara:'ये रहे ',
    heroHighlight:'नवीनतम सरकारी स्कैम अलर्ट',
    heroSuffix:' पूरे भारत से। जागरूक रहें — किसी भी संदिग्ध संदेश को खुद जाँचने के लिए नीचे स्क्रॉल करें।',
    alertsLabel:'सरकारी एजेंसियों से सक्रिय अलर्ट',
    instantAI:'तुरंत AI विश्लेषण',
    gotMsg:'कोई संदिग्ध संदेश मिला,',
    inputSub:'कोई भी SMS, WhatsApp संदेश पेस्ट करें या स्क्रीनशॉट अपलोड करें — ScamShield इसे ',
    inputAI:'Hugging Face AI',
    inputSuffix:' से सेकंडों में विश्लेषित करता है।',
    tryExample:'⚡ उदाहरण स्कैम आज़माएं',
    checkScam:'🔍 स्कैम जाँचें',
    helpline:'साइबर क्राइम हेल्पलाइन',
    navLabels:['विश्लेषण','डैशबोर्ड','जागरूकता'],
    menuDash:'डैशबोर्ड', menuAware:'जागरूकता हब', menuHist:'मेरा इतिहास',
    signedIn:'साइन इन किया', signOut:'🚪 साइन आउट',
    navSection:'नेविगेशन', toolSection:'त्वरित उपकरण',
    sideNav:[
      {icon:'🔍',label:'संदेश विश्लेषण',path:'/home',desc:'संदिग्ध SMS जाँचें'},
      {icon:'📊',label:'लाइव डैशबोर्ड',path:'/dashboard',desc:'स्कैम आँकड़े और ट्रेंड'},
      {icon:'🎓',label:'जागरूकता हब',path:'/awareness',desc:'सुरक्षित रहना सीखें'},
    ],
    sideTools:[
      {icon:'📋',label:'मेरा इतिहास',path:'/dashboard',desc:'पिछले विश्लेषण'},
      {icon:'🔗',label:'कार्ड साझा करें',path:'/awareness',desc:'जागरूकता फैलाएं'},
      {icon:'📞',label:'स्कैम रिपोर्ट',href:'https://cybercrime.gov.in',desc:'cybercrime.gov.in'},
    ],
    helplineBtn:'📞 1930 हेल्पलाइन',
    stats:[
      {icon:'🔍',l:'विश्लेषित',v:'10,000+',c:'#818CF8'},
      {icon:'🚫',l:'स्कैम पकड़े',v:'8,200+',c:'#C084FC'},
      {icon:'🌍',l:'भाषाएँ',v:'4',c:'#34D399'},
    ],
    scamTags:[
      {icon:'💳',l:'यूपीआई धोखाधड़ी',c:'#EF4444'},{icon:'🎰',l:'लॉटरी',c:'#F97316'},
      {icon:'💼',l:'नौकरी धोखाधड़ी',c:'#FBBF24'},{icon:'🎣',l:'फिशिंग',c:'#C084FC'},
      {icon:'📋',l:'नकली KYC',c:'#60A5FA'},{icon:'📞',l:'OTP चोरी',c:'#F472B6'},
    ],
    errMsg:'विश्लेषण विफल रहा। कृपया पुनः प्रयास करें।',
  },
  Kannada: {
    fraudAlert:'ವಂಚನೆ ಎಚ್ಚರಿಕೆ ಕೇಂದ್ರ',
    greeting:['ಶುಭೋದಯ','ಶುಭ ಮಧ್ಯಾಹ್ನ','ಶುಭ ಸಂಜೆ'],
    heroPara:'ಇಲ್ಲಿವೆ ',
    heroHighlight:'ಇತ್ತೀಚಿನ ಸರ್ಕಾರ ವರದಿ ಮಾಡಿದ ಹಗರಣ ಎಚ್ಚರಿಕೆಗಳು',
    heroSuffix:' ಭಾರತದಾದ್ಯಂತ. ಅರಿತುಕೊಳ್ಳಿ — ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ ಪರಿಶೀಲಿಸಲು ಕೆಳಗೆ ಸ್ಕ್ರೋಲ್ ಮಾಡಿ.',
    alertsLabel:'ಸರ್ಕಾರಿ ಸಂಸ್ಥೆಗಳಿಂದ ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳು',
    instantAI:'ತಕ್ಷಣ AI ವಿಶ್ಲೇಷಣೆ',
    gotMsg:'ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ ಬಂತೇ,',
    inputSub:'ಯಾವುದಾದರೂ SMS, WhatsApp ಸಂದೇಶ ಅಂಟಿಸಿ ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ — ScamShield ಅದನ್ನು ',
    inputAI:'Hugging Face AI',
    inputSuffix:' ನೊಂದಿಗೆ ಕ್ಷಣಾರ್ಧದಲ್ಲಿ ವಿಶ್ಲೇಷಿಸುತ್ತದೆ.',
    tryExample:'⚡ ಉದಾಹರಣೆ ಹಗರಣ ಪ್ರಯತ್ನಿಸಿ',
    checkScam:'🔍 ಹಗರಣ ಪರಿಶೀಲಿಸಿ',
    helpline:'ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯ ವಾಣಿ',
    navLabels:['ವಿಶ್ಲೇಷಿಸು','ಡ್ಯಾಶ್‌ಬೋರ್ಡ್','ಜಾಗೃತಿ'],
    menuDash:'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', menuAware:'ಜಾಗೃತಿ ಹಬ್', menuHist:'ನನ್ನ ಇತಿಹಾಸ',
    signedIn:'ಸೈನ್ ಇನ್ ಆಗಿದ್ದಾರೆ', signOut:'🚪 ಸೈನ್ ಔಟ್',
    navSection:'ನ್ಯಾವಿಗೇಶನ್', toolSection:'ತ್ವರಿತ ಸಾಧನಗಳು',
    sideNav:[
      {icon:'🔍',label:'ಸಂದೇಶ ವಿಶ್ಲೇಷಿಸಿ',path:'/home',desc:'ಅನುಮಾನಾಸ್ಪದ SMS ಪರಿಶೀಲಿಸಿ'},
      {icon:'📊',label:'ಲೈವ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',path:'/dashboard',desc:'ಹಗರಣ ಅಂಕಿ ಅಂಶ & ಟ್ರೆಂಡ್'},
      {icon:'🎓',label:'ಜಾಗೃತಿ ಹಬ್',path:'/awareness',desc:'ಸುರಕ್ಷಿತವಾಗಿರಲು ಕಲಿಯಿರಿ'},
    ],
    sideTools:[
      {icon:'📋',label:'ನನ್ನ ಇತಿಹಾಸ',path:'/dashboard',desc:'ಹಿಂದಿನ ವಿಶ್ಲೇಷಣೆಗಳು'},
      {icon:'🔗',label:'ಕಾರ್ಡ್ ಹಂಚಿ',path:'/awareness',desc:'ಜಾಗೃತಿ ಹರಡಿ'},
      {icon:'📞',label:'ಹಗರಣ ವರದಿ ಮಾಡಿ',href:'https://cybercrime.gov.in',desc:'cybercrime.gov.in'},
    ],
    helplineBtn:'📞 1930 ಸಹಾಯ ವಾಣಿ',
    stats:[
      {icon:'🔍',l:'ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ',v:'10,000+',c:'#818CF8'},
      {icon:'🚫',l:'ಹಗರಣ ಪತ್ತೆ',v:'8,200+',c:'#C084FC'},
      {icon:'🌍',l:'ಭಾಷೆಗಳು',v:'4',c:'#34D399'},
    ],
    scamTags:[
      {icon:'💳',l:'ಯುಪಿಐ ವಂಚನೆ',c:'#EF4444'},{icon:'🎰',l:'ಲಾಟರಿ',c:'#F97316'},
      {icon:'💼',l:'ಉದ್ಯೋಗ ವಂಚನೆ',c:'#FBBF24'},{icon:'🎣',l:'ಫಿಶಿಂಗ್',c:'#C084FC'},
      {icon:'📋',l:'ನಕಲಿ KYC',c:'#60A5FA'},{icon:'📞',l:'OTP ಕಳ್ಳತನ',c:'#F472B6'},
    ],
    errMsg:'ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾಯಿತು. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  },
};

const GOVT_ALERTS = [
  {id:1,type:'UPI Fraud',severity:'HIGH',title:'Fake SBI KYC Update Links Circulating',body:'Fraudsters are sending SMS claiming your SBI account will be blocked unless you update KYC via a link. SBI never asks for KYC via SMS links.',source:'Reserve Bank of India',date:'03 Mar 2026',color:'#EF4444'},
  {id:2,type:'Job Scam',severity:'HIGH',title:'Fake DRDO / ISRO Recruitment Offers',body:'WhatsApp messages promising government jobs at DRDO/ISRO asking for ₹500–₹2000 registration fee. All official recruitment is free via official portals only.',source:'Ministry of Home Affairs',date:'01 Mar 2026',color:'#F97316'},
  {id:3,type:'Lottery Scam',severity:'CRITICAL',title:'KBC / PM Kisan Prize Fraud Spike',body:'Massive surge in fake KBC Lucky Draw and PM Kisan bonus messages asking for GST fees to release prize money. These are all fraudulent.',source:'Cyber Crime Cell, India',date:'28 Feb 2026',color:'#EF4444'},
  {id:4,type:'Phishing',severity:'MEDIUM',title:'Aadhaar OTP Phishing via Fake UIDAI Sites',body:'Fake UIDAI websites asking for Aadhaar number + OTP to "link mobile number". UIDAI only processes requests through official app or centres.',source:'UIDAI',date:'26 Feb 2026',color:'#FBBF24'},
  {id:5,type:'UPI Fraud',severity:'HIGH',title:'QR Code Scam at Petrol Pumps',body:'Fraudsters placing fake QR codes at petrol pumps and shops. Scanning these codes debits money instead of receiving payment.',source:'NPCI',date:'24 Feb 2026',color:'#EF4444'},
];
const SEV_COLOR = {CRITICAL:'#EF4444',HIGH:'#F97316',MEDIUM:'#FBBF24'};

function SidePanel({open,onClose,navigate,user,onSignOut,ui}) {
  return (
    <>
      <div onClick={onClose} style={{position:'fixed',inset:0,zIndex:200,background:'rgba(0,0,0,0.6)',backdropFilter:'blur(4px)',opacity:open?1:0,pointerEvents:open?'auto':'none',transition:'opacity 0.3s'}} />
      <div style={{position:'fixed',left:0,top:0,bottom:0,zIndex:201,width:280,background:'linear-gradient(160deg,#0A0C1E 0%,#0D1028 60%,#080A18 100%)',borderRight:'1px solid rgba(129,140,248,0.15)',boxShadow:'8px 0 60px rgba(0,0,0,0.7)',transform:open?'translateX(0)':'translateX(-100%)',transition:'transform 0.35s cubic-bezier(.22,1,.36,1)',display:'flex',flexDirection:'column',overflowY:'auto'}}>
        <div style={{padding:'24px 20px 20px',borderBottom:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:36,height:36,borderRadius:10,background:'linear-gradient(135deg,#818CF8,#C084FC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>🛡️</div>
            <span style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:17,color:'#F1F5F9'}}>ScamShield</span>
          </div>
          <button onClick={onClose} style={{background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,width:32,height:32,cursor:'pointer',color:'#94A3B8',fontSize:18}}>✕</button>
        </div>
        {user && (
          <div style={{margin:'16px 16px 0',padding:'14px 16px',borderRadius:14,background:'linear-gradient(135deg,rgba(129,140,248,0.1),rgba(192,132,252,0.07))',border:'1px solid rgba(129,140,248,0.2)'}}>
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              {user.photoURL
                ? <img src={user.photoURL} alt="" style={{width:38,height:38,borderRadius:'50%',border:'2px solid rgba(129,140,248,0.4)'}} />
                : <div style={{width:38,height:38,borderRadius:'50%',background:'linear-gradient(135deg,#818CF8,#C084FC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:900,color:'#06070F'}}>{user.displayName?.[0]??'U'}</div>
              }
              <div>
                <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color:'#F1F5F9'}}>{user.displayName??'User'}</div>
                <div style={{fontSize:11,color:'#64748B',marginTop:2}}>{user.email}</div>
              </div>
            </div>
          </div>
        )}
        <div style={{padding:'20px 12px',flex:1}}>
          <p style={{fontSize:10,fontWeight:800,letterSpacing:2.5,color:'#334155',textTransform:'uppercase',marginBottom:10,paddingLeft:8}}>{ui.navSection}</p>
          {ui.sideNav.map(({icon,label,path,desc})=>(
            <button key={path} onClick={()=>{navigate(path);onClose();}}
              style={{width:'100%',padding:'12px 14px',borderRadius:12,background:window.location.pathname===path?'linear-gradient(135deg,rgba(129,140,248,0.15),rgba(192,132,252,0.1))':'transparent',border:window.location.pathname===path?'1px solid rgba(129,140,248,0.3)':'1px solid transparent',cursor:'pointer',textAlign:'left',marginBottom:4,display:'flex',alignItems:'center',gap:12,transition:'all 0.18s'}}>
              <span style={{fontSize:20,width:28,textAlign:'center'}}>{icon}</span>
              <div>
                <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:700,fontSize:13.5,color:'#E2E8F0'}}>{label}</div>
                <div style={{fontSize:11,color:'#475569',marginTop:1}}>{desc}</div>
              </div>
            </button>
          ))}
          <p style={{fontSize:10,fontWeight:800,letterSpacing:2.5,color:'#334155',textTransform:'uppercase',margin:'20px 0 10px',paddingLeft:8}}>{ui.toolSection}</p>
          {ui.sideTools.map(({icon,label,path,href,desc})=>(
            <button key={label} onClick={()=>{if(href)window.open(href,'_blank');else navigate(path);onClose();}}
              style={{width:'100%',padding:'12px 14px',borderRadius:12,background:'transparent',border:'1px solid transparent',cursor:'pointer',textAlign:'left',marginBottom:4,display:'flex',alignItems:'center',gap:12,transition:'all 0.18s'}}>
              <span style={{fontSize:20,width:28,textAlign:'center'}}>{icon}</span>
              <div>
                <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:700,fontSize:13.5,color:'#94A3B8'}}>{label}</div>
                <div style={{fontSize:11,color:'#334155',marginTop:1}}>{desc}</div>
              </div>
            </button>
          ))}
        </div>
        <div style={{padding:'16px',borderTop:'1px solid rgba(255,255,255,0.06)'}}>
          <a href="tel:1930" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,padding:'11px',borderRadius:12,marginBottom:10,background:'rgba(239,68,68,0.12)',border:'1px solid rgba(239,68,68,0.3)',textDecoration:'none',color:'#FCA5A5',fontWeight:700,fontSize:14}}>
            <span style={{width:8,height:8,borderRadius:'50%',background:'#EF4444',display:'inline-block',animation:'blink 1.6s infinite'}} />
            {ui.helplineBtn}
          </a>
          <button onClick={onSignOut} style={{width:'100%',padding:'11px',borderRadius:12,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',cursor:'pointer',color:'#64748B',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>{ui.signOut}</button>
        </div>
      </div>
    </>
  );
}

function AlertCard({alert,delay}) {
  const [hov,setHov]=useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{borderRadius:18,padding:'22px 22px 20px',background:hov?`linear-gradient(145deg,${alert.color}18,rgba(10,12,26,0.95))`:'linear-gradient(145deg,rgba(255,255,255,0.04),rgba(10,12,26,0.9))',border:`1px solid ${hov?alert.color+'45':'rgba(255,255,255,0.08)'}`,boxShadow:hov?`0 20px 50px ${alert.color}18`:'0 4px 20px rgba(0,0,0,0.35)',transform:hov?'translateY(-4px)':'translateY(0)',transition:'all 0.28s cubic-bezier(.22,1,.36,1)',animation:`fadeUp 0.6s ease ${delay}s both`,position:'relative',overflow:'hidden'}}>
      <div style={{position:'absolute',left:0,top:0,bottom:0,width:3,background:`linear-gradient(180deg,${alert.color},${alert.color}50)`,borderRadius:'18px 0 0 18px'}} />
      <div style={{paddingLeft:8}}>
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:10,gap:12}}>
          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <span style={{padding:'3px 10px',borderRadius:999,fontSize:10.5,fontWeight:800,background:`${alert.color}20`,border:`1px solid ${alert.color}40`,color:alert.color,letterSpacing:0.8,textTransform:'uppercase'}}>{alert.type}</span>
            <span style={{padding:'3px 10px',borderRadius:999,fontSize:10.5,fontWeight:800,background:`${SEV_COLOR[alert.severity]}18`,border:`1px solid ${SEV_COLOR[alert.severity]}35`,color:SEV_COLOR[alert.severity],letterSpacing:0.8}}>{alert.severity}</span>
          </div>
          <span style={{fontSize:11,color:'#334155',flexShrink:0}}>{alert.date}</span>
        </div>
        <h3 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:15,color:hov?'#F1F5F9':'#CBD5E1',marginBottom:8,lineHeight:1.3}}>{alert.title}</h3>
        <p style={{fontSize:12.5,color:'#64748B',lineHeight:1.7,marginBottom:12}}>{alert.body}</p>
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          <div style={{width:16,height:16,borderRadius:4,background:'rgba(255,255,255,0.08)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9}}>🏛️</div>
          <span style={{fontSize:11.5,color:'#475569',fontWeight:600}}>Source: {alert.source}</span>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [lang,setLang]         = useState('English');
  const [loading,setLoading]   = useState(false);
  const [error,setError]       = useState('');
  const [progress,setProgress] = useState('');
  const [user,setUser]         = useState(null);
  const [menuOpen,setMenuOpen] = useState(false);
  const [panelOpen,setPanelOpen]=useState(false);
  const analyzeRef = useRef(null);
  const navigate   = useNavigate();
  const ui         = UI[lang];

  useEffect(()=>{
    const unsub=onAuthStateChanged(auth,u=>{
      if(!u) navigate('/login',{replace:true}); else setUser(u);
    });
    return unsub;
  },[navigate]);

  useEffect(()=>{
    const handler=(e)=>{if(menuOpen&&!e.target.closest('#user-menu'))setMenuOpen(false);};
    document.addEventListener('mousedown',handler);
    return ()=>document.removeEventListener('mousedown',handler);
  },[menuOpen]);

  const handleAnalyze=async(message)=>{
    if(!message?.trim()) return;
    setLoading(true); setError(''); setProgress('');
    try{
      const result=await analyzeMessage(message,msg=>setProgress(msg));
      navigate('/analyze',{state:{result,message}});
      saveAnalysis({message,...result}).catch(()=>{});
    }catch(e){
      setError(e.message||ui.errMsg);
    }finally{setLoading(false);setProgress('');}
  };

  const handleSignOut=()=>{signOut(auth);navigate('/');};
  const scrollToAnalyze=()=>analyzeRef.current?.scrollIntoView({behavior:'smooth',block:'start'});

  if(!user) return (
    <div style={{minHeight:'100vh',background:'#06070F',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{width:34,height:34,borderRadius:'50%',border:'3px solid rgba(129,140,248,0.2)',borderTopColor:'#818CF8',animation:'spin 0.7s linear infinite'}} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const firstName=user.displayName?.split(' ')[0]??'there';
  const fullName=user.displayName??'there';
  const h=new Date().getHours();
  const greeting=ui.greeting[h<12?0:h<17?1:2];

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(160deg,#06070F 0%,#0A0C1E 40%,#080A16 100%)',fontFamily:"'DM Sans',sans-serif",color:'#F1F5F9',position:'relative',overflowX:'hidden'}}>
      <SidePanel open={panelOpen} onClose={()=>setPanelOpen(false)} navigate={navigate} user={user} onSignOut={handleSignOut} ui={ui} />

      <div style={{position:'fixed',top:'-12%',right:'-6%',width:600,height:600,borderRadius:'50%',background:'radial-gradient(circle,rgba(129,140,248,0.08) 0%,transparent 70%)',pointerEvents:'none'}} />
      <div style={{position:'fixed',bottom:'-18%',left:'-6%',width:550,height:550,borderRadius:'50%',background:'radial-gradient(circle,rgba(192,132,252,0.07) 0%,transparent 70%)',pointerEvents:'none'}} />

      {/* NAVBAR */}
      <nav style={{position:'sticky',top:0,zIndex:100,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 24px',height:66,background:'rgba(6,7,15,0.92)',backdropFilter:'blur(22px)',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <button onClick={()=>setPanelOpen(true)} style={{width:38,height:38,borderRadius:10,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:5}}>
            {[0,1,2].map(i=><div key={i} style={{width:18,height:2,background:'#94A3B8',borderRadius:2}} />)}
          </button>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:36,height:36,borderRadius:10,background:'linear-gradient(135deg,#818CF8,#C084FC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,boxShadow:'0 0 20px rgba(129,140,248,0.45)'}}>🛡️</div>
            <span style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:20,letterSpacing:-0.6,color:'#F1F5F9'}}>ScamShield</span>
          </div>
        </div>

        <div style={{display:'flex',gap:2}}>
          {ui.navLabels.map((l,i)=>(
            <button key={l} onClick={()=>navigate(['/home','/dashboard','/awareness'][i])}
              style={{padding:'7px 18px',borderRadius:10,border:'none',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:13,background:i===0?'linear-gradient(135deg,rgba(129,140,248,0.18),rgba(192,132,252,0.12))':'transparent',color:i===0?'#A5B4FC':'#64748B',transition:'all 0.15s'}}>{l}</button>
          ))}
        </div>

        <div style={{display:'flex',alignItems:'center',gap:8}}>
          {/* Language switcher */}
          <div style={{display:'flex',gap:3,background:'rgba(255,255,255,0.05)',borderRadius:10,padding:3}}>
            {LANGS.map(l=>(
              <button key={l.key} onClick={()=>setLang(l.key)}
                style={{padding:'5px 9px',borderRadius:7,fontSize:11,fontWeight:700,cursor:'pointer',border:'none',transition:'all 0.2s',background:lang===l.key?'linear-gradient(135deg,#818CF8,#C084FC)':'transparent',color:lang===l.key?'#fff':'#64748b'}}>
                {l.flag} {l.short}
              </button>
            ))}
          </div>
          <a href="tel:1930" style={{display:'flex',alignItems:'center',gap:6,padding:'6px 14px',borderRadius:999,background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.28)',color:'#FCA5A5',fontSize:12,fontWeight:700,textDecoration:'none'}}>
            <span style={{width:6,height:6,borderRadius:'50%',background:'#EF4444',display:'inline-block',animation:'blink 1.6s infinite'}} />
            1930
          </a>
          <div id="user-menu" style={{position:'relative'}}>
            <button onClick={()=>setMenuOpen(o=>!o)} style={{display:'flex',alignItems:'center',gap:8,padding:'5px 12px 5px 5px',borderRadius:999,background:'linear-gradient(135deg,rgba(129,140,248,0.1),rgba(192,132,252,0.08))',border:'1px solid rgba(129,140,248,0.25)',cursor:'pointer'}}>
              {user.photoURL
                ? <img src={user.photoURL} alt="" style={{width:30,height:30,borderRadius:'50%',border:'2px solid rgba(129,140,248,0.4)'}} />
                : <div style={{width:30,height:30,borderRadius:'50%',background:'linear-gradient(135deg,#818CF8,#C084FC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:900,color:'#06070F'}}>{firstName[0]}</div>
              }
              <div style={{textAlign:'left'}}>
                <div style={{fontSize:13,fontWeight:700,color:'#F1F5F9',lineHeight:1.2}}>{firstName}</div>
                <div style={{fontSize:10,color:'#64748B'}}>{ui.signedIn}</div>
              </div>
              <svg width="13" height="13" fill="none" stroke="#64748B" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </button>
            {menuOpen && (
              <div style={{position:'absolute',right:0,top:'115%',width:220,zIndex:300,background:'linear-gradient(145deg,#0E1228,#0A0E1E)',border:'1px solid rgba(129,140,248,0.2)',borderRadius:16,overflow:'hidden',boxShadow:'0 28px 60px rgba(0,0,0,0.7)'}}>
                <div style={{padding:'16px',borderBottom:'1px solid rgba(255,255,255,0.06)',background:'linear-gradient(135deg,rgba(129,140,248,0.08),rgba(192,132,252,0.05))'}}>
                  <div style={{display:'flex',alignItems:'center',gap:10}}>
                    {user.photoURL ? <img src={user.photoURL} alt="" style={{width:40,height:40,borderRadius:'50%'}} />
                      : <div style={{width:40,height:40,borderRadius:'50%',background:'linear-gradient(135deg,#818CF8,#C084FC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:900,color:'#06070F'}}>{firstName[0]}</div>}
                    <div>
                      <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color:'#F1F5F9'}}>{user.displayName}</div>
                      <div style={{fontSize:11,color:'#64748B',marginTop:1}}>{user.email}</div>
                    </div>
                  </div>
                </div>
                {[{icon:'📊',label:ui.menuDash,path:'/dashboard'},{icon:'🎓',label:ui.menuAware,path:'/awareness'},{icon:'📋',label:ui.menuHist,path:'/dashboard'}].map(({icon,label,path})=>(
                  <button key={label} onClick={()=>{navigate(path);setMenuOpen(false);}}
                    style={{width:'100%',padding:'11px 16px',textAlign:'left',background:'none',border:'none',cursor:'pointer',color:'#94A3B8',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:10}}>
                    <span>{icon}</span>{label}
                  </button>
                ))}
                <div style={{height:1,background:'rgba(255,255,255,0.06)',margin:'4px 0'}} />
                <button onClick={handleSignOut} style={{width:'100%',padding:'11px 16px',textAlign:'left',background:'none',border:'none',cursor:'pointer',color:'#F87171',fontSize:13,fontWeight:600,display:'flex',alignItems:'center',gap:10}}>{ui.signOut}</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* MAIN */}
      <section style={{maxWidth:1100,margin:'0 auto',padding:'56px 28px 0',position:'relative',zIndex:1}}>
        <div style={{marginBottom:48,animation:'fadeUp 0.6s ease both'}}>
          <p style={{fontSize:12,fontWeight:800,letterSpacing:3,textTransform:'uppercase',color:'#4F46E5',marginBottom:12}}>{ui.fraudAlert}</p>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:900,lineHeight:1.08,fontSize:'clamp(28px,4.5vw,52px)',letterSpacing:-2,marginBottom:10}}>
            <span style={{color:'#F1F5F9'}}>{greeting}, </span>
            <span style={{background:'linear-gradient(90deg,#818CF8,#C084FC,#F472B6)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{fullName}.</span>
          </h1>
          <p style={{fontSize:16,color:'#64748B',lineHeight:1.7,maxWidth:560}}>
            {ui.heroPara}<span style={{color:'#A5B4FC',fontWeight:700}}>{ui.heroHighlight}</span>{ui.heroSuffix}
          </p>
        </div>

        <div style={{display:'inline-flex',alignItems:'center',gap:10,padding:'8px 18px',borderRadius:999,marginBottom:28,background:'linear-gradient(90deg,rgba(239,68,68,0.1),rgba(249,115,22,0.08))',border:'1px solid rgba(239,68,68,0.25)',animation:'fadeUp 0.6s ease 0.1s both'}}>
          <span style={{width:8,height:8,borderRadius:'50%',background:'#EF4444',display:'inline-block',animation:'blink 1.2s infinite'}} />
          <span style={{fontSize:12.5,fontWeight:700,color:'#FCA5A5'}}>{GOVT_ALERTS.length} {ui.alertsLabel}</span>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:18,marginBottom:60,animation:'fadeUp 0.6s ease 0.15s both'}}>
          {GOVT_ALERTS.map((alert,i)=><AlertCard key={alert.id} alert={alert} delay={0.1+i*0.07} />)}
        </div>

        {/* ANALYZE BOX */}
        <div ref={analyzeRef} style={{padding:'48px 40px',borderRadius:28,background:'linear-gradient(145deg,rgba(129,140,248,0.1),rgba(192,132,252,0.07),rgba(10,12,24,0.9))',border:'1px solid rgba(129,140,248,0.2)',marginBottom:36,backdropFilter:'blur(20px)',boxShadow:'0 0 100px rgba(129,140,248,0.08),inset 0 1px 0 rgba(255,255,255,0.06)',position:'relative',overflow:'hidden',animation:'fadeUp 0.7s ease 0.5s both'}}>
          <div style={{position:'absolute',top:-50,right:-50,width:200,height:200,borderRadius:'50%',background:'radial-gradient(circle,rgba(192,132,252,0.18),transparent 70%)',pointerEvents:'none'}} />
          <div style={{position:'absolute',bottom:-50,left:-50,width:180,height:180,borderRadius:'50%',background:'radial-gradient(circle,rgba(129,140,248,0.12),transparent 70%)',pointerEvents:'none'}} />
          <div style={{position:'relative',zIndex:1}}>
            <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap',gap:20,marginBottom:32}}>
              <div>
                <p style={{fontSize:11,fontWeight:800,letterSpacing:3,textTransform:'uppercase',color:'#4F46E5',marginBottom:10}}>{ui.instantAI}</p>
                <h2 style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:'clamp(22px,3.5vw,36px)',letterSpacing:-1,color:'#F1F5F9',lineHeight:1.15}}>
                  {ui.gotMsg}<br/>
                  <span style={{background:'linear-gradient(90deg,#818CF8,#C084FC)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{firstName}?</span>
                </h2>
                <p style={{marginTop:10,fontSize:14,color:'#64748B',lineHeight:1.7,maxWidth:440}}>
                  {ui.inputSub}<strong style={{color:'#A5B4FC'}}>{ui.inputAI}</strong>{ui.inputSuffix}
                </p>
              </div>
              <div style={{display:'flex',flexWrap:'wrap',gap:8,maxWidth:260}}>
                {ui.scamTags.map(({icon,l,c})=>(
                  <span key={l} style={{display:'flex',alignItems:'center',gap:5,padding:'5px 12px',borderRadius:999,background:`${c}15`,border:`1px solid ${c}35`,color:c,fontSize:11.5,fontWeight:700}}>{icon} {l}</span>
                ))}
              </div>
            </div>
            <div style={{background:'rgba(0,0,0,0.3)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:20,overflow:'hidden',boxShadow:'inset 0 2px 20px rgba(0,0,0,0.4)'}}>
              <div style={{height:3,background:'linear-gradient(90deg,#818CF8,#C084FC,#F472B6)'}} />
              <div style={{padding:'4px'}}><InputSection onSubmit={handleAnalyze} loading={loading} /></div>
            </div>
            {progress && (
              <div style={{marginTop:12,padding:'13px 18px',borderRadius:12,background:'linear-gradient(90deg,rgba(129,140,248,0.08),rgba(192,132,252,0.06))',border:'1px solid rgba(129,140,248,0.2)',color:'#A5B4FC',fontSize:13,textAlign:'center',display:'flex',alignItems:'center',justifyContent:'center',gap:10}}>
                {loading&&<div style={{width:14,height:14,border:'2px solid rgba(129,140,248,0.3)',borderTopColor:'#818CF8',borderRadius:'50%',animation:'spin 0.7s linear infinite',flexShrink:0}} />}
                {progress}
              </div>
            )}
            {error&&<div style={{marginTop:12,padding:'13px 18px',borderRadius:12,background:'rgba(239,68,68,0.08)',border:'1px solid rgba(239,68,68,0.25)',color:'#F87171',fontSize:13,textAlign:'center'}}>⚠️ {error}</div>}
            <div style={{marginTop:20}}>
              <p style={{fontSize:10.5,fontWeight:800,letterSpacing:2.5,textTransform:'uppercase',color:'#1E293B',marginBottom:10,textAlign:'center'}}>{ui.tryExample}</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center'}}>
                {scamExamples.map((ex,i)=>(
                  <button key={i} onClick={()=>handleAnalyze(ex.text)} disabled={loading}
                    style={{padding:'7px 16px',borderRadius:999,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.09)',color:'#94A3B8',fontSize:12,fontWeight:600,cursor:'pointer',opacity:loading?0.5:1,transition:'all 0.18s',fontFamily:"'DM Sans',sans-serif"}}
                    onMouseEnter={e=>{e.currentTarget.style.background='rgba(129,140,248,0.1)';e.currentTarget.style.color='#A5B4FC';}}
                    onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.04)';e.currentTarget.style.color='#94A3B8';}}
                  >{ex.label}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:100,animation:'fadeUp 0.7s ease 0.6s both'}}>
          {ui.stats.map(({icon,l,v,c})=>(
            <div key={l} style={{textAlign:'center',padding:'22px 12px',background:'linear-gradient(145deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))',border:'1px solid rgba(255,255,255,0.07)',borderRadius:16}}>
              <div style={{fontSize:24,marginBottom:8}}>{icon}</div>
              <div style={{fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:24,color:c,letterSpacing:-0.5}}>{v}</div>
              <div style={{fontSize:11,color:'#334155',marginTop:4,letterSpacing:0.5}}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      <button onClick={scrollToAnalyze} style={{position:'fixed',bottom:80,right:24,zIndex:90,padding:'13px 22px',borderRadius:14,background:'linear-gradient(135deg,#818CF8,#C084FC)',border:'none',cursor:'pointer',color:'#06070F',fontFamily:"'Syne',sans-serif",fontWeight:900,fontSize:14,boxShadow:'0 0 40px rgba(129,140,248,0.45),0 8px 32px rgba(0,0,0,0.4)',display:'flex',alignItems:'center',gap:8,animation:'bounceIn 0.6s cubic-bezier(.22,1,.36,1) 1s both'}}>
        {ui.checkScam}
        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>
      </button>

      <div style={{position:'fixed',bottom:0,left:0,right:0,zIndex:100,background:'linear-gradient(90deg,rgba(120,12,12,0.97),rgba(153,27,27,0.97))',backdropFilter:'blur(14px)',borderTop:'1px solid rgba(239,68,68,0.3)',padding:'10px 28px',display:'flex',alignItems:'center',justifyContent:'center',gap:22,flexWrap:'wrap'}}>
        <span style={{fontSize:13,color:'#FCA5A5',fontWeight:700}}>🚨 {ui.helpline}</span>
        <a href="tel:1930" style={{fontSize:18,fontFamily:"'Syne',sans-serif",fontWeight:900,color:'#FFF',textDecoration:'none',padding:'5px 20px',borderRadius:9,background:'rgba(239,68,68,0.5)',border:'1px solid rgba(239,68,68,0.7)',boxShadow:'0 0 22px rgba(239,68,68,0.4)'}}>📞 1930</a>
        <span style={{fontSize:12,color:'#FCA5A5',opacity:0.8}}>cybercrime.gov.in</span>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin     { to{transform:rotate(360deg)} }
        @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @keyframes bounceIn { 0%{opacity:0;transform:scale(0.7) translateY(20px)} 70%{transform:scale(1.05)} 100%{opacity:1;transform:scale(1) translateY(0)} }
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-thumb { background:linear-gradient(#818CF8,#C084FC); border-radius:3px; }
        @media (max-width:600px) { nav > div:nth-child(2) { display:none !important; } }
      `}</style>
    </div>
  );
}