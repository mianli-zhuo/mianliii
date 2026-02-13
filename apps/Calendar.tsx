
import React, { useState, useMemo, useRef } from 'react';
import { 
  ChevronLeft, ChevronRight, Plus, MapPin, 
  Users, Sparkles, Loader2,
  Trash2, Edit3, X, CheckCircle2, Circle, RefreshCw,
  AlignLeft, Calendar as CalendarIcon, Clock, ArrowRightCircle,
  AlertTriangle, RotateCcw
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { ScheduleEvent } from '../types';
import { Solar } from 'lunar-javascript';

// Helper to get days in month
const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay(); // 0 is Sunday

// Helper to format local date string YYYY-MM-DD
const getLocalDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper to get weekday name
const getWeekdayName = (dateStr: string) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return days[date.getDay()];
};

// Helper: Lunar info
const getLunarInfo = (year: number, month: number, day: number) => {
  const solar = Solar.fromYmd(year, month + 1, day);
  const lunar = solar.getLunar();
  const festivals = lunar.getFestivals();
  const solarFestivals = solar.getFestivals();
  const jieQi = lunar.getJieQi();
  
  let text = lunar.getDayInChinese();
  let isHoliday = false;

  if (festivals.length > 0) {
    text = festivals[0].substring(0, 4);
    isHoliday = true;
  } else if (solarFestivals.length > 0) {
    text = solarFestivals[0].substring(0, 4);
    isHoliday = true;
  } else if (jieQi) {
    text = jieQi;
    isHoliday = true;
  } else if (lunar.getDay() === 1) {
    text = lunar.getMonthInChinese() + '月';
  }

  return { text, isHoliday };
};

// --- High-End Macaron Palette Configuration ---
const EVENT_STYLES: Record<string, { bg: string, text: string, border: string, dot: string, shadow: string, label: string }> = {
  academic: { 
    bg: 'bg-[#e0f7fa]', text: 'text-[#00838f]', border: 'border-[#b2ebf2]', dot: 'bg-[#4dd0e1]', shadow: 'shadow-[#b2ebf2]', label: '学业'
  }, 
  social: { 
    bg: 'bg-[#fce4ec]', text: 'text-[#ec407a]', border: 'border-[#f8bbd0]', dot: 'bg-[#f48fb1]', shadow: 'shadow-[#f8bbd0]', label: '社交'
  }, 
  personal: { 
    bg: 'bg-[#f3e5f5]', text: 'text-[#ab47bc]', border: 'border-[#e1bee7]', dot: 'bg-[#ce93d8]', shadow: 'shadow-[#e1bee7]', label: '个人'
  }, 
  work: { 
    bg: 'bg-[#fff9c4]', text: 'text-[#fbc02d]', border: 'border-[#fff59d]', dot: 'bg-[#fff176]', shadow: 'shadow-[#fff59d]', label: '工作'
  } 
};

const CalendarApp: React.FC = () => {
  const { schedule, addScheduleEvent, updateScheduleEvent, deleteScheduleEvent, contacts, currentUser, selectedDate, setSelectedDate, setManualSystemTime, restoreRealTime, isTimePaused } = useCharacters();
  const { settings } = useSettings();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState<ScheduleEvent | null>(null);
  const [showRefreshConfirm, setShowRefreshConfirm] = useState(false);
  
  // Custom Date Picker State
  const [isDateJumpOpen, setIsDateJumpOpen] = useState(false);
  const [showJumpWarning, setShowJumpWarning] = useState(false); // New warning modal
  const [jumpDate, setJumpDate] = useState({ 
    year: new Date().getFullYear(), 
    month: new Date().getMonth() + 1, 
    day: new Date().getDate(),
    hour: new Date().getHours(),
    minute: new Date().getMinutes()
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); 
  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getFirstDayOfMonth(year, month);
  
  const monthNames = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const selectedEvents = useMemo(() => {
    return schedule.filter(e => e.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  }, [schedule, selectedDate]);

  const eventsMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    schedule.forEach(e => map[e.date] = true);
    return map;
  }, [schedule]);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  
  const today = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(getLocalDateString(now));
    // NOTE: Clicking "Today" just shows today in calendar, DOES NOT reset system time
  };

  // Called when "Confirm Jump" is clicked in the first modal
  const initiateDateJump = () => {
    if (jumpDate.month < 1 || jumpDate.month > 12 || jumpDate.day < 1 || jumpDate.day > 31 || jumpDate.hour < 0 || jumpDate.hour > 23 || jumpDate.minute < 0 || jumpDate.minute > 59) {
      alert("日期或时间无效");
      return;
    }
    // Open Warning Modal
    setShowJumpWarning(true);
  };

  // Called when "Confirm" is clicked in the warning modal
  const finalConfirmJump = () => {
    // 1. Update Calendar View
    setCurrentDate(new Date(jumpDate.year, jumpDate.month - 1, 1));
    const dayStr = `${jumpDate.year}-${String(jumpDate.month).padStart(2, '0')}-${String(jumpDate.day).padStart(2, '0')}`;
    setSelectedDate(dayStr);

    // 2. Update Global System Time (and pause it)
    const newSystemTime = new Date(jumpDate.year, jumpDate.month - 1, jumpDate.day, jumpDate.hour, jumpDate.minute);
    setManualSystemTime(newSystemTime);
    
    setShowJumpWarning(false);
    setIsDateJumpOpen(false);
  };

  const handleRestoreRealTime = () => {
    restoreRealTime();
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(getLocalDateString(now));
    setIsDateJumpOpen(false);
  };

  const openDateJump = () => {
    const now = new Date();
    setJumpDate({ 
      year: parseInt(selectedDate.split('-')[0]), 
      month: parseInt(selectedDate.split('-')[1]), 
      day: parseInt(selectedDate.split('-')[2]),
      hour: now.getHours(),
      minute: now.getMinutes()
    });
    setIsDateJumpOpen(true);
  };

  const handleGenerateSchedule = async () => {
    setShowRefreshConfirm(false);
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) { alert('请先在设置中配置 API'); return; }
    const { endpoint, apiKey, model } = JSON.parse(configStr);
    setIsGenerating(true);

    try {
      const memories = contacts.flatMap(c => 
        (c.memoryList || []).slice(0, 3).map(m => `[与${c.name}的记忆] ${m.date}: ${m.content} (影响: ${m.impact})`)
      ).join('\n');

      let holidaysContext = "本月节日提醒：";
      for (let d = 1; d <= daysInMonth; d++) {
        const info = getLunarInfo(year, month, d);
        if (info.isHoliday) {
          holidaysContext += `${month+1}月${d}日是${info.text}；`;
        }
      }

      const systemPrompt = `
        你是一个贴心的私人日程助理。请根据用户的【角色关系】、【近期记忆】以及【本月节日】，为用户规划未来 3-5 天的日程。
        
        【当前时间】：${selectedDate} (${getWeekdayName(selectedDate)})
        【节日信息】：${holidaysContext}
        【用户】：${currentUser.name} (${currentUser.persona})
        【重要记忆】：
        ${memories}
        
        规则：
        1. 如果有节日（如端午、中秋、七夕等），请务必安排相关活动（如吃粽子、赏月、约会）。
        2. 如果近期有冲突，安排和解或独处；如果关系好，安排出游。
        3. 必须包含具体时间、地点。
        4. 返回严格的 JSON 数组。
        
        JSON 格式:
        Array<{
          title: string,
          date: string (YYYY-MM-DD, 从 ${selectedDate} 开始),
          time: string (HH:mm),
          location: string,
          participants: string[],
          description: string,
          type: "academic" | "social" | "personal" | "work"
        }>
      `;

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || settings.model,
          messages: [{ role: 'system', content: "Return JSON only." }, { role: 'user', content: systemPrompt }],
          temperature: 0.7
        })
      });

      const data = await response.json();
      const raw = data.choices[0].message.content;
      const jsonMatch = raw.match(/\[.*\]/s);
      const newEvents = JSON.parse(jsonMatch ? jsonMatch[0] : "[]");

      newEvents.forEach((e: any, i: number) => {
        addScheduleEvent({
          id: `ai_sch_${Date.now()}_${i}`,
          title: e.title,
          date: e.date,
          time: e.time,
          location: e.location,
          participants: e.participants || [],
          description: e.description,
          type: e.type || 'social',
          isCompleted: false
        });
      });
    } catch (e) { console.error(e); alert('刷新失败'); } finally { setIsGenerating(false); }
  };

  const renderCalendarGrid = () => {
    const days = [];
    for (let i = 0; i < startDay; i++) days.push(<div key={`empty-${i}`} className="h-14" />);
    
    const todayStr = getLocalDateString(new Date());
    
    for (let i = 1; i <= daysInMonth; i++) {
      const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const isSelected = dayStr === selectedDate;
      const isToday = dayStr === todayStr;
      const hasEvent = eventsMap[dayStr];
      const { text: lunarText, isHoliday } = getLunarInfo(year, month, i);

      days.push(
        <button 
          key={i} 
          onClick={() => setSelectedDate(dayStr)}
          className={`h-14 w-full relative flex flex-col items-center justify-center rounded-[16px] transition-all duration-300 group
            ${isSelected 
              ? 'bg-gradient-to-tr from-violet-300 to-pink-300 text-white shadow-lg shadow-violet-200 scale-105 z-10' 
              : 'text-slate-600 hover:bg-white hover:shadow-sm'
            }`}
        >
          <span className={`text-[15px] font-bold leading-none ${isToday && !isSelected ? 'text-violet-500' : ''}`}>{i}</span>
          <span className={`text-[9px] mt-1 font-medium leading-none ${isHoliday ? (isSelected ? 'text-white font-black' : 'text-rose-400 font-bold') : 'opacity-60'}`}>
            {lunarText}
          </span>
          {hasEvent && !isSelected && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-pink-300 rounded-full opacity-80" />}
          {hasEvent && isSelected && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-white/90 rounded-full" />}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#fdfbfd] to-[#f4f7fe] font-sans relative overflow-hidden text-slate-700">
      
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[40%] bg-violet-100/40 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-20%] w-[50%] h-[50%] bg-pink-100/30 rounded-full blur-[80px] pointer-events-none" />

      <header className="pt-14 px-6 pb-4 bg-white/40 backdrop-blur-xl border-b border-white/50 sticky top-0 z-30">
        <div className="flex justify-between items-end mb-6">
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
               <CalendarIcon size={16} className="text-violet-400" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-300">My Schedule</span>
            </div>
            
            <div className="flex items-end gap-2 group cursor-pointer relative" onClick={openDateJump}>
              <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-none drop-shadow-sm group-hover:text-violet-500 transition-colors">
                {monthNames[month]}
              </h1>
              <span className="text-sm font-bold text-slate-400 font-mono mb-1 group-hover:text-violet-400 transition-colors">{year}</span>
              {isTimePaused && (
                <div className="absolute -right-6 top-0 w-2 h-2 bg-rose-500 rounded-full animate-pulse shadow-sm" title="时间已暂停" />
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3 mb-1">
            <button onClick={today} className="text-[10px] font-black uppercase tracking-widest text-violet-500 bg-violet-50 border border-violet-100 px-3 py-1.5 rounded-full hover:bg-violet-100 transition-colors shadow-sm">
              今
            </button>
            <div className="flex gap-1 bg-white/60 p-1 rounded-full border border-white/50 shadow-sm">
              <button onClick={prevMonth} className="p-2 text-slate-400 hover:text-violet-500 transition-colors rounded-full hover:bg-white"><ChevronLeft size={18} /></button>
              <button onClick={nextMonth} className="p-2 text-slate-400 hover:text-violet-500 transition-colors rounded-full hover:bg-white"><ChevronRight size={18} /></button>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-7 text-center mb-1">
          {weekDays.map((d, i) => (
            <span key={i} className={`text-[10px] font-black uppercase tracking-wider ${i === 0 || i === 6 ? 'text-pink-400' : 'text-slate-300'}`}>{d}</span>
          ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10">
        <div className="px-4 pb-6 pt-2">
          <div className="grid grid-cols-7 gap-y-1 gap-x-1">
            {renderCalendarGrid()}
          </div>
        </div>

        <div className="px-6 pb-32 min-h-[300px] bg-white/60 backdrop-blur-md rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.02)] border-t border-white/60">
          
          <div className="flex items-center justify-between py-6 sticky top-0 bg-transparent z-20">
            <div className="flex flex-col">
               <h3 className="text-base font-black text-slate-800 tracking-tight flex items-center gap-2">
                 <AlignLeft size={16} className="text-violet-400"/>
                 {selectedDate === getLocalDateString(new Date()) ? '今日安排' : selectedDate.slice(5)}
               </h3>
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-6">
                 {getWeekdayName(selectedDate)} · {getLunarInfo(parseInt(selectedDate.split('-')[0]), parseInt(selectedDate.split('-')[1])-1, parseInt(selectedDate.split('-')[2])).text}
               </span>
            </div>
            
            <div className="flex gap-2">
                <button 
                  onClick={() => setShowRefreshConfirm(true)}
                  disabled={isGenerating}
                  className="w-9 h-9 flex items-center justify-center text-slate-400 bg-white rounded-full border border-slate-100 shadow-sm active:scale-95 transition-all hover:text-violet-500 hover:border-violet-100"
                >
                  {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} 
                </button>
                <button 
                  onClick={() => {
                    const newEvent: ScheduleEvent = {
                      id: `evt_${Date.now()}`, title: '', date: selectedDate, time: '12:00', 
                      location: '', participants: [], description: '', type: 'personal', isCompleted: false
                    };
                    setIsEditing(newEvent);
                  }}
                  className="w-9 h-9 flex items-center justify-center text-white bg-gradient-to-tr from-violet-300 to-pink-300 rounded-full shadow-lg shadow-pink-200 active:scale-95 transition-all hover:brightness-105"
                >
                  <Plus size={16} strokeWidth={3} />
                </button>
            </div>
          </div>

          {selectedEvents.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-gradient-to-br from-violet-50 to-pink-50 rounded-full flex items-center justify-center text-violet-200 animate-pulse">
                <Sparkles size={32} />
              </div>
              <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">暂无安排</p>
              <button onClick={() => setShowRefreshConfirm(true)} className="text-[10px] text-violet-400 font-bold underline decoration-violet-200 underline-offset-4 hover:text-violet-500">
                唤醒智能助理规划
              </button>
            </div>
          ) : (
            <div className="space-y-5 relative pl-2">
              <div className="absolute left-[7px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-violet-100 via-pink-100 to-transparent border-r border-dashed border-slate-200/50" />
              
              {selectedEvents.map((event, idx) => {
                const style = EVENT_STYLES[event.type];
                return (
                  <div key={event.id} className="relative pl-6 animate-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${idx * 80}ms` }}>
                    <div className={`absolute left-0 top-6 w-3.5 h-3.5 rounded-full border-[3px] border-white shadow-sm z-10 transition-colors ${event.isCompleted ? 'bg-slate-300' : style.dot}`} />
                    
                    <div 
                      onClick={() => setIsEditing(event)} // Changed: Clicking card opens EDIT
                      className={`group relative bg-white p-5 rounded-[2rem] border border-white shadow-[0_4px_25px_-5px_rgba(0,0,0,0.03)] transition-all hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer overflow-hidden ${event.isCompleted ? 'opacity-60 grayscale' : ''}`}
                    >
                      <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-white to-transparent opacity-50 rounded-bl-full pointer-events-none ${style.bg}`} />

                      <div className="flex justify-between items-start mb-2 relative z-10">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg tracking-wider ${style.bg} ${style.text} border ${style.border}`}>{style.label}</span>
                          <span className="text-xs font-mono font-bold text-slate-400 flex items-center gap-1"><Clock size={10}/> {event.time}</span>
                        </div>
                        
                        {/* Modified: Grouped Delete and Check buttons together for better layout and to avoid overlap */}
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); deleteScheduleEvent(event.id); }} 
                            className="p-1.5 bg-white text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-full border border-slate-100 shadow-sm opacity-0 group-hover:opacity-100 transition-all active:scale-90"
                            title="删除"
                          >
                            <Trash2 size={14} />
                          </button>
                          
                          <button 
                            onClick={(e) => { e.stopPropagation(); updateScheduleEvent(event.id, { isCompleted: !event.isCompleted }); }} 
                            className={`transition-colors p-1 rounded-full hover:bg-slate-50 ${event.isCompleted ? 'text-emerald-400' : 'text-slate-200 group-hover:text-pink-300'}`}
                          >
                            {event.isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                          </button>
                        </div>
                      </div>
                      
                      <h4 className={`text-[15px] font-black mb-1.5 leading-tight ${event.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{event.title}</h4>
                      
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-400 font-bold mb-3">
                        {event.location && <span className="flex items-center gap-1"><MapPin size={10} className="text-violet-300" /> {event.location}</span>}
                        {event.participants.length > 0 && (
                          <span className="flex items-center gap-1"><Users size={10} className="text-pink-300" /> {event.participants.join(', ')}</span>
                        )}
                      </div>
                      
                      {event.description && (
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium bg-[#fcfcfd] p-3 rounded-2xl border border-slate-50">
                          {event.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showRefreshConfirm && (
        <div className="absolute inset-0 z-50 bg-violet-900/10 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white/90 backdrop-blur-xl w-full max-w-[300px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 text-center animate-in zoom-in-95 border border-white">
            <div className="w-16 h-16 bg-violet-50 text-violet-500 rounded-[1.5rem] flex items-center justify-center mx-auto shadow-inner border border-violet-100">
              <RefreshCw size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-800 tracking-tight">智能规划</h3>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                智能助手将结合节日与记忆，<br/>为您重新编排接下来的日程。
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowRefreshConfirm(false)} className="flex-1 py-3.5 bg-slate-50 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all hover:bg-slate-100">取消</button>
              <button onClick={handleGenerateSchedule} className="flex-1 py-3.5 bg-violet-400 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-violet-200 active:scale-95 transition-all hover:bg-violet-500">确认刷新</button>
            </div>
          </div>
        </div>
      )}

      {isDateJumpOpen && !showJumpWarning && (
        <div className="absolute inset-0 z-[60] bg-black/40 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-[320px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 animate-in zoom-in-95">
            <header className="flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800 tracking-tight">时光跳跃</h3>
              <button onClick={() => setIsDateJumpOpen(false)} className="p-2 bg-slate-50 rounded-full text-slate-400"><X size={18}/></button>
            </header>
            
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="space-y-1">
                  <input 
                    type="number" value={jumpDate.year} onChange={e => setJumpDate({...jumpDate, year: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-center outline-none focus:ring-2 ring-violet-200"
                  />
                  <span className="text-[9px] font-black text-slate-400 uppercase">YEAR</span>
                </div>
                <div className="space-y-1">
                  <input 
                    type="number" value={jumpDate.month} min={1} max={12} onChange={e => setJumpDate({...jumpDate, month: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-center outline-none focus:ring-2 ring-violet-200"
                  />
                  <span className="text-[9px] font-black text-slate-400 uppercase">MONTH</span>
                </div>
                <div className="space-y-1">
                  <input 
                    type="number" value={jumpDate.day} min={1} max={31} onChange={e => setJumpDate({...jumpDate, day: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-center outline-none focus:ring-2 ring-violet-200"
                  />
                  <span className="text-[9px] font-black text-slate-400 uppercase">DAY</span>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-center pt-2 border-t border-slate-100">
                 <div className="w-full space-y-1 text-center">
                    <input 
                      type="number" value={jumpDate.hour} min={0} max={23} onChange={e => setJumpDate({...jumpDate, hour: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-center outline-none focus:ring-2 ring-violet-200"
                    />
                    <span className="text-[9px] font-black text-slate-400 uppercase">HOUR</span>
                 </div>
                 <span className="text-xl font-black text-slate-300 pb-4">:</span>
                 <div className="w-full space-y-1 text-center">
                    <input 
                      type="number" value={jumpDate.minute} min={0} max={59} onChange={e => setJumpDate({...jumpDate, minute: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-center outline-none focus:ring-2 ring-violet-200"
                    />
                    <span className="text-[9px] font-black text-slate-400 uppercase">MIN</span>
                 </div>
              </div>
            </div>

            <div className="space-y-3">
              <button 
                onClick={initiateDateJump}
                className="w-full py-4 bg-violet-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-violet-200 active:scale-95 transition-all"
              >
                确认跳转 (冻结时空)
              </button>
              
              <button 
                onClick={handleRestoreRealTime}
                className="w-full py-4 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all hover:bg-emerald-100 flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} /> 恢复真实时空 (北京时间)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Warning Modal for Time Jump */}
      {showJumpWarning && (
        <div className="absolute inset-0 z-[70] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-[300px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 text-center animate-in zoom-in-95 border-2 border-rose-100">
            <div className="w-16 h-16 bg-rose-50 rounded-[2rem] flex items-center justify-center mx-auto text-rose-500 shadow-inner">
              <AlertTriangle size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-800 tracking-tight">时空悖论警告</h3>
              <p className="text-xs text-rose-500 font-bold leading-relaxed px-2">
                修改时间将导致系统断开与真实世界的同步。<br/>
                <span className="text-slate-400 font-medium">时间流速将被强制暂停在设定点。</span>
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowJumpWarning(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all">取消</button>
              <button onClick={finalConfirmJump} className="flex-1 py-4 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-rose-200 active:scale-95 transition-all">确认修改</button>
            </div>
          </div>
        </div>
      )}

      {isEditing && (
        <div className="absolute inset-0 z-50 bg-slate-900/20 backdrop-blur-md flex flex-col animate-in slide-in-from-bottom-10">
          <header className="h-24 pt-12 px-6 flex items-center justify-between bg-white border-b border-violet-50 shrink-0 rounded-t-[3rem]">
            <h2 className="text-lg font-black text-slate-700 pl-4">
              {schedule.find(e => e.id === isEditing.id) ? '编辑事项' : '新事项'}
            </h2>
            <button onClick={() => setIsEditing(null)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-rose-500 transition-colors"><X size={20} /></button>
          </header>
          <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-white pb-32">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-violet-300 uppercase tracking-widest pl-2">标题 Title</label>
              <input value={isEditing.title} onChange={e => setIsEditing({...isEditing, title: e.target.value})} className="w-full bg-violet-50/50 border-2 border-transparent focus:border-violet-100 rounded-2xl p-4 text-sm font-bold outline-none transition-all text-slate-700 placeholder:text-violet-200" placeholder="有什么安排？" autoFocus />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-violet-300 uppercase tracking-widest pl-2">时间 Time</label>
                <input type="time" value={isEditing.time} onChange={e => setIsEditing({...isEditing, time: e.target.value})} className="w-full bg-slate-50 border-2 border-transparent focus:border-violet-100 rounded-2xl p-4 text-sm font-bold outline-none text-slate-700" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-violet-300 uppercase tracking-widest pl-2">类型 Type</label>
                <div className="relative">
                  <select value={isEditing.type} onChange={e => setIsEditing({...isEditing, type: e.target.value as any})} className="w-full bg-slate-50 border-2 border-transparent focus:border-violet-100 rounded-2xl p-4 text-sm font-bold outline-none appearance-none text-slate-700">
                    <option value="social">社交 (Social)</option>
                    <option value="academic">学业 (Study)</option>
                    <option value="personal">个人 (Personal)</option>
                    <option value="work">工作 (Work)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-violet-300 uppercase tracking-widest pl-2">地点 Location</label>
              <input value={isEditing.location} onChange={e => setIsEditing({...isEditing, location: e.target.value})} className="w-full bg-slate-50 border-2 border-transparent focus:border-violet-100 rounded-2xl p-4 text-sm font-bold outline-none text-slate-700 placeholder:text-slate-300" placeholder="在哪儿？" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-violet-300 uppercase tracking-widest pl-2">备注 Description</label>
              <textarea rows={4} value={isEditing.description} onChange={e => setIsEditing({...isEditing, description: e.target.value})} className="w-full bg-slate-50 border-2 border-transparent focus:border-violet-100 rounded-2xl p-4 text-sm font-medium outline-none resize-none text-slate-700 placeholder:text-slate-300" placeholder="详细备注..." />
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 p-6 bg-white border-t border-slate-50">
            <button 
              onClick={() => {
                if (schedule.find(e => e.id === isEditing.id)) updateScheduleEvent(isEditing.id, isEditing);
                else addScheduleEvent(isEditing);
                setIsEditing(null);
              }}
              disabled={!isEditing.title}
              className="w-full py-4 bg-gradient-to-r from-violet-300 to-pink-300 text-white rounded-[1.8rem] font-black uppercase tracking-widest shadow-xl shadow-pink-200 active:scale-95 transition-all disabled:opacity-50 hover:shadow-pink-300"
            >
              保存事项
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarApp;
