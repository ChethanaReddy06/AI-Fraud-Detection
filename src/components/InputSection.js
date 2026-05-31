import React, { useState, useRef, useCallback } from 'react';

const TABS = ['📝 Text', '🖼️ Screenshot', '🎙️ Voice'];

const OCR_LANGUAGES = [
  { code: 'eng',     label: '🇬🇧 English' },
  { code: 'hin',     label: '🇮🇳 Hindi' },
  { code: 'tel',     label: '🇮🇳 Telugu' },
  { code: 'eng+hin', label: '🌐 EN + Hindi' },
  { code: 'eng+tel', label: '🌐 EN + Telugu' },
];

const HIGHLIGHT_KEYWORDS = [
  'upi','paytm','gpay','phonepe','kyc','otp','password','pin',
  'won','winner','prize','lottery','lakh','crore','kbc',
  'work from home','earn','registration fee','joining fee',
  'click','link','verify','http','suspended','blocked','urgent',
  'send money','transfer','fee','pay','deposit','whatsapp',
];

function highlightText(text) {
  if (!text) return '';
  const pattern = new RegExp(
    `(${HIGHLIGHT_KEYWORDS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'
  );
  return text.split(pattern).map((part, i) =>
    pattern.test(part)
      ? `<mark style="background:rgba(239,68,68,0.3);color:#fca5a5;border-radius:3px;padding:0 2px;font-weight:600">${part}</mark>`
      : part.replace(/\n/g, '<br/>')
  ).join('');
}

export default function InputSection({ onSubmit, loading }) {
  const [activeTab, setActiveTab]       = useState(0);
  const [text, setText]                 = useState('');
  const [ocrLoading, setOcrLoading]     = useState(false);
  const [ocrProgress, setOcrProgress]   = useState('');
  const [ocrLang, setOcrLang]           = useState('eng');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName]       = useState('');
  const [dragOver, setDragOver]         = useState(false);
  const [listening, setListening]       = useState(false);
  const [voiceLang, setVoiceLang]       = useState('en-IN');
  const [ocrDone, setOcrDone]           = useState(false);
  const [confidence, setConfidence]     = useState(null);
  const fileRef        = useRef();
  const recognitionRef = useRef(null);

  async function processImage(file) {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPG, PNG, WebP)');
      return;
    }
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
    setImageName(file.name);
    setOcrLoading(true);
    setOcrDone(false);
    setText('');
    setConfidence(null);
    setOcrProgress('🔄 Loading OCR engine...');
    try {
      const { createWorker } = await import('tesseract.js');
      setOcrProgress(`📥 Loading ${ocrLang} language model...`);
      const worker = await createWorker(ocrLang, 1, {
        logger: m => {
          if (m.status === 'recognizing text') {
            setOcrProgress(`🔍 Reading text: ${Math.round(m.progress * 100)}%`);
          } else if (m.status === 'loading language traineddata') {
            setOcrProgress(`📥 Loading language data...`);
          }
        }
      });
      setOcrProgress('🧠 Extracting text...');
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const extracted = data.text?.trim();
      const conf = Math.round(data.confidence || 0);
      setConfidence(conf);
      if (!extracted || extracted.length < 5) {
        setOcrProgress('⚠️ No text found. Try a clearer image or change language.');
      } else {
        setText(extracted);
        setOcrDone(true);
        setOcrProgress(`✅ Done! ${extracted.length} characters extracted (${conf}% accuracy)`);
      }
    } catch (err) {
      setOcrProgress('❌ OCR failed. Please type the message manually.');
    }
    setOcrLoading(false);
  }

  const handleDrop = useCallback(e => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processImage(file);
  }, [ocrLang]);

  async function handlePasteImage() {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        for (const type of item.types) {
          if (type.startsWith('image/')) {
            const blob = await item.getType(type);
            processImage(new File([blob], 'clipboard.png', { type }));
            return;
          }
        }
      }
      alert('No image in clipboard. Take a screenshot first then try again.');
    } catch {
      alert('Clipboard access denied. Please use the Browse File button instead.');
    }
  }

  function clearImage() {
    setImagePreview(null);
    setImageName('');
    setText('');
    setOcrDone(false);
    setOcrProgress('');
    setConfidence(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  function toggleVoice() {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input not supported. Please use Chrome browser.');
      return;
    }
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = voiceLang;
    rec.interimResults = true;
    rec.onresult = e => setText(Array.from(e.results).map(r => r[0].transcript).join(''));
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    recognitionRef.current = rec;
    setListening(true);
  }

  const foundKeywords = text
    ? HIGHLIGHT_KEYWORDS.filter(k => text.toLowerCase().includes(k))
    : [];

  return (
    <div className="card" style={{ maxWidth: 700, margin: '0 auto' }}>

      {/* Tabs */}
      <div style={{ display:'flex', gap:4, marginBottom:20, background:'#0a0f1e', borderRadius:10, padding:4 }}>
        {TABS.map((tab, i) => (
          <button key={i} onClick={() => setActiveTab(i)} style={{
            flex:1, padding:'10px', borderRadius:8, border:'none',
            background: activeTab===i ? 'linear-gradient(135deg,#3b82f6,#06b6d4)' : 'transparent',
            color: activeTab===i ? 'white' : '#64748b',
            fontFamily:'Space Grotesk,sans-serif', fontSize:14, fontWeight:600,
            cursor:'pointer', transition:'all 0.2s',
          }}>{tab}</button>
        ))}
      </div>

      {/* ── TEXT TAB ─────────────────────────────────────────────── */}
      {activeTab === 0 && (
        <div>
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder="Paste suspicious SMS, WhatsApp or email message here..."
            rows={5} style={{
              width:'100%', background:'#0a0f1e', border:'1px solid #1e3a5f',
              borderRadius:10, padding:16, color:'#f1f5f9',
              fontFamily:'Space Grotesk,sans-serif', fontSize:15,
              resize:'vertical', outline:'none', lineHeight:1.6, boxSizing:'border-box',
            }}
          />
          {foundKeywords.length > 0 && (
            <div style={{ marginTop:8, display:'flex', flexWrap:'wrap', gap:6 }}>
              {foundKeywords.slice(0,6).map((kw,i) => (
                <span key={i} style={{
                  background:'rgba(239,68,68,0.15)', color:'#fca5a5',
                  border:'1px solid rgba(239,68,68,0.3)',
                  padding:'2px 8px', borderRadius:999, fontSize:11,
                }}>⚠️ {kw}</span>
              ))}
              {foundKeywords.length > 6 && (
                <span style={{ color:'#64748b', fontSize:11 }}>+{foundKeywords.length-6} more</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── SCREENSHOT TAB ──────────────────────────────────────── */}
      {activeTab === 1 && (
        <div>
          {/* Language picker */}
          <div style={{ marginBottom:12 }}>
            <div style={{ color:'#64748b', fontSize:12, marginBottom:6, fontWeight:600 }}>
              🌐 Select screenshot language for better accuracy:
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {OCR_LANGUAGES.map(l => (
                <button key={l.code} onClick={() => setOcrLang(l.code)} style={{
                  padding:'5px 12px', borderRadius:8, cursor:'pointer',
                  fontSize:12, fontWeight:600, transition:'all 0.2s',
                  background: ocrLang===l.code ? 'linear-gradient(135deg,#3b82f6,#06b6d4)' : '#0a0f1e',
                  color: ocrLang===l.code ? 'white' : '#64748b',
                  border: ocrLang===l.code ? 'none' : '1px solid #1e3a5f',
                }}>{l.label}</button>
              ))}
            </div>
          </div>

          {/* Drop zone or preview */}
          {!imagePreview ? (
            <div
              onDrop={handleDrop}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              style={{
                border: `2px dashed ${dragOver ? '#3b82f6' : '#1e3a5f'}`,
                borderRadius:12, padding:36, textAlign:'center', cursor:'pointer',
                background: dragOver ? 'rgba(59,130,246,0.08)' : '#0a0f1e',
                transition:'all 0.2s',
              }}
            >
              <div style={{ fontSize:52, marginBottom:12 }}>{dragOver ? '📂' : '📸'}</div>
              <div style={{ color:'#94a3b8', fontSize:15, marginBottom:12 }}>
                {dragOver ? 'Drop it here!' : 'Upload or drop a screenshot'}
              </div>
              <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap' }}>
                <button onClick={() => fileRef.current.click()} style={{
                  padding:'9px 18px', borderRadius:8, border:'none',
                  background:'linear-gradient(135deg,#3b82f6,#06b6d4)',
                  color:'white', fontSize:13, cursor:'pointer', fontWeight:600,
                }}>📁 Browse File</button>
                <button onClick={handlePasteImage} style={{
                  padding:'9px 18px', borderRadius:8, cursor:'pointer',
                  background:'#0a0f1e', color:'#94a3b8', fontSize:13,
                  border:'1px solid #1e3a5f', fontWeight:600,
                }}>📋 Paste Screenshot</button>
              </div>
              <div style={{ color:'#475569', fontSize:11, marginTop:10 }}>
                Supports JPG · PNG · WebP · Drag & Drop · Paste from Clipboard
              </div>
            </div>
          ) : (
            <div>
              {/* Image preview */}
              <div style={{ borderRadius:10, overflow:'hidden', border:'1px solid #1e3a5f', position:'relative', marginBottom:10 }}>
                <img src={imagePreview} alt="uploaded"
                  style={{ width:'100%', maxHeight:200, objectFit:'contain', background:'#0a0f1e', display:'block' }} />
                <button onClick={clearImage} style={{
                  position:'absolute', top:8, right:8,
                  background:'rgba(0,0,0,0.75)', color:'white',
                  border:'none', borderRadius:'50%', width:28, height:28,
                  cursor:'pointer', fontSize:14, display:'flex',
                  alignItems:'center', justifyContent:'center',
                }}>✕</button>
                <div style={{
                  position:'absolute', bottom:0, left:0, right:0,
                  background:'rgba(0,0,0,0.65)', padding:'5px 10px',
                  fontSize:11, color:'#94a3b8', display:'flex', justifyContent:'space-between',
                }}>
                  <span>📎 {imageName}</span>
                  {confidence !== null && (
                    <span style={{ color: confidence>70 ? '#22c55e' : confidence>40 ? '#f59e0b' : '#ef4444' }}>
                      OCR accuracy: {confidence}%
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => fileRef.current.click()} style={{
                width:'100%', padding:'7px', borderRadius:8, marginBottom:8,
                background:'transparent', border:'1px dashed #1e3a5f',
                color:'#64748b', fontSize:12, cursor:'pointer',
              }}>🔄 Upload different image</button>
            </div>
          )}

          <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }}
            onChange={e => { if (e.target.files[0]) processImage(e.target.files[0]); }} />

          {/* OCR progress bar */}
          {ocrProgress && (
            <div style={{
              marginTop:10, padding:'10px 14px', borderRadius:8,
              background: ocrDone ? 'rgba(34,197,94,0.1)' : 'rgba(59,130,246,0.1)',
              border: `1px solid ${ocrDone ? 'rgba(34,197,94,0.3)' : 'rgba(59,130,246,0.3)'}`,
              color: ocrDone ? '#86efac' : '#93c5fd',
              fontSize:13, display:'flex', alignItems:'center', gap:8,
            }}>
              {ocrLoading && (
                <div style={{
                  width:14, height:14, border:'2px solid #3b82f6',
                  borderTopColor:'transparent', borderRadius:'50%',
                  animation:'spin 0.8s linear infinite', flexShrink:0,
                }} />
              )}
              {ocrProgress}
            </div>
          )}

          {/* Extracted text */}
          {text && !ocrLoading && (
            <div style={{ marginTop:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                <div style={{ color:'#64748b', fontSize:12, fontWeight:600 }}>
                  📄 Extracted Text
                  {foundKeywords.length > 0 && (
                    <span style={{
                      marginLeft:6, background:'rgba(239,68,68,0.2)',
                      color:'#fca5a5', padding:'1px 7px', borderRadius:999, fontSize:11,
                    }}>⚠️ {foundKeywords.length} suspicious words found</span>
                  )}
                </div>
                <button onClick={() => setText('')} style={{
                  background:'none', border:'none', color:'#475569', fontSize:11, cursor:'pointer',
                }}>✕ Clear</button>
              </div>

              {/* Highlighted keyword preview */}
              {foundKeywords.length > 0 && (
                <div style={{
                  padding:12, borderRadius:8, background:'#0a0f1e',
                  border:'1px solid rgba(239,68,68,0.3)',
                  fontSize:13, lineHeight:1.8, color:'#e2e8f0',
                  marginBottom:8, maxHeight:110, overflowY:'auto',
                  whiteSpace:'pre-wrap', wordBreak:'break-word',
                }}
                  dangerouslySetInnerHTML={{ __html: highlightText(text) }}
                />
              )}

              {/* Editable textarea */}
              <textarea value={text} onChange={e => setText(e.target.value)} rows={4}
                style={{
                  width:'100%', background:'#0a0f1e', border:'1px solid #1e3a5f',
                  borderRadius:10, padding:12, color:'#f1f5f9',
                  fontFamily:'Space Grotesk,sans-serif', fontSize:13,
                  resize:'vertical', outline:'none', lineHeight:1.6, boxSizing:'border-box',
                }}
                placeholder="Edit extracted text if OCR made mistakes..."
              />
              <div style={{ color:'#475569', fontSize:11, marginTop:4 }}>
                ✏️ You can edit the text above if OCR made any mistakes before analyzing
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── VOICE TAB ───────────────────────────────────────────── */}
      {activeTab === 2 && (
        <div style={{ textAlign:'center', padding:'10px 0' }}>
          <div style={{ display:'flex', gap:6, justifyContent:'center', marginBottom:20, flexWrap:'wrap' }}>
            {[
              { code:'en-IN', label:'🇬🇧 English' },
              { code:'hi-IN', label:'🇮🇳 Hindi' },
              { code:'te-IN', label:'🇮🇳 Telugu' },
            ].map(l => (
              <button key={l.code} onClick={() => setVoiceLang(l.code)} style={{
                padding:'6px 14px', borderRadius:8, border:'none', cursor:'pointer',
                fontSize:12, fontWeight:600, transition:'all 0.2s',
                background: voiceLang===l.code ? 'linear-gradient(135deg,#3b82f6,#06b6d4)' : '#0a0f1e',
                color: voiceLang===l.code ? 'white' : '#64748b',
                border: voiceLang===l.code ? 'none' : '1px solid #1e3a5f',
              }}>{l.label}</button>
            ))}
          </div>

          <div style={{ position:'relative', display:'inline-block', marginBottom:16 }}>
            {listening && <>
              <div style={{ position:'absolute', inset:-16, borderRadius:'50%', background:'rgba(239,68,68,0.15)', animation:'ripple 1.2s ease-out infinite' }} />
              <div style={{ position:'absolute', inset:-8, borderRadius:'50%', background:'rgba(239,68,68,0.2)', animation:'ripple 1.2s ease-out infinite 0.4s' }} />
            </>}
            <button onClick={toggleVoice} style={{
              width:90, height:90, borderRadius:'50%', border:'none',
              background: listening ? 'radial-gradient(circle,#ef4444,#b91c1c)' : 'linear-gradient(135deg,#3b82f6,#06b6d4)',
              fontSize:36, cursor:'pointer', position:'relative',
              boxShadow: listening ? '0 0 40px rgba(239,68,68,0.5)' : '0 0 30px rgba(59,130,246,0.3)',
              transition:'all 0.3s',
            }}>{listening ? '⏹️' : '🎙️'}</button>
          </div>

          <div style={{ color: listening ? '#ef4444' : '#94a3b8', fontWeight:600, marginBottom:6 }}>
            {listening ? '🔴 Listening... Speak now' : 'Tap mic to start speaking'}
          </div>
          <div style={{ color:'#475569', fontSize:12, marginBottom:16 }}>
            Speaking in: {voiceLang==='en-IN' ? 'English' : voiceLang==='hi-IN' ? 'Hindi (हिंदी)' : 'Telugu (తెలుగు)'}
          </div>

          {text && (
            <textarea value={text} onChange={e => setText(e.target.value)} rows={3}
              style={{
                width:'100%', background:'#0a0f1e', border:'1px solid #1e3a5f',
                borderRadius:10, padding:12, color:'#f1f5f9',
                fontFamily:'Space Grotesk,sans-serif', fontSize:14,
                resize:'vertical', outline:'none', boxSizing:'border-box',
              }}
            />
          )}
        </div>
      )}

      {/* Submit */}
      <button className="btn btn-primary" onClick={() => text.trim() && onSubmit(text.trim())}
        disabled={!text.trim() || loading || ocrLoading}
        style={{ width:'100%', marginTop:16, justifyContent:'center', padding:'14px', fontSize:16 }}>
        {loading ? <><div className="spinner"></div> Analyzing...</>
          : ocrLoading ? <><div className="spinner"></div> Reading image...</>
          : '🔍 Check Now'}
      </button>

      <style>{`
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes ripple { 0%{transform:scale(0.8);opacity:1} 100%{transform:scale(1.8);opacity:0} }
      `}</style>
    </div>
  );
}