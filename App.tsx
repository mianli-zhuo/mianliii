
import React, { useState, useEffect, memo, useMemo } from 'react';
import { AppID, ScheduleEvent } from './types';
import { APP_CONFIG, DOCK_APPS } from './constants';
import { Signal, Battery, Wifi, X, RefreshCw, Camera, ImageIcon, CheckCircle2, Circle, CloudSun, Calendar, ChevronRight, Heart, Cloud, Snowflake, Clock, Edit2, Cat, MapPin, Coffee, Check, Trash2, Edit3, PauseCircle, RotateCcw, AlertTriangle, Headphones, Music, Upload, Home, Bell } from 'lucide-react';
import { CharacterProvider, useCharacters } from './context/CharacterContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { MusicProvider } from './context/MusicContext';
import QQApp from './apps/QQ';
import MapApp from './apps/Map'; 
import MusicApp from './apps/Music';
import ForumApp from './apps/Forum';
import SettingsApp from './apps/Settings';
import PhoneApp from './apps/Phone';
import MessagesApp from './apps/Messages';
import WalletApp from './apps/Wallet'; 
import LorebookApp from './apps/Lorebook';
import PrismApp from './apps/Prism';
import GameCenter from './apps/GameCenter';
import MemoryApp from './apps/Memory';
import ShopApp from './apps/Shop';
import CalendarApp from './apps/Calendar';

// --- Widget: Aesthetic Top Widget (Interactive Time Jump) ---
const TopWidget = memo<{ onClick: () => void }>(({ onClick }) => {
  const { settings, updateSettings } = useSettings();
  const { systemTime, isTimePaused } = useCharacters();
  const [isEditingQuote, setIsEditingQuote] = useState(false);
  const [tempQuote, setTempQuote] = useState('');
  
  const timeStr = systemTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  const monthDayStr = systemTime.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' });
  const weekStr = systemTime.toLocaleDateString('zh-CN', { weekday: 'long' });

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempQuote(settings.widgetQuote);
    setIsEditingQuote(true);
  };

  const saveQuote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (tempQuote.trim()) {
      updateSettings({ widgetQuote: tempQuote });
    }
    setIsEditingQuote(false);
  };

  return (
    <div className="mx-6 mt-8 mb-4 relative h-36 rounded-[2.2rem] overflow-hidden shadow-lg group active:scale-[0.99] transition-transform">
      {/* Frosted Glass Background */}
      <div className="absolute inset-0 bg-white/10 backdrop-blur-xl border border-white/30 z-0 shadow-inner" />
      
      {/* Clickable Area for Calendar App (Background) */}
      <div className="absolute inset-0 z-0 cursor-pointer" onClick={onClick} />

      {/* Content */}
      <div className="absolute inset-0 z-10 p-6 flex flex-col justify-between text-white drop-shadow-md pointer-events-none">
        <div className="flex justify-between items-start">
           <div className="flex items-center gap-4">
             {/* Avatar Icon - Reverted to Simple Black Cat Style */}
             <div className="w-14 h-14 rounded-[1.2rem] bg-white/40 backdrop-blur-md flex items-center justify-center border border-white/50 shadow-sm group-hover:bg-white/50 transition-colors">
               <Cat size={30} strokeWidth={2} className="text-slate-900 fill-slate-900 drop-shadow-md opacity-90" />
             </div>
             <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black opacity-80 uppercase tracking-[0.2em] text-shadow">Winter Station</span>
                <div className="flex items-center gap-2 text-xs font-medium opacity-90">
                   <span className="bg-white/20 px-2.5 py-0.5 rounded-full border border-white/10 backdrop-blur-sm">{weekStr}</span>
                   <span className="tracking-wide font-bold">{monthDayStr}</span>
                </div>
             </div>
           </div>
           
           {/* Clock Area - Display Only */}
           <div className="text-right">
              <div className="flex items-center justify-end gap-2">
                {isTimePaused && (
                  <PauseCircle size={14} className="text-rose-300 animate-pulse" fill="currentColor" />
                )}
                <span className="text-4xl font-black tracking-tighter block leading-none font-[Nunito] text-shadow-lg opacity-95">{timeStr}</span>
              </div>
              <span className="text-[9px] font-bold opacity-60 uppercase tracking-widest mr-1">
                {isTimePaused ? 'TIME FROZEN' : 'PM'}
              </span>
           </div>
        </div>

        <div className="flex items-end justify-between relative pl-1">
           {isEditingQuote ? (
             <div className="flex items-center gap-2 pointer-events-auto w-full mr-12 animate-in fade-in slide-in-from-bottom-2">
               <input 
                 autoFocus
                 value={tempQuote}
                 onChange={(e) => setTempQuote(e.target.value)}
                 className="flex-1 bg-black/20 border border-white/30 rounded-xl px-3 py-2 text-xs text-white outline-none placeholder:text-white/50 backdrop-blur-md font-serif italic tracking-wider text-center"
                 placeholder="输入..."
               />
               <button onClick={saveQuote} className="p-2 bg-white text-indigo-500 rounded-xl shadow-sm">
                 <CheckCircle2 size={16} />
               </button>
             </div>
           ) : (
             <div 
               onClick={handleEditClick}
               className="group/text cursor-pointer pointer-events-auto transition-all hover:bg-white/10 pr-4 py-1 -ml-1 pl-1 rounded-lg max-w-[85%]"
             >
               <p className="text-[13px] font-medium opacity-90 tracking-wide italic text-shadow leading-relaxed line-clamp-1 font-serif">
                 {settings.widgetQuote}
               </p>
             </div>
           )}
           
           <div className="flex items-center gap-1.5 opacity-80 shrink-0 pb-1">
              <Snowflake size={14} className="animate-spin-slow" />
              <span className="text-[10px] font-black tracking-wider">6°C</span>
           </div>
        </div>
      </div>
    </div>
  );
});

// --- Widget: Mini Pill Todo (Strict Filtering by System Time) ---
const TodoWidget = () => {
  const { schedule, updateScheduleEvent, deleteScheduleEvent, systemTime } = useCharacters(); 
  const [isChecking, setIsChecking] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  
  const targetEvents = useMemo(() => {
    // 核心修改：使用 systemTime 生成筛选字符串，而不是 new Date()
    const year = systemTime.getFullYear();
    const month = String(systemTime.getMonth() + 1).padStart(2, '0');
    const day = String(systemTime.getDate()).padStart(2, '0');
    const systemDateStr = `${year}-${month}-${day}`;

    return schedule.filter(e => {
        if (e.isCompleted) return false;
        // 严格匹配：只有日期完全等于系统日期的事件才显示
        return e.date === systemDateStr;
    }).sort((a, b) => a.time.localeCompare(b.time));
  }, [schedule, systemTime]);

  const topEvent = targetEvents[0];
  const remainingCount = targetEvents.length - 1;

  // 格式化当前系统日期，用于空状态显示
  const dateLabel = useMemo(() => {
      return `${systemTime.getMonth() + 1}月${systemTime.getDate()}日`;
  }, [systemTime]);

  const handleCheck = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!topEvent) return;
    setIsChecking(topEvent.id);
    setTimeout(() => {
      updateScheduleEvent(topEvent.id, { isCompleted: true });
      setIsChecking(null);
    }, 600);
  };

  const handleOpenEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (topEvent) setEditingEvent({ ...topEvent });
  };

  const handleSaveEdit = () => {
    if (editingEvent) {
      updateScheduleEvent(editingEvent.id, editingEvent);
      setEditingEvent(null);
    }
  };

  const handleDeleteEdit = () => {
    if (editingEvent) {
      deleteScheduleEvent(editingEvent.id);
      setEditingEvent(null);
    }
  };

  // --- Empty State (Displays System Date with Standalone Sky Blue Heart) ---
  if (!topEvent) return (
    <div className="mx-6 h-14 bg-white/20 backdrop-blur-xl border border-white/40 rounded-[2rem] shadow-sm flex items-center justify-center gap-2 group cursor-pointer transition-all hover:bg-white/30 cursor-default">
       <div className="flex items-center gap-2 opacity-95 text-white">
         <Heart size={16} className="text-sky-300 fill-sky-300 drop-shadow-md animate-pulse" />
         <span className="text-xs font-bold tracking-wide drop-shadow-md">
           {dateLabel} 无待办事项 ~
         </span>
       </div>
    </div>
  );

  const styleConfig: Record<string, string> = {
    academic: 'bg-cyan-300',
    social: 'bg-pink-300',
    work: 'bg-amber-300',
    personal: 'bg-violet-300'
  };
  const dotColor = styleConfig[topEvent.type] || 'bg-slate-300';

  return (
    <>
      <div 
        className="mx-6 h-14 bg-white/20 backdrop-blur-xl border border-white/30 rounded-[2rem] shadow-sm flex items-center justify-between px-5 group active:scale-95 transition-all cursor-pointer hover:bg-white/25"
        onClick={handleOpenEdit}
      >
        <div className="flex items-center gap-3 min-w-0 text-white flex-1">
          <div className={`w-2.5 h-2.5 rounded-full ${dotColor} animate-pulse shadow-[0_0_8px_currentColor] shrink-0`} />
          <div className="min-w-0 flex flex-col justify-center">
             <h4 className={`text-xs font-black truncate drop-shadow-md transition-all ${isChecking === topEvent.id ? 'line-through opacity-50' : ''}`}>
               {topEvent.title}
             </h4>
             <p className="text-[9px] font-bold opacity-80 flex items-center gap-1">
               <Clock size={8} /> 
               {/* 显示日期和时间，确保用户知道这是哪一天的事项 */}
               {topEvent.date.slice(5)} {topEvent.time}
               {remainingCount > 0 && <span className="ml-1 bg-white/20 px-1 rounded-sm">+{remainingCount}</span>}
             </p>
          </div>
        </div>
        
        <button 
          onClick={handleCheck}
          className={`w-8 h-8 rounded-full border border-white/40 flex items-center justify-center text-white/80 hover:bg-emerald-400/80 hover:border-emerald-400 hover:text-white transition-all backdrop-blur-sm ${isChecking === topEvent.id ? 'bg-emerald-500 border-emerald-500 scale-110' : ''}`}
        >
          <Check size={14} strokeWidth={3} />
        </button>
      </div>

      {/* --- Edit Modal --- */}
      {editingEvent && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setEditingEvent(null)}>
          <div className="bg-white/95 backdrop-blur-2xl border border-white/50 w-full max-w-[340px] rounded-[3rem] p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
            <header className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-2">
                <Edit3 size={18} className="text-indigo-500" /> 编辑事项
              </h3>
              <button onClick={() => setEditingEvent(null)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-rose-500"><X size={18} /></button>
            </header>
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">标题 Title</label>
                <input value={editingEvent.title} onChange={e => setEditingEvent({...editingEvent, title: e.target.value})} className="w-full bg-slate-50 border-none p-3 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-2 ring-indigo-100 transition-all" />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">时间 Time</label>
                  <input type="time" value={editingEvent.time} onChange={e => setEditingEvent({...editingEvent, time: e.target.value})} className="w-full bg-slate-50 border-none p-3 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:ring-2 ring-indigo-100" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">类型 Type</label>
                  <select value={editingEvent.type} onChange={e => setEditingEvent({...editingEvent, type: e.target.value as any})} className="w-full bg-slate-50 border-none p-3 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:ring-2 ring-indigo-100">
                    <option value="academic">学业</option>
                    <option value="social">社交</option>
                    <option value="personal">个人</option>
                    <option value="work">工作</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">地点 Location</label>
                <input value={editingEvent.location} onChange={e => setEditingEvent({...editingEvent, location: e.target.value})} className="w-full bg-slate-50 border-none p-3 rounded-2xl text-xs font-medium text-slate-700 outline-none focus:ring-2 ring-indigo-100" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">备注 Note</label>
                <textarea rows={3} value={editingEvent.description} onChange={e => setEditingEvent({...editingEvent, description: e.target.value})} className="w-full bg-slate-50 border-none p-3 rounded-2xl text-xs font-medium text-slate-700 outline-none focus:ring-2 ring-indigo-100 resize-none" />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleDeleteEdit} className="flex-1 py-3 bg-rose-50 text-rose-500 rounded-2xl text-xs font-black uppercase tracking-widest active:scale-95 transition-all flex items-center justify-center gap-2 border border-rose-100 hover:bg-rose-100">
                <Trash2 size={14} /> 删除
              </button>
              <button onClick={handleSaveEdit} className="flex-[2] py-3 bg-indigo-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all hover:bg-indigo-600">
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// --- StatusBar Time (Forces System Time) ---
const StatusBarTime = memo(() => {
  const { systemTime } = useCharacters(); // 使用全局系统时间，不使用本地 timer
  return <span>{systemTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>;
});

// ... (GlobalAvatarEditor logic hidden for brevity) ...
const GlobalAvatarEditor: React.FC = () => {
  const { editingTarget, setEditingTarget, updateUser, updateContact, updateGroup, currentUser } = useCharacters();
  const [url, setUrl] = useState('');
  const [previewError, setPreviewError] = useState(false);
  
  // New States for Background Customization
  const [bgOpacity, setBgOpacity] = useState(0.2);
  const [bgBlur, setBgBlur] = useState(2);
  const [bgMask, setBgMask] = useState(true);
  
  useEffect(() => { 
    if (editingTarget) {
        setUrl(editingTarget.field === 'avatar' ? editingTarget.avatar : (editingTarget.field === 'chatBg' ? editingTarget.chatBg || '' : editingTarget.cardBg || '')); 
        
        // [新增功能代码] 初始化背景参数
        if (editingTarget.field === 'chatBg') {
            setBgOpacity(editingTarget.bgOpacity !== undefined ? editingTarget.bgOpacity : 0.2);
            setBgBlur(editingTarget.bgBlur !== undefined ? editingTarget.bgBlur : 2);
            setBgMask(editingTarget.bgMask !== undefined ? editingTarget.bgMask : true);
        }
    }
  }, [editingTarget]);
  
  if (!editingTarget) return null;
  
  // Toggle Mask Logic: Auto-adjust params for convenience
  const handleToggleMask = () => {
      const nextMask = !bgMask;
      setBgMask(nextMask);
      if (!nextMask) {
          setBgOpacity(1);
          setBgBlur(0);
      } else {
          setBgOpacity(0.2);
          setBgBlur(2);
      }
  };

  const handleSave = () => { 
      const field = editingTarget.field; 
      // [新增功能代码] 保存背景参数
      const updates: any = { 
          [field]: url,
      }; 
      
      // 只有编辑聊天背景时才保存特效参数
      if (field === 'chatBg') {
          Object.assign(updates, { bgOpacity, bgBlur, bgMask });
      }
      
      if (editingTarget.type === 'user') updateUser(updates); 
      else if (editingTarget.type === 'group') updateGroup(editingTarget.id, updates); 
      else updateContact(editingTarget.id, updates); 
      
      setEditingTarget(null); 
  };
  
  const handleReset = () => { 
      const field = editingTarget.field; 
      // Reset logic
      let resetValue = '';
      if (field === 'avatar') {
          resetValue = editingTarget.type === 'user' ? currentUser.defaultAvatar || '' : (editingTarget.defaultAvatar || '');
      } else {
          resetValue = 'classic'; // For backgrounds
      }

      const updates: any = { 
          [field]: resetValue,
      }; 
      
      if (field === 'chatBg') {
          Object.assign(updates, { bgOpacity: 0.2, bgBlur: 2, bgMask: true });
      }
      
      if (editingTarget.type === 'user') updateUser(updates); 
      else if (editingTarget.type === 'group') updateGroup(editingTarget.id, updates); 
      else updateContact(editingTarget.id, updates); 
      
      setEditingTarget(null); 
  };
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUrl(event.target?.result as string);
        setPreviewError(false);
      };
      reader.readAsDataURL(file);
    }
  };

  return ( 
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"> 
      <div className="bg-white/95 backdrop-blur-2xl border border-white/50 w-full max-w-[340px] rounded-[3rem] p-10 shadow-2xl space-y-8 animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar"> 
        <header className="flex justify-between items-center"> 
          <div className="space-y-1"> 
            <h3 className="text-xl font-black text-slate-800 tracking-tighter">{editingTarget.field === 'chatBg' ? '修改背景' : '修改头像'}</h3> 
            <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest">Digital Refraction</p> 
          </div> 
          <button onClick={() => setEditingTarget(null)} className="p-3 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-full transition-colors"><X size={20} /></button> 
        </header> 
        <div className="flex flex-col items-center gap-6"> 
          <div className={`${editingTarget.field === 'chatBg' ? 'w-full h-32' : 'w-32 h-32'} rounded-[2.5rem] border-4 border-white shadow-xl overflow-hidden bg-slate-100 ring-8 ring-indigo-50/50`}> 
            {url && !previewError ? ( <img src={url} onError={() => setPreviewError(true)} onLoad={() => setPreviewError(false)} className="w-full h-full object-cover" /> ) : ( <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2"><ImageIcon size={32} /><span className="text-[10px] font-bold">无预览图片</span></div> )} 
          </div> 
          <div className="text-center"> 
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Target Entity</span> 
            <p className="text-lg font-black text-slate-700 tracking-tight">{editingTarget.name}</p> 
          </div> 
        </div> 
        <div className="space-y-6"> 
          <div className="space-y-2"> 
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Source</label> 
            <div className="flex gap-2 mb-2">
                <label className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-[1.5rem] cursor-pointer hover:bg-slate-100 transition-colors flex items-center justify-center text-slate-500 gap-2 font-bold text-xs">
                    <Camera size={16} />
                    <span>本地上传</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                </label>
            </div>
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="或输入网络链接..." className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] text-xs outline-none focus:border-indigo-400 font-medium" /> 
          </div> 
          <div className="grid grid-cols-2 gap-4"> 
            <button onClick={handleReset} className="py-5 bg-slate-100 text-slate-600 rounded-[1.5rem] text-[11px] font-black flex items-center justify-center gap-2 active:scale-95 transition-all"><RefreshCw size={14} /> 恢复默认</button> 
            <button onClick={handleSave} className="py-5 bg-indigo-500 text-white rounded-[1.5rem] text-[11px] font-black shadow-xl shadow-indigo-100 active:scale-95 transition-all">确认保存</button> 
          </div> 
        </div> 
      </div> 
    </div> 
  );
};

const ScreenEffectsOverlay: React.FC<{ type: 'none' | 'snow' | 'rain' | 'sakura' | 'fireflies' }> = ({ type }) => {
  const particles = useMemo(() => {
    if (type === 'none') return [];
    // Increased rain count to 120 for stronger effect
    const count = type === 'rain' ? 120 : type === 'fireflies' ? 15 : (type === 'sakura' ? 12 : 25);
    return Array.from({ length: count }).map((_, i) => {
      const depth = Math.random();
      const startSide = Math.random() > 0.5 ? 'top' : 'right';
      const startX = startSide === 'top' ? Math.random() * 120 + '%' : '110%'; 
      const startY = startSide === 'top' ? '-10%' : Math.random() * 50 + '%'; 
      const sizeBase = type === 'sakura' ? (8 + depth * 6) : (type === 'fireflies' ? (2 + Math.random() * 4) : (Math.random() * 4 + 2));
      const durationBase = type === 'sakura' ? (15 + Math.random() * 10) : (type === 'fireflies' ? (10 + Math.random() * 15) : (5 + Math.random() * 5));
      const shapeVar = type === 'sakura' ? `${Math.random()*60+40}% ${Math.random()*60+40}% 0 ${Math.random()*60+40}%` : '50%';
      return {
        id: i,
        left: type === 'sakura' ? startX : Math.random() * 100 + '%',
        top: type === 'sakura' ? startY : (type === 'fireflies' ? (Math.random() * 80 + 10) + '%' : -20),
        delay: Math.random() * 10 + 's',
        duration: durationBase + 's',
        size: sizeBase + 'px',
        blur: type === 'sakura' ? (1 - depth) * 2 : 0, 
        opacity: type === 'sakura' ? 0.4 + depth * 0.5 : (type === 'fireflies' ? Math.random() * 0.5 + 0.3 : 0.8),
        rotate: Math.random() * 360,
        shape: shapeVar,
        floatDuration: (3 + Math.random() * 3) + 's',
      };
    });
  }, [type]);

  if (type === 'none') return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[5] mix-blend-screen">
      <style>{`
        @keyframes snowfall { 0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 0; } 20% { opacity: 0.8; } 100% { transform: translateY(110vh) translateX(20px) rotate(360deg); opacity: 0; } }
        @keyframes rainfall { 0% { transform: translateY(-20vh); opacity: 0; } 10% { opacity: 0.6; } 100% { transform: translateY(120vh); opacity: 0; } }
        @keyframes sakura-drift { 0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; } 10% { opacity: var(--opacity); } 90% { opacity: var(--opacity); } 100% { transform: translate3d(-120vh, 120vh, 0) rotate(var(--rot)); opacity: 0; } }
        @keyframes firefly-move { 0% { transform: translate3d(0, 0, 0); } 25% { transform: translate3d(20px, -30px, 0); } 50% { transform: translate3d(-15px, 20px, 0); } 75% { transform: translate3d(-25px, -15px, 0); } 100% { transform: translate3d(0, 0, 0); } }
        @keyframes firefly-flash { 0%, 100% { opacity: 0.2; box-shadow: 0 0 2px #eaff8f; } 50% { opacity: 1; box-shadow: 0 0 12px #eaff8f, 0 0 20px #eaff8f; } }
      `}</style>
      {particles.map(p => {
        let style: React.CSSProperties = { position: 'absolute', left: p.left, top: p.top, width: p.size, height: p.size, opacity: p.opacity };
        if (type === 'snow') style = { ...style, top: '-20px', background: 'white', borderRadius: '50%', boxShadow: '0 0 5px white', animation: `snowfall ${p.duration} linear infinite ${p.delay}` };
        else if (type === 'rain') style = { ...style, width: '1px', height: '40px', top: '-50px', background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.8))', animation: `rainfall ${Math.random() * 0.5 + 0.5}s linear infinite ${p.delay}` };
        else if (type === 'sakura') style = { ...style, background: 'linear-gradient(120deg, #ffd7e6 0%, #ffb6c1 100%)', borderRadius: p.shape, filter: `blur(${p.blur}px)`, animation: `sakura-drift ${p.duration} linear infinite ${p.delay}`, '--rot': `${Math.random() * 360 + 180}deg`, '--opacity': p.opacity } as any;
        else if (type === 'fireflies') style = { ...style, background: '#eaff8f', borderRadius: '50%', animation: `firefly-move ${p.duration} ease-in-out infinite alternate, firefly-flash ${p.floatDuration} ease-in-out infinite`, filter: `blur(${Math.random() * 1 + 0.5}px)` };
        return <div key={p.id} style={style} />;
      })}
    </div>
  );
};

const Smartphone: React.FC = () => {
  const [currentApp, setCurrentApp] = useState<AppID | null>(null);
  const { qqNavigation, appNavigation, clearAppNavigation, systemNotification } = useCharacters();
  const { settings } = useSettings();

  useEffect(() => { if (qqNavigation && qqNavigation.view) setCurrentApp(AppID.QQ); }, [qqNavigation]);
  
  // NOTE: IMPORTANT! Do not call clearAppNavigation here immediately. 
  // Let the target apps consume the data first.
  useEffect(() => { 
    if (appNavigation && appNavigation.targetAppId !== currentApp) { 
      setCurrentApp(appNavigation.targetAppId as AppID);
    } 
  }, [appNavigation, currentApp]);
  
  useEffect(() => { document.documentElement.style.fontSize = `${settings.fontSize}px`; }, [settings.fontSize]);

  const getFontFamily = () => {
    switch (settings.font) {
      case 'serif': return '"Noto Serif SC", serif';
      case 'mono': return 'monospace';
      case 'pixel': return '"Courier New", monospace'; 
      default: return '"Plus Jakarta Sans", "Noto Sans SC", sans-serif';
    }
  };

  return (
    // Fixed Width Container to emulate phone on wide screens, full on mobile
    <div 
      className="relative w-full max-w-[440px] h-[100dvh] bg-slate-900 overflow-hidden mx-auto shadow-[0_0_60px_rgba(0,0,0,0.3)] pb-[env(safe-area-inset-bottom)]"
      style={{ fontFamily: getFontFamily() }}
    >
      <div className="absolute inset-0 bg-[#fdf2f8] transition-colors duration-500">
        {settings.wallpaper ? (
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-300" 
            style={{ 
              backgroundImage: `url(${settings.wallpaper})`,
              opacity: settings.wallpaperOpacity,
              filter: `blur(${settings.wallpaperBlur}px)`
            }} 
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-[#e0e7ff] to-[#fce7f3]" />
        )}
        {/* Slightly darkening overlay for text contrast on snow */}
        <div className="absolute inset-0 bg-black/5 pointer-events-none" />
        <ScreenEffectsOverlay type={settings.screenEffect} />
      </div>
      
      {/* Global System Notification Toast */}
      {systemNotification && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top-4 fade-in duration-300 w-[90%]">
           <div className="bg-white/80 backdrop-blur-xl border border-white/50 shadow-lg rounded-[1.5rem] p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow-md animate-pulse">
                 <Bell size={14} />
              </div>
              <span className="text-xs font-bold text-slate-800 line-clamp-1">{systemNotification}</span>
           </div>
        </div>
      )}
      
      {/* Dynamic Island / Notch Area (Minimalist) */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[120px] h-[32px] bg-black/80 backdrop-blur-md z-50 rounded-[20px] flex justify-center items-center shadow-md">
         <div className="w-2 h-2 rounded-full bg-green-500 ml-auto mr-3 shadow-[0_0_6px_rgba(34,197,94,0.8)]" />
      </div>
      
      {/* Status Bar - White Text for Darker Wallpaper Areas */}
      <div className="absolute top-4 w-full px-8 flex justify-between items-center z-40 text-white text-[14px] font-bold drop-shadow-md">
        <StatusBarTime />
        <div className="flex gap-2 items-center"><Signal size={16} /><Wifi size={16} /><Battery size={20} /></div>
      </div>

      {/* Main Home Screen */}
      <div className={`relative w-full h-full flex flex-col pt-12 pb-4 transition-all duration-700 z-20 ${currentApp ? 'opacity-0 scale-95 blur-2xl pointer-events-none' : 'opacity-100 scale-100'}`}>
        
        {/* Upper Widget Area */}
        <section className="px-0 flex flex-col justify-start pt-6 gap-6 w-full max-w-lg mx-auto">
          <TopWidget onClick={() => setCurrentApp(AppID.CALENDAR)} />
          <TodoWidget />
        </section>

        {/* App Grid Area - Frosted Glass Icons - Centered */}
        <section className="px-6 pt-6 flex-1 flex flex-col items-center">
          <div className="grid grid-cols-4 gap-x-6 gap-y-7 justify-items-center w-full max-w-lg px-2">
            {APP_CONFIG.map((app) => (
              <div key={app.id} className="flex flex-col items-center gap-1.5 cursor-pointer group w-16" onClick={() => setCurrentApp(app.id)}>
                {/* 
                   Glass Icon Container:
                   - High backdrop blur for frost effect
                   - Semi-transparent border
                   - Shadow for depth
                */}
                <div className={`w-[3.6rem] h-[3.6rem] ${app.bgClass} rounded-[18px] flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-active:scale-95 shadow-[0_4px_15px_rgba(0,0,0,0.05)] border border-white/40 backdrop-blur-xl relative overflow-hidden`}>
                  {/* Gloss shine */}
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
                  
                  {/* CUSTOM ICON LOGIC */}
                  {settings.customIcons?.[app.id] ? (
                    <img src={settings.customIcons[app.id]} className="w-full h-full object-cover" />
                  ) : (
                    <app.icon size={26} strokeWidth={2} className={`${app.iconClass} drop-shadow-sm`} />
                  )}
                </div>
                {/* Text Shadow for Readability */}
                <span className="text-white font-medium text-[10px] tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] opacity-90 group-hover:opacity-100 transition-opacity text-center leading-tight">{app.name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Dock Area - Glassy Floating Bar */}
        <section className="px-4 pb-8 flex justify-center">
          <div className="w-auto px-6 h-20 rounded-[2.5rem] flex items-center gap-6 bg-white/20 backdrop-blur-2xl border border-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.1)] hover:bg-white/25 transition-colors">
            {DOCK_APPS.map((app) => (
              <div key={app.id} onClick={() => setCurrentApp(app.id)} className={`w-[3.4rem] h-[3.4rem] ${app.bgClass} rounded-[16px] flex items-center justify-center active:scale-90 transition-all cursor-pointer hover:-translate-y-2 duration-300 shadow-lg relative overflow-hidden border border-white/30 backdrop-blur-md group`}>
                <div className="absolute top-0 left-0 w-full h-1/2 bg-white/30 pointer-events-none" />
                {settings.customIcons?.[app.id] ? (
                    <img src={settings.customIcons[app.id]} className="w-full h-full object-cover" />
                ) : (
                    <app.icon size={24} strokeWidth={2.5} className={`${app.iconClass} drop-shadow-md group-hover:scale-110 transition-transform`} />
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* App Container */}
      {currentApp && (
        <div key={currentApp} className="absolute inset-0 z-50 bg-white animate-app-open overflow-hidden shadow-none pb-[env(safe-area-inset-bottom)]">
           {/* Global Home Button (Added) - Hidden for QQ because it has its own logic now */}
           {currentApp !== AppID.QQ && (
             <button 
               onClick={() => setCurrentApp(null)}
               className="absolute top-4 left-3 z-[100] p-1.5 bg-black/5 hover:bg-black/10 backdrop-blur-md rounded-full text-slate-500 transition-all active:scale-90 mix-blend-multiply"
             >
               <Home size={14} />
             </button>
           )}

           {currentApp === AppID.QQ && <QQApp onExit={() => setCurrentApp(null)} />}
           {currentApp === AppID.MAP && <MapApp />}
           {currentApp === AppID.MUSIC && <MusicApp />}
           {currentApp === AppID.FORUM && <ForumApp />}
           {currentApp === AppID.SETTINGS && <SettingsApp onNavigate={setCurrentApp} />}
           {currentApp === AppID.PHONE && <PhoneApp />}
           {currentApp === AppID.MESSAGES && <MessagesApp />}
           {currentApp === AppID.JOURNAL && <WalletApp />} 
           {currentApp === AppID.LOREBOOK && <LorebookApp />}
           {currentApp === AppID.MEMORY && <MemoryApp />} 
           {currentApp === AppID.PRISM && <PrismApp />}
           {currentApp === AppID.GAME && <GameCenter />}
           {currentApp === AppID.SHOP && <ShopApp />}
           {currentApp === AppID.CALENDAR && <CalendarApp />}
        </div>
      )}
      
      <GlobalAvatarEditor />
      {/* Home Indicator */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-40 h-1.5 bg-white/60 rounded-full z-[100] cursor-pointer hover:bg-white backdrop-blur-md transition-colors shadow-sm mb-[env(safe-area-inset-bottom)]" onClick={() => setCurrentApp(null)} />
    </div>
  );
};

const App: React.FC = () => (
  <SettingsProvider>
    <CharacterProvider>
      <MusicProvider>
        <Smartphone />
      </MusicProvider>
    </CharacterProvider>
  </SettingsProvider>
);

export default App;
