import React, { useEffect, useState } from 'react';
import { getRecentAnalyses } from '../lib/firebase';

const LANGS = [
  { key:'English', flag:'🇬🇧', short:'EN' },
  { key:'Telugu',  flag:'🇮🇳', short:'TE' },
  { key:'Hindi',   flag:'🇮🇳', short:'HI' },
  { key:'Kannada', flag:'🇮🇳', short:'KN' },
];

const UI = {
  English: {
    title:'📊 Live Dashboard', sub:'Real-time scam detection statistics',
    totalAnalyzed:'Total Analyzed', highRisk:'High Risk Caught',
    safeMsg:'Safe Messages', detectionRate:'Detection Rate',
    breakdown:'Fraud Type Breakdown', recent:'Recent Analyses',
    loading:'Loading data...', noData:'No data yet. Analyze some messages first!',
    noAnalyses:'No analyses yet.',helpline:'Cyber Crime Helpline',
    fraudLabels:{'UPI Fraud':'UPI Fraud','Job Scam':'Job Scam','Lottery Scam':'Lottery Scam','Phishing':'Phishing','Others':'Others','None':'None'},
    riskLabels:{'Safe':'Safe','Suspicious':'Suspicious','High Risk':'High Risk'},
  },
  Telugu: {
    title:'📊 లైవ్ డాష్‌బోర్డ్', sub:'రియల్-టైమ్ స్కామ్ గుర్తింపు గణాంకాలు',
    totalAnalyzed:'మొత్తం విశ్లేషించబడినవి', highRisk:'అధిక ప్రమాదాలు గుర్తించబడ్డాయి',
    safeMsg:'సురక్షిత సందేశాలు', detectionRate:'గుర్తింపు రేటు',
    breakdown:'మోసం రకాల విభజన', recent:'ఇటీవలి విశ్లేషణలు',
    loading:'డేటా లోడ్ అవుతోంది...', noData:'డేటా లేదు. కొన్ని సందేశాలు విశ్లేషించండి!',
    noAnalyses:'విశ్లేషణలు లేవు.', helpline:'సైబర్ క్రైమ్ హెల్ప్‌లైన్',
    fraudLabels:{'UPI Fraud':'యూపీఐ మోసం','Job Scam':'ఉద్యోగ మోసం','Lottery Scam':'లాటరీ మోసం','Phishing':'ఫిషింగ్','Others':'ఇతర మోసం','None':'సురక్షితం'},
    riskLabels:{'Safe':'సురక్షితం','Suspicious':'అనుమానాస్పదం','High Risk':'అధిక ప్రమాదం'},
  },
  Hindi: {
    title:'📊 लाइव डैशबोर्ड', sub:'रियल-टाइम स्कैम डिटेक्शन आँकड़े',
    totalAnalyzed:'कुल विश्लेषित', highRisk:'उच्च जोखिम पकड़े',
    safeMsg:'सुरक्षित संदेश', detectionRate:'डिटेक्शन दर',
    breakdown:'धोखाधड़ी प्रकार विश्लेषण', recent:'हालिया विश्लेषण',
    loading:'डेटा लोड हो रहा है...', noData:'अभी कोई डेटा नहीं। कुछ संदेश जाँचें!',
    noAnalyses:'अभी कोई विश्लेषण नहीं।', helpline:'साइबर क्राइम हेल्पलाइन',
    fraudLabels:{'UPI Fraud':'यूपीआई धोखाधड़ी','Job Scam':'नौकरी धोखाधड़ी','Lottery Scam':'लॉटरी धोखाधड़ी','Phishing':'फिशिंग','Others':'अन्य धोखाधड़ी','None':'सुरक्षित'},
    riskLabels:{'Safe':'सुरक्षित','Suspicious':'संदिग्ध','High Risk':'उच्च जोखिम'},
  },
  Kannada: {
    title:'📊 ಲೈವ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', sub:'ರಿಯಲ್-ಟೈಮ್ ಹಗರಣ ಪತ್ತೆ ಅಂಕಿ ಅಂಶಗಳು',
    totalAnalyzed:'ಒಟ್ಟು ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ', highRisk:'ಅಧಿಕ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ',
    safeMsg:'ಸುರಕ್ಷಿತ ಸಂದೇಶಗಳು', detectionRate:'ಪತ್ತೆ ದರ',
    breakdown:'ವಂಚನೆ ಪ್ರಕಾರ ವಿಭಜನೆ', recent:'ಇತ್ತೀಚಿನ ವಿಶ್ಲೇಷಣೆಗಳು',
    loading:'ಡೇಟಾ ಲೋಡ್ ಆಗುತ್ತಿದೆ...', noData:'ಇನ್ನೂ ಡೇಟಾ ಇಲ್ಲ. ಕೆಲವು ಸಂದೇಶಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ!',
    noAnalyses:'ಇನ್ನೂ ವಿಶ್ಲೇಷಣೆಗಳಿಲ್ಲ.', helpline:'ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯ ವಾಣಿ',
    fraudLabels:{'UPI Fraud':'ಯುಪಿಐ ವಂಚನೆ','Job Scam':'ಉದ್ಯೋಗ ವಂಚನೆ','Lottery Scam':'ಲಾಟರಿ ವಂಚನೆ','Phishing':'ಫಿಶಿಂಗ್','Others':'ಇತರ ವಂಚನೆ','None':'ಸುರಕ್ಷಿತ'},
    riskLabels:{'Safe':'ಸುರಕ್ಷಿತ','Suspicious':'ಅನುಮಾನಾಸ್ಪದ','High Risk':'ಅಧಿಕ ಅಪಾಯ'},
  },
};

const FRAUD_COLORS = {
  'UPI Fraud':'#3b82f6','Job Scam':'#8b5cf6','Lottery Scam':'#f59e0b',
  'Phishing':'#ef4444','Others':'#6b7280','None':'#22c55e',
};

function scoreColor(s) {
  if(s<=30) return '#22c55e'; if(s<=50) return '#facc15'; if(s<=70) return '#f97316'; return '#ef4444';
}

export default function DashboardPage() {
  const [lang,setLang]         = useState('English');
  const [analyses,setAnalyses] = useState([]);
  const [loading,setLoading]   = useState(true);
  const ui = UI[lang];

  useEffect(()=>{
    getRecentAnalyses(50).then(data=>{ setAnalyses(data); setLoading(false); });
  },[]);

  const total    = analyses.length;
  const highRisk = analyses.filter(a=>a.riskLevel==='High Risk').length;
  const safe     = analyses.filter(a=>a.riskLevel==='Safe').length;
  const fraudCounts = {};
  analyses.forEach(a=>{ fraudCounts[a.fraudType]=(fraudCounts[a.fraudType]||0)+1; });
  const recent = analyses.slice(0,5);

  const fLabel = t => ui.fraudLabels[t] ?? t;
  const rLabel = r => ui.riskLabels[r]  ?? r;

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

      {loading ? (
        <div style={{textAlign:'center',padding:60}}>
          <div style={{width:32,height:32,border:'3px solid rgba(99,102,241,0.2)',borderTopColor:'#818CF8',borderRadius:'50%',animation:'spin 0.7s linear infinite',margin:'0 auto 16px'}} />
          <div style={{color:'#64748b'}}>{ui.loading}</div>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:16,marginBottom:32}}>
            {[
              {label:ui.totalAnalyzed, value:total,    icon:'🔍',color:'#3b82f6'},
              {label:ui.highRisk,      value:highRisk, icon:'🚨',color:'#ef4444'},
              {label:ui.safeMsg,       value:safe,     icon:'✅',color:'#22c55e'},
              {label:ui.detectionRate, value:total?`${Math.round((highRisk/total)*100)}%`:'0%', icon:'📈',color:'#f59e0b'},
            ].map((s,i)=>(
              <div key={i} className="card" style={{textAlign:'center',padding:'28px 16px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:16}}>
                <div style={{fontSize:32,marginBottom:8}}>{s.icon}</div>
                <div style={{fontFamily:"'Syne',sans-serif",fontSize:36,fontWeight:800,color:s.color}}>{s.value}</div>
                <div style={{color:'#64748b',fontSize:13,marginTop:4}}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Fraud type breakdown */}
          <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:16,padding:'24px',marginBottom:24}}>
            <h3 style={{fontWeight:700,marginBottom:20,fontFamily:"'Syne',sans-serif"}}>{ui.breakdown}</h3>
            {Object.entries(fraudCounts).map(([type,count])=>(
              <div key={type} style={{marginBottom:14}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6,fontSize:14}}>
                  <span style={{color:'#e2e8f0'}}>{fLabel(type)}</span>
                  <span style={{color:'#94a3b8'}}>{count} ({total?Math.round((count/total)*100):0}%)</span>
                </div>
                <div style={{background:'#1e293b',borderRadius:999,height:8}}>
                  <div style={{width:`${total?(count/total)*100:0}%`,height:'100%',background:FRAUD_COLORS[type]||'#6b7280',borderRadius:999,transition:'width 1s ease'}} />
                </div>
              </div>
            ))}
            {Object.keys(fraudCounts).length===0 && (
              <div style={{color:'#64748b',textAlign:'center',padding:24}}>{ui.noData}</div>
            )}
          </div>

          {/* Recent analyses */}
          <div style={{background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:16,padding:'24px'}}>
            <h3 style={{fontWeight:700,marginBottom:20,fontFamily:"'Syne',sans-serif"}}>{ui.recent}</h3>
            {recent.length===0 ? (
              <div style={{color:'#64748b',textAlign:'center',padding:24}}>{ui.noAnalyses}</div>
            ) : recent.map((a,i)=>{
              const sc = scoreColor(a.scamScore);
              return (
                <div key={a.id||i} style={{display:'flex',alignItems:'center',gap:16,padding:'14px 0',borderBottom:i<recent.length-1?'1px solid #1e293b':'none'}}>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,color:sc,minWidth:50}}>
                    {a.riskLevel==='Safe'?'✅':a.scamScore}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:'#e2e8f0',marginBottom:4,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                      {a.message?.substring(0,80)}...
                    </div>
                    <span style={{fontSize:11,color:FRAUD_COLORS[a.fraudType]||'#6b7280'}}>{fLabel(a.fraudType)}</span>
                  </div>
                  <span style={{fontSize:11,fontWeight:700,padding:'4px 12px',borderRadius:999,background:`${sc}18`,border:`1px solid ${sc}35`,color:sc,whiteSpace:'nowrap'}}>
                    {rLabel(a.riskLevel)}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Helpline bar */}
      <div style={{position:'fixed',bottom:0,left:0,right:0,zIndex:100,background:'linear-gradient(90deg,rgba(120,12,12,0.97),rgba(153,27,27,0.97))',backdropFilter:'blur(14px)',borderTop:'1px solid rgba(239,68,68,0.3)',padding:'10px 28px',display:'flex',alignItems:'center',justifyContent:'center',gap:22,flexWrap:'wrap'}}>
        <span style={{fontSize:13,color:'#FCA5A5',fontWeight:700}}>🚨 {ui.helpline}</span>
        <a href="tel:1930" style={{fontSize:18,fontFamily:"'Syne',sans-serif",fontWeight:900,color:'#FFF',textDecoration:'none',padding:'5px 20px',borderRadius:9,background:'rgba(239,68,68,0.5)',border:'1px solid rgba(239,68,68,0.7)'}}>📞 1930</a>
        <span style={{fontSize:12,color:'#FCA5A5',opacity:0.8}}>cybercrime.gov.in</span>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing:border-box; }
      `}</style>
    </main>
  );
}