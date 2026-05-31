import React, { useState, useRef, useCallback } from 'react';
import { MessageSquare, Image, Mic, MicOff, Upload, Loader2 } from 'lucide-react';
import { createWorker } from 'tesseract.js';

interface InputSectionProps {
  onSubmit: (message: string) => void;
  loading: boolean;
}

type Tab = 'text' | 'screenshot' | 'voice';

const HIGHLIGHT_KW = [
  'upi','paytm','gpay','phonepe','kyc','otp','password','won','winner',
  'prize','lottery','lakh','crore','kbc','work from home','earn',
  'registration fee','click','link','http','suspended','urgent','fee','pay',
];

const InputSection: React.FC<InputSectionProps> = ({ onSubmit, loading }) => {
  const [activeTab, setActiveTab]       = useState<Tab>('text');
  const [message, setMessage]           = useState('');
  const [isListening, setIsListening]   = useState(false);
  const [voiceLang, setVoiceLang]       = useState('en-IN');
  const [liveText, setLiveText]         = useState('');
  const [ocrLoading, setOcrLoading]     = useState(false);
  const [ocrProgress, setOcrProgress]   = useState(0);
  const [ocrDone, setOcrDone]           = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragOver, setDragOver]         = useState(false);

  const fileInputRef  = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const liveRef        = useRef('');

  const handleSubmit = () => {
    if (message.trim()) onSubmit(message.trim());
  };

  // ── Continuous voice with no auto-cutoff ──────────────────────────
  const startListening = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Voice input requires Chrome browser.'); return; }

    liveRef.current = '';
    setLiveText('');
    setIsListening(true);

    const rec = new SR();
    rec.lang           = voiceLang;
    rec.continuous     = true;   // ← keeps listening, doesn't cut off
    rec.interimResults = true;

    rec.onresult = (e: any) => {
      let final = '', interim = '';
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
        else interim += e.results[i][0].transcript;
      }
      liveRef.current = final;
      setLiveText((final + interim).trim());
    };

    rec.onerror = (e: any) => {
      if (e.error === 'no-speech') return; // silence — keep going
      setIsListening(false);
    };

    rec.onend = () => {
      // Chrome auto-stops after ~60s — restart if still active
      if (recognitionRef.current?._active) {
        try { rec.start(); } catch(_) {}
      }
    };

    recognitionRef.current = rec;
    recognitionRef.current._active = true;
    rec.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current._active = false;
      recognitionRef.current.stop();
    }
    setIsListening(false);
    const captured = liveRef.current.trim() || liveText.trim();
    if (captured) {
      setMessage(captured);
      setLiveText('');
    }
  };

  const toggleVoice = () => {
    if (isListening) stopListening();
    else startListening();
  };

  // ── OCR ───────────────────────────────────────────────────────────
  const processImage = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setOcrLoading(true);
    setOcrProgress(0);
    setOcrDone(false);

    try {
      const worker = await createWorker('eng', 1, {
        logger: (m: any) => {
          if (m.status === 'recognizing text')
            setOcrProgress(Math.floor(m.progress * 100));
        },
      });
      const { data: { text } } = await worker.recognize(file);
      await worker.terminate();
      if (text.trim()) {
        setMessage(text.trim());
        setOcrDone(true);
      }
    } catch (_) {
      alert('OCR failed. Try a clearer image or type manually.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImage(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processImage(file);
  }, []);

  // keyword badges
  const foundKW = message
    ? HIGHLIGHT_KW.filter(k => message.toLowerCase().includes(k))
    : [];

  const VOICE_LANGS = [
    { code: 'en-IN', label: '🇬🇧 English' },
    { code: 'hi-IN', label: '🇮🇳 Hindi' },
    { code: 'te-IN', label: '🇮🇳 Telugu' },
  ];

  const tabs = [
    { id: 'text' as Tab,       label: 'Text / SMS',  icon: MessageSquare },
    { id: 'screenshot' as Tab, label: 'Screenshot',  icon: Image },
    { id: 'voice' as Tab,      label: '🎙️ Voice',    icon: Mic },
  ];

  return (
    <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              activeTab === id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Icon size={15} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className="p-4">
        {/* ── TEXT TAB ──────────────────────────────────────────── */}
        {activeTab === 'text' && (
          <div>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Paste suspicious SMS, WhatsApp, or email message here..."
              className="w-full h-36 bg-gray-900 text-gray-100 rounded-xl p-3 text-sm resize-none border border-gray-600 focus:outline-none focus:border-blue-500 placeholder-gray-500"
            />
            {foundKW.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {foundKW.slice(0, 6).map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-full text-xs"
                    style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' }}>
                    ⚠️ {kw}
                  </span>
                ))}
                {foundKW.length > 6 && (
                  <span className="text-xs text-gray-500 py-0.5">+{foundKW.length - 6} more</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── SCREENSHOT TAB ─────────────────────────────────── */}
        {activeTab === 'screenshot' && (
          <div>
            {!imagePreview ? (
              <div
                className={`flex flex-col items-center justify-center h-36 border-2 border-dashed rounded-xl transition-colors cursor-pointer ${dragOver ? 'border-blue-400 bg-blue-900/20' : 'border-gray-600 hover:border-blue-500'}`}
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
              >
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                {ocrLoading ? (
                  <div className="text-center">
                    <Loader2 className="animate-spin text-blue-400 mx-auto mb-2" size={28} />
                    <p className="text-sm text-gray-400">Reading text from image... {ocrProgress}%</p>
                    <div className="w-32 h-1 bg-gray-700 rounded-full mt-2 mx-auto overflow-hidden">
                      <div className="h-full bg-blue-500 transition-all" style={{ width: `${ocrProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="text-gray-400 mx-auto mb-2" size={28} />
                    <p className="text-sm text-gray-300 font-medium">Upload or drag & drop screenshot</p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG, WebP supported</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-gray-600 mb-2">
                <img src={imagePreview} alt="uploaded" className="w-full max-h-48 object-contain bg-gray-900" />
                <button
                  onClick={() => { setImagePreview(null); setOcrDone(false); }}
                  className="absolute top-2 right-2 bg-black/70 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                >✕</button>
                {ocrDone && (
                  <div className="absolute bottom-0 left-0 right-0 bg-green-900/80 text-green-300 text-xs px-3 py-1">
                    ✅ Text extracted successfully
                  </div>
                )}
              </div>
            )}

            {/* Show extracted text */}
            {message && !ocrLoading && activeTab === 'screenshot' && (
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={3}
                className="w-full mt-2 bg-gray-900 text-gray-100 rounded-xl p-3 text-sm resize-none border border-gray-600 focus:outline-none focus:border-blue-500"
                placeholder="Extracted text appears here — edit if needed..."
              />
            )}
          </div>
        )}

        {/* ── VOICE TAB ──────────────────────────────────────── */}
        {activeTab === 'voice' && (
          <div className="flex flex-col items-center gap-3 py-2">
            {/* Language selector */}
            <div className="flex gap-2">
              {VOICE_LANGS.map(l => (
                <button
                  key={l.code}
                  onClick={() => setVoiceLang(l.code)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    voiceLang === l.code
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-400 hover:text-white'
                  }`}
                >{l.label}</button>
              ))}
            </div>

            {/* Mic button */}
            <div className="relative flex items-center justify-center">
              {isListening && [0, 1].map(i => (
                <div key={i} className="absolute rounded-full"
                  style={{
                    width: 80 + i * 30, height: 80 + i * 30,
                    background: `rgba(239,68,68,${0.15 - i * 0.06})`,
                    animation: `ripple ${1 + i * 0.4}s ease-out infinite ${i * 0.3}s`,
                  }}
                />
              ))}
              <button
                onClick={toggleVoice}
                className={`relative z-10 p-5 rounded-full transition-all ${
                  isListening
                    ? 'bg-red-500 scale-110 shadow-lg shadow-red-500/40'
                    : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/30'
                }`}
              >
                {isListening
                  ? <MicOff size={28} className="text-white" />
                  : <Mic size={28} className="text-white" />}
              </button>
            </div>

            {/* Status */}
            <div className="text-center">
              <p className={`text-sm font-semibold ${isListening ? 'text-red-400' : 'text-gray-400'}`}>
                {isListening ? '🔴 Listening... tap ⏹ to stop & analyze' : 'Tap mic to speak the suspicious message'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {isListening
                  ? `Speaking in: ${VOICE_LANGS.find(l => l.code === voiceLang)?.label}`
                  : 'Supports English · Hindi · Telugu'}
              </p>
            </div>

            {/* Live transcript */}
            {liveText && (
              <div className="w-full bg-gray-900 rounded-xl p-3 border border-gray-600 text-gray-300 text-sm italic max-h-20 overflow-y-auto">
                💬 "{liveText}"
              </div>
            )}

            {/* Captured message preview */}
            {message && !isListening && (
              <div className="w-full">
                <p className="text-xs text-green-400 mb-1">✅ Voice captured — ready to analyze</p>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={2}
                  className="w-full bg-gray-900 text-gray-100 rounded-xl p-3 text-sm resize-none border border-green-600/50 focus:outline-none"
                />
              </div>
            )}
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!message.trim() || loading || ocrLoading}
          className="mt-3 w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <><Loader2 className="animate-spin" size={18} />Analyzing...</>
          ) : (
            '🔍 Check Now'
          )}
        </button>
      </div>

      <style>{`
        @keyframes ripple { 0%{transform:scale(0.8);opacity:1} 100%{transform:scale(1.8);opacity:0} }
      `}</style>
    </div>
  );
};

export default InputSection;