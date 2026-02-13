
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Phone as PhoneIcon, PhoneOff, Mic, MicOff, 
  Volume2, VolumeX, Grid3X3, Users, 
  Send, Sparkles, Star, Image as ImageIcon, Search, Settings, 
  Activity, Sliders, BrainCircuit, Signal, Play, RotateCcw, Settings2, X, AlertCircle, Type,
  Globe, Key, Cpu, Link as LinkIcon, RefreshCw, Cloud, Save, Loader2, CheckCircle2,
  Palette
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { Contact, MemoryEvent } from '../types';

// --- Types ---
interface TranscriptItem {
  id: string;
  sender: 'me' | 'other';
  name: string;
  text: string;
}

// 氛围白噪音库 (雨声, 风声, 夜晚, 咖啡馆)
const AMBIENT_SOUNDS = [
  'https://files.catbox.moe/275306.mp3', // Light Rain
  'https://files.catbox.moe/s1l77m.mp3', // Soft Wind
  'https://files.catbox.moe/w89042.mp3', // Night Crickets
];

const CHARACTER_DEFAULT_BGS: Record<string, string> = {
  'npc_xia': 'https://pic1.imgdb.cn/item/69884436bfed04682f94d7ad.jpg',
  'npc_01': 'https://pic1.imgdb.cn/item/698844cbbfed04682f94d7c4.jpg', 
  'npc_02': 'https://pic1.imgdb.cn/item/6988456cbfed04682f94d7e0.jpg'
};
const GLOBAL_DEFAULT_BG = 'https://files.catbox.moe/zcnx2o.jpg';
const CONTACTS_DEFAULT_BG = 'https://pic1.imgdb.cn/item/69887aee956625ad535772b2.jpg'; 

const formatTimer = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

// --- Components ---

// 飘雪特效组件 (复用自 MusicApp)
const Snowfall: React.FC = () => {
  const snow = useMemo(() => Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100 + '%',
    duration: Math.random() * 10 + 10 + 's',
    delay: Math.random() * 5 + 's',
    size: Math.random() * 4 + 2 + 'px',
    opacity: Math.random() * 0.4 + 0.1
  })), []);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden mix-blend-overlay">
      {snow.map(s => (
        <div 
          key={s.id} 
          className="absolute top-[-10px] bg-white rounded-full animate-snowfall shadow-[0_0_5px_rgba(255,255,255,0.8)]" 
          style={{ 
            left: s.left, 
            width: s.size, 
            height: s.size, 
            opacity: s.opacity,
            animationDuration: s.duration,
            animationDelay: s.delay
          }} 
        />
      ))}
      <style>{`
        @keyframes snowfall { 
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; } 
          20% { opacity: 1; } 
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; } 
        } 
        .animate-snowfall { animation: snowfall linear infinite; }
      `}</style>
    </div>
  );
};

const PulseAvatar: React.FC<{ src: string; isTalking: boolean; isThinking: boolean }> = ({ src, isTalking, isThinking }) => (
  <div className="relative flex items-center justify-center my-6 transition-all duration-700 z-10">
    {isTalking && (
      <>
        <div className="absolute w-32 h-32 rounded-full border-2 border-white/30 animate-pulse-ring" />
        <div className="absolute w-40 h-40 rounded-full border border-white/10 animate-pulse-ring-delayed" />
      </>
    )}
    {isThinking && (
      <>
        <div className="absolute w-32 h-32 rounded-full border-2 border-white/40 animate-pulse-ring" style={{ animationDuration: '2s' }} />
        <div className="absolute w-36 h-36 rounded-full bg-white/5 blur-xl animate-pulse" />
      </>
    )}
    <div className={`relative w-28 h-28 rounded-full p-1 backdrop-blur-md border shadow-2xl transition-all duration-500 ${isThinking ? 'border-white/60 scale-105 shadow-[0_0_30px_rgba(255,255,255,0.3)]' : 'border-white/40 bg-white/10'}`}>
        <div className="w-full h-full rounded-full overflow-hidden border border-white/30 shadow-inner">
            <img src={src} className={`w-full h-full object-cover transition-transform duration-[5s] ${isTalking ? 'scale-110' : 'scale-100'}`} alt="头像" />
        </div>
    </div>
  </div>
);

const PhoneApp: React.FC = () => {
  const { contacts, currentUser, updateContact, systemTime } = useCharacters();
  const { settings } = useSettings();
  
  // Navigation & State
  const [view, setView] = useState<'contacts' | 'connected'>('contacts');
  const [activeCall, setActiveCall] = useState<Contact | null>(null);
  const [callStatus, setCallStatus] = useState<'calling' | 'connected' | 'ended'>('ended');
  
  // Call Logic
  const [timer, setTimer] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [userInput, setUserInput] = useState('');
  
  // Flags
  const [isThinking, setIsThinking] = useState(false); 
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(true); 
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals
  const [showTextConfig, setShowTextConfig] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Styling
  const [textStyle, setTextStyle] = useState<{size: number, color: string}>({ size: 14, color: '#0f172a' }); 
  const [wallpapers, setWallpapers] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('nova_phone_wallpapers_v2') || '{}'); } catch { return {}; }
  });
  const [contactsWallpaper, setContactsWallpaper] = useState<string>(() => {
    return localStorage.getItem('nova_phone_contacts_bg') || CONTACTS_DEFAULT_BG;
  });

  // Refs
  const subtitleRef = useRef<HTMLDivElement>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null); // For Ambient Sound
  
  // Ringtone Ref
  const ringtoneCtxRef = useRef<AudioContext | null>(null);

  // --- Effects ---

  // Connect Timer
  useEffect(() => { 
      let interval: any; 
      if (callStatus === 'connected') { 
          interval = setInterval(() => setTimer(t => t + 1), 1000); 
      } 
      return () => clearInterval(interval); 
  }, [callStatus]);

  // Auto Scroll
  useEffect(() => { 
      if (subtitleRef.current) subtitleRef.current.scrollTop = subtitleRef.current.scrollHeight; 
  }, [transcript, isThinking]);

  // Ambient Sound Logic (Replaces TTS)
  useEffect(() => {
    if (callStatus === 'connected') {
      playAmbientSound();
    } else {
      stopAmbientSound();
    }
    return () => stopAmbientSound();
  }, [callStatus]);

  const playAmbientSound = () => {
    if (!htmlAudioRef.current) htmlAudioRef.current = new Audio();
    
    // Randomly pick a sound
    const randomSound = AMBIENT_SOUNDS[Math.floor(Math.random() * AMBIENT_SOUNDS.length)];
    
    htmlAudioRef.current.src = randomSound;
    htmlAudioRef.current.loop = true;
    htmlAudioRef.current.volume = 0.2; // Keep it subtle
    htmlAudioRef.current.play().catch(e => console.log("Ambient play failed", e));
  };

  const stopAmbientSound = () => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current.src = "";
    }
  };

  // --- K-Drama Ringtone Generator (Updated) ---
  const startRinging = () => {
    stopRinging(); 

    try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        ringtoneCtxRef.current = ctx;
        
        const masterGain = ctx.createGain();
        masterGain.connect(ctx.destination);
        masterGain.gain.value = 0.4; 

        // Reverb Effect (Convolver) to make it dreamy
        const convolver = ctx.createConvolver();
        const rate = ctx.sampleRate;
        const length = rate * 2; 
        const impulse = ctx.createBuffer(2, length, rate);
        const impulseL = impulse.getChannelData(0);
        const impulseR = impulse.getChannelData(1);
        for (let i = 0; i < length; i++) {
            const decay = Math.pow(1 - i / length, 3);
            impulseL[i] = (Math.random() * 2 - 1) * decay;
            impulseR[i] = (Math.random() * 2 - 1) * decay;
        }
        convolver.buffer = impulse;
        
        const dryGain = ctx.createGain(); 
        const wetGain = ctx.createGain(); 
        dryGain.gain.value = 0.7;
        wetGain.gain.value = 0.3;
        
        masterGain.disconnect();
        masterGain.connect(dryGain);
        masterGain.connect(wetGain);
        
        dryGain.connect(ctx.destination);
        wetGain.connect(convolver);
        convolver.connect(ctx.destination);

        // Chords: Fmaj7 -> G7 -> Em7 -> Am7
        const chords = [
            [349.23, 440.00, 523.25, 659.25], 
            [392.00, 493.88, 587.33, 698.46], 
            [329.63, 392.00, 493.88, 587.33], 
            [440.00, 523.25, 659.25, 783.99]  
        ];

        let chordIndex = 0;
        let nextNoteTime = ctx.currentTime;

        const playChord = (frequencies: number[], time: number) => {
            frequencies.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = i % 2 === 0 ? 'triangle' : 'sine';
                osc.frequency.value = freq;
                
                const startTime = time + i * 0.05; 
                
                gain.gain.setValueAtTime(0, startTime);
                gain.gain.linearRampToValueAtTime(0.15, startTime + 0.1); 
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + 2.0); 
                
                osc.connect(gain);
                gain.connect(masterGain);
                
                osc.start(startTime);
                osc.stop(startTime + 2.5);
            });
        };

        const scheduleLoop = () => {
            playChord(chords[chordIndex], nextNoteTime);
            chordIndex = (chordIndex + 1) % chords.length;
            nextNoteTime += 2.5; 
        };

        scheduleLoop();
        
        const loopInterval = setInterval(() => {
            if(ctx.state === 'closed') return;
            if (nextNoteTime < ctx.currentTime + 3) {
                scheduleLoop();
            }
        }, 1000);

        (ctx as any)._ringInterval = loopInterval;

    } catch (e) {
        console.error("Audio init failed", e);
    }
  };

  const stopRinging = () => {
    if (ringtoneCtxRef.current) {
      const ctx = ringtoneCtxRef.current;
      if ((ctx as any)._ringInterval) clearInterval((ctx as any)._ringInterval);
      ctx.close().catch(() => {});
      ringtoneCtxRef.current = null;
    }
  };

  const handleAIResponse = useCallback(async (rawText: string, characterName: string) => {
    const safeText = (rawText ?? "").trim(); 
    if (!safeText) return;
    setTranscript(prev => [...prev, { id: `msg_${Date.now()}`, sender: 'other', name: characterName, text: safeText }]);
    // No TTS generation here anymore. Just pure text logic.
  }, []);

  // --- AI Chat Logic ---
  const callPhoneAI = async (prompt: string, customSystem: string) => {
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) return null;
    setIsThinking(true); 
    setErrorMsg(null);
    const { endpoint, apiKey, model, temperature } = JSON.parse(configStr);
    
    // Adjusted prompt for phone context without TTS constraints
    const finalSystem = customSystem + "\n【重要】这是电话通话，请使用口语化的简短回复。回复不要带动作描写（如*点头*），只包含说出的话。";

    try {
      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || settings.model,
          messages: [{ role: 'system', content: finalSystem }, { role: 'user', content: prompt }],
          temperature: temperature ?? 0.9
        })
      });
      setIsThinking(false); 
      if (!response.ok) throw new Error(`AI Error: ${response.status}`);
      const data = await response.json();
      return (data.choices[0].message.content ?? "").trim();
    } catch (e: any) { 
        setIsThinking(false); setErrorMsg("AI 连接超时"); return null; 
    }
  };

  const startCall = async (contact: Contact) => {
    startRinging(); 
    setActiveCall(contact);
    setView('connected');
    setCallStatus('calling');
    setTimer(0);
    setTranscript([]); 
    setErrorMsg(null);
    
    const memoryContext = (contact.memoryList || []).slice(0, 5).map(m => `[${m.date}] ${m.content} (影响:${m.impact})`).join('\n');
    const system = `你现在不是AI助手。你是 **${contact.name}**。\n${contact.persona}\n${contact.systemPrompt}\n【情境】：电话通话中，用户(${currentUser.name})打给了你。\n【记忆】：\n${memoryContext}`;

    const openingPromise = callPhoneAI("（电话铃声响了很久，你接起了电话）", system);
    setTimeout(async () => {
      stopRinging(); 
      const opening = await openingPromise;
      setCallStatus('connected'); // This triggers playAmbientSound
      handleAIResponse(opening || `喂？哪位？`, contact.name);
    }, 2000 + Math.random() * 2000);
  };

  const handleSendMessage = async () => {
    const safeInput = userInput.trim();
    if (!safeInput || isThinking || !activeCall) return;
    setTranscript(prev => [...prev, { id: `usr_${Date.now()}`, sender: 'me', name: currentUser.name, text: safeInput }]);
    setUserInput('');

    const system = `【角色】：${activeCall.name}\n【人设】：${activeCall.persona}\n【场景】：电话通话中。`;
    const history = transcript.slice(-5).map(t => `${t.sender === 'me' ? 'User' : activeCall.name}: ${t.text}`).join('\n');
    const reply = await callPhoneAI(`${history}\nUser said: "${safeInput}"\nReply as ${activeCall.name}:`, system);
    handleAIResponse(reply || `...`, activeCall.name);
  };

  const endCall = () => { 
      stopRinging();
      stopAmbientSound();
      if (activeCall && transcript.length > 0) {
          setShowSaveModal(true);
          setCallStatus('ended');
      } else {
          resetCallState();
      }
  };

  const resetCallState = () => {
      setView('contacts'); 
      setActiveCall(null); 
      setCallStatus('ended');
      setTranscript([]); 
      setShowSaveModal(false);
      setIsThinking(false); 
      stopAmbientSound();
  };

  const handleSummaryAndSave = async () => {
    if (!activeCall || transcript.length === 0) {
      resetCallState();
      return;
    }
    
    setIsSummarizing(true);
    
    try {
      const configStr = localStorage.getItem('nova_ai_config');
      if (!configStr) throw new Error("API Not Configured");
      const { endpoint, apiKey, model } = JSON.parse(configStr);

      const conversationText = transcript.map(t => `${t.name}: ${t.text}`).join('\n');
      const systemTimeStr = systemTime.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');

      const prompt = `
        请总结以下通话记录为一条结构化的记忆档案。
        通话对象：${activeCall.name}
        当前时间：${systemTimeStr}

        通话记录：
        ${conversationText}

        请返回 JSON 格式：
        {
          "content": "事件简述 (20字以内)",
          "emotion": "情绪关键词",
          "impact": "对关系的影响"
        }
      `;

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || settings.model,
          messages: [{ role: 'system', content: "Return JSON only." }, { role: 'user', content: prompt }],
          temperature: 0.3
        })
      });

      const data = await response.json();
      const raw = data.choices[0].message.content;
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const result = JSON.parse(jsonMatch ? jsonMatch[0] : "{}");

      const newMemory: MemoryEvent = {
        id: `call_mem_${Date.now()}`,
        role: activeCall.name,
        content: result.content || "通话记录",
        date: systemTimeStr,
        location: "手机通话",
        emotion: result.emotion || "平静",
        impact: result.impact || "日常联系"
      };

      const updatedMemories = [newMemory, ...(activeCall.memoryList || [])];
      updateContact(activeCall.id, { memoryList: updatedMemories });
      
    } catch (e) {
      console.error(e);
      const systemTimeStr = systemTime.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
      // Fallback
      const newMemory: MemoryEvent = {
        id: `call_mem_${Date.now()}`,
        role: activeCall.name,
        content: "一次普通的通话",
        date: systemTimeStr,
        location: "手机通话",
        emotion: "平静",
        impact: "无特殊影响"
      };
      const updatedMemories = [newMemory, ...(activeCall.memoryList || [])];
      updateContact(activeCall.id, { memoryList: updatedMemories });
    } finally {
      setIsSummarizing(false);
      resetCallState();
    }
  };

  // Contacts View
  if (view === 'contacts') {
    return (
      <div className="flex flex-col h-full relative font-sans overflow-hidden text-slate-800">
        {/* Snowfall Effect added to Contacts View */}
        <Snowfall />
        
        <div className="absolute inset-0 bg-cover bg-center z-0 transition-all duration-700" style={{ backgroundImage: `url(${contactsWallpaper})` }}><div className="absolute inset-0 bg-white/20 backdrop-blur-[1px]" /></div>
        <header className="pt-16 px-8 pb-6 z-30 flex justify-between items-center relative"><div><h1 className="text-3xl font-black tracking-tighter text-slate-900 drop-shadow-sm">通话</h1><p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.25em] mt-1 pl-0.5">Contacts</p></div><label className="w-10 h-10 bg-white/60 backdrop-blur-md rounded-full flex items-center justify-center shadow-md border border-white/50 cursor-pointer active:scale-90 transition-all hover:bg-white text-slate-600"><ImageIcon size={18} /><input type="file" className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f) { const r = new FileReader(); r.onload = (ev) => { setContactsWallpaper(ev.target?.result as string); localStorage.setItem('nova_phone_contacts_bg', ev.target?.result as string); }; r.readAsDataURL(f); } }} /></label></header>
        <div className="px-6 pb-2 z-20 relative"><div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-2xl p-3.5 flex items-center gap-3 shadow-sm hover:bg-white/70 transition-colors"><Search size={16} className="text-slate-500" /><span className="text-xs font-bold text-slate-600">搜索联系人...</span></div></div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar pb-32 z-10 relative">
          <div className="flex items-center justify-between px-2 mb-2"><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Favorites</span><span className="text-[10px] font-bold text-indigo-600 bg-white/60 px-2 py-0.5 rounded-md border border-white/40 shadow-sm">{contacts.length}</span></div>
          {contacts.map(c => (
            <div key={c.id} onClick={() => startCall(c)} className="group relative bg-white/70 backdrop-blur-xl p-4 rounded-[1.8rem] border border-white/60 shadow-sm flex items-center gap-5 transition-all hover:bg-white/80 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer active:scale-[0.98]">
              <div className="relative shrink-0"><div className="w-16 h-16 rounded-full p-0.5 bg-white/50 border border-white/80 shadow-md overflow-hidden backdrop-blur-sm"><img src={c.avatar} className="w-full h-full object-cover rounded-full" /></div></div>
              <div className="flex-1 min-w-0"><div className="flex justify-between items-baseline mb-1"><h3 className="text-base font-black text-slate-900 tracking-tight drop-shadow-sm">{c.name}</h3><span className="text-[9px] font-bold text-slate-500/80">Mobile</span></div><p className="text-xs text-slate-700/80 font-medium truncate opacity-90 flex items-center gap-1 pr-2 italic">"{c.sign || "Connecting..."}"</p></div>
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200/50 border border-white/20 active:scale-90 transition-transform group-hover:brightness-110"><PhoneIcon size={20} fill="currentColor" /></div>
            </div>
          ))}
        </div>
        
        {/* Fake Buttons for Aesthetic Only */}
        <nav className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[85%] h-20 bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] flex items-center justify-around shadow-xl z-30">
            <div className="flex flex-col items-center gap-1 text-indigo-600 drop-shadow-sm">
                <PhoneIcon size={20} />
                <span className="text-[9px] font-black uppercase tracking-widest">拨号</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer">
                <Users size={20} />
                <span className="text-[9px] font-black uppercase tracking-widest">联系人</span>
            </div>
            {/* Modified Fake Button: TTS Settings (Identical style to Contacts but non-functional) */}
            <div className="flex flex-col items-center gap-1 text-slate-500 transition-colors cursor-default">
                <Settings size={20} />
                <span className="text-[9px] font-black uppercase tracking-widest">TTS接口</span>
            </div>
        </nav>
      </div>
    );
  }

  // Connected View
  const currentBg = activeCall && wallpapers[activeCall.id] ? wallpapers[activeCall.id] : (activeCall ? CHARACTER_DEFAULT_BGS[activeCall.id] : GLOBAL_DEFAULT_BG);

  return (
    <div className="h-full w-full bg-slate-900 flex flex-col items-center overflow-hidden relative font-sans text-slate-800">
      <div className="absolute inset-0 bg-cover bg-center transition-all duration-700 z-0 blur-[1px] scale-[1.02]" style={{ backgroundImage: `url(${currentBg})` }} /><div className="absolute inset-0 bg-black/20 z-0 pointer-events-none" />

      {errorMsg && (
        <div className="absolute top-24 inset-x-6 z-[60] text-center animate-in fade-in duration-500">
           <span className="text-[10px] font-medium text-white/90 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md shadow-sm border border-white/10 flex items-center justify-center gap-2 mx-auto w-fit">
             <AlertCircle size={10} /> {errorMsg}
           </span>
        </div>
      )}

      {showSaveModal && (
        <div className="absolute inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="bg-white/95 backdrop-blur-xl w-full max-w-[320px] rounded-[3rem] p-8 shadow-2xl space-y-6 text-center border border-white/50">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner border border-indigo-100">{isSummarizing ? <Loader2 size={32} className="animate-spin" /> : <Save size={32} />}</div>
              <div className="space-y-2"><h3 className="text-xl font-black text-slate-800 tracking-tight">通话结束</h3><p className="text-xs text-slate-500 font-medium leading-relaxed px-2">是否将本次通话记录同步至<br/><span className="text-indigo-600 font-bold">{activeCall?.name}</span> 的记忆档案库？</p></div>
              <div className="flex gap-3 pt-2"><button onClick={resetCallState} className="flex-1 py-3.5 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all hover:bg-slate-200">不保存</button><button onClick={handleSummaryAndSave} disabled={isSummarizing} className="flex-1 py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2">{isSummarizing ? '同步中...' : '同步记忆'}</button></div>
           </div>
        </div>
      )}

      <header className="w-full pt-14 px-6 flex justify-between items-center z-50 shrink-0">
         <div className={`flex items-center gap-2 backdrop-blur-md px-4 py-1.5 rounded-full border shadow-sm transition-colors ${isThinking ? 'bg-white/20 border-white/40 text-white' : 'bg-white/10 border-white/20 text-white/80'}`}><span className={`w-1.5 h-1.5 rounded-full ${isThinking ? 'bg-white animate-bounce' : 'bg-green-400 animate-pulse'}`}/><span className="text-[10px] font-bold tracking-widest">{callStatus === 'connected' ? (isThinking ? 'Thinking...' : formatTimer(timer)) : (callStatus === 'calling' ? 'Calling...' : 'Ended')}</span></div>
         <div className="flex gap-2 relative">
            <div className="relative">
              <button onClick={() => setShowTextConfig(!showTextConfig)} className={`p-2 backdrop-blur-md rounded-full border transition-all active:scale-90 ${showTextConfig ? 'bg-white text-indigo-500 border-white shadow-sm' : 'bg-white/20 border-white/30 text-white hover:bg-white/30'}`}><Type size={16} /></button>
              {showTextConfig && (
                <div className="absolute top-12 right-0 bg-white/95 backdrop-blur-xl p-4 rounded-2xl border border-white/50 shadow-2xl w-48 z-[60] animate-in fade-in zoom-in-95 space-y-4 ring-1 ring-black/5">
                   <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest"><span>Size</span><span>{textStyle.size}px</span></div>
                      <input type="range" min="12" max="24" value={textStyle.size} onChange={e => setTextStyle({...textStyle, size: parseInt(e.target.value)})} className="w-full h-1.5 bg-slate-200 rounded-full appearance-none accent-indigo-500 cursor-pointer"/>
                   </div>
                   <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Color</span>
                      <div className="flex justify-between gap-2">
                          {[{ color: '#0f172a', label: 'Dark' }, { color: '#ffffff', label: 'Light' }, { color: '#64748b', label: 'Grey' }, { color: '#ec4899', label: 'Pink' }].map(c => (
                            <button key={c.color} onClick={() => setTextStyle({...textStyle, color: c.color})} className={`w-8 h-8 rounded-full border-2 transition-all shadow-sm ${textStyle.color === c.color ? 'border-indigo-500 scale-110 ring-2 ring-indigo-100' : 'border-slate-100 hover:scale-105'}`} style={{ backgroundColor: c.color }} title={c.label} />
                          ))}
                      </div>
                   </div>
                </div>
              )}
            </div>
            
            <label className="p-2 bg-white/20 backdrop-blur-md rounded-full border border-white/30 text-white hover:bg-white/30 transition-all cursor-pointer active:scale-90"><ImageIcon size={16} /><input type="file" className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f && activeCall) { const r = new FileReader(); r.onload = (ev) => { setWallpapers(p => { const n = {...p, [activeCall.id]: ev.target?.result as string}; localStorage.setItem('nova_phone_wallpapers_v2', JSON.stringify(n)); return n; }); }; r.readAsDataURL(f); } }} /></label>
         </div>
      </header>
      
      <main className="flex-1 w-full flex flex-col items-center z-20 px-6 pt-4 overflow-hidden gap-4">
        <div className="flex flex-col items-center gap-2 shrink-0 relative z-10"><PulseAvatar src={activeCall?.avatar ?? ""} isTalking={callStatus === 'connected' && !isThinking} isThinking={isThinking} /><div className="text-center text-white drop-shadow-md relative z-20"><h2 className="text-2xl font-black tracking-tight leading-none">{activeCall?.name}</h2><div className="flex items-center justify-center gap-2 mt-1">{isThinking ? (<p className="text-[9px] text-white/80 uppercase tracking-[0.3em] font-bold animate-pulse">对方正在思考...</p>) : (<p className="text-[9px] opacity-80 uppercase tracking-[0.3em] font-bold">Voice Connection</p>)}</div></div></div>
        
        <div className="flex-1 w-full min-h-0 bg-white/30 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] p-6 shadow-xl overflow-hidden flex flex-col relative animate-in slide-in-from-bottom-10 duration-700 mb-4 transition-colors z-10">
             <div className="absolute top-0 left-0 w-full h-px bg-white/50" />
             <div ref={subtitleRef} className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
                {callStatus === 'calling' && <div className="text-center text-slate-800/50 text-xs font-bold mt-10 animate-pulse">正在等待对方接听...</div>}
                {transcript.map((item) => (
                  <div key={item.id} className="animate-in fade-in slide-in-from-bottom-1">
                     <div className="flex items-start gap-2"><span style={{ fontSize: `${textStyle.size}px`, color: textStyle.color }} className="font-black whitespace-nowrap">{item.name}:</span><div className="flex-1"><span style={{ fontSize: `${textStyle.size}px`, color: textStyle.color }} className="font-medium leading-relaxed drop-shadow-sm">{item.text}</span></div></div>
                  </div>
                ))}
                {isThinking && <div className="text-xs font-bold text-slate-500 animate-pulse">...</div>}
             </div>
        </div>
      </main>

      <footer className="w-full px-8 pb-10 z-30 shrink-0">
        <div className="flex items-center gap-3 mb-6">
            {/* Fake Character Settings Button */}
            <button className={`p-3 rounded-full border transition-all cursor-not-allowed bg-white/20 text-white/50 border-white/20`}>
                <Settings2 size={18} />
            </button>
            <input value={userInput} onChange={e => setUserInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} placeholder={isThinking ? "请稍候..." : "输入消息..."} disabled={isThinking || callStatus !== 'connected'} className="flex-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-5 py-3 text-white placeholder:text-white/60 text-xs font-bold outline-none focus:bg-white/30 transition-all disabled:opacity-50" />
            <button onClick={handleSendMessage} disabled={isThinking || callStatus !== 'connected'} className="p-3 bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-white active:scale-90 transition-all hover:bg-white/30 disabled:opacity-50"><Send size={18} /></button>
        </div>
        <div className="flex justify-between items-center px-4"><button onClick={() => setIsMuted(!isMuted)} className={`p-4 rounded-full border backdrop-blur-md transition-all ${isMuted ? 'bg-white text-slate-900 border-white' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'}`}>{isMuted ? <MicOff size={24} /> : <Mic size={24} />}</button><button onClick={endCall} className="p-5 bg-rose-500 text-white rounded-full shadow-lg shadow-rose-900/20 active:scale-90 transition-all border-4 border-rose-400/50"><PhoneOff size={32} fill="currentColor" /></button><button onClick={() => setIsSpeaker(!isSpeaker)} className={`p-4 rounded-full border backdrop-blur-md transition-all ${isSpeaker ? 'bg-white text-slate-900 border-white' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'}`}>{isSpeaker ? <Volume2 size={24} /> : <VolumeX size={24} />}</button></div>
      </footer>

      <style>{`
        @keyframes float-orb-1 { 0%, 100% { transform: translate(0, 0) scale(1); } 50% { transform: translate(10%, 15%) scale(1.1); } }
        @keyframes pulse-ring { 0% { transform: scale(0.95); opacity: 0.6; } 100% { transform: scale(1.3); opacity: 0; } }
        @keyframes pulse-ring-delayed { 0% { transform: scale(0.95); opacity: 0.4; } 100% { transform: scale(1.5); opacity: 0; } }
        .animate-pulse-ring { animation: pulse-ring 3s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        .animate-pulse-ring-delayed { animation: pulse-ring-delayed 3s cubic-bezier(0.4, 0, 0.6, 1) infinite 1s; }
        .custom-scrollbar::-webkit-scrollbar { width: 0px; }
      `}</style>
    </div>
  );
};

export default PhoneApp;
