
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BrainCircuit, Search, ChevronLeft, Sparkles, Edit3, Save, 
  RotateCcw, AlertCircle, Fingerprint, Loader2, ArrowRight, ChevronRight,
  Clock, Calendar, Heart, Zap, Trash2, Plus, X, List, Grid, CheckCircle2,
  Users, MapPin, Activity, Package, ShoppingBag, Box, Play, ExternalLink,
  Tag, AlertTriangle, Infinity, Settings, Share2, BarChart2, Filter, PenTool,
  RefreshCw
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { Contact, ChatMessage, MemoryEvent, UserItem, AppID } from '../types';

// Helper to format date YYYY-MM-DD based on System Time
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper: Get Stage Name (Simple version for display)
const getStageName = (fav: number) => {
  if (fav <= 20) return "边界期 (Stage 0)";
  if (fav <= 40) return "试探期 (Stage 1)";
  if (fav <= 60) return "升温期 (Stage 2)";
  if (fav <= 70) return "逻辑锁 (Stage 2.5)";
  if (fav <= 85) return "热恋期 (Stage 3)";
  if (fav <= 95) return "深层连接 (Stage 4)";
  return "共生期 (Stage 5)";
};

// --- VISUALIZATION COMPONENTS ---

// 1. Relationship Radar Chart (Visual Only)
const RelationshipRadar: React.FC<{ favorability: number }> = ({ favorability }) => {
  const trust = Math.min(100, favorability * 1.2);
  const intimacy = favorability;
  const understanding = Math.min(100, favorability * 0.8 + 20);
  const reliability = Math.min(100, favorability + 10);
  const tension = Math.max(0, 50 - favorability / 2);

  const size = 200;
  const center = size / 2;
  const radius = 80;
  const axisCount = 5;
  const points = [trust, intimacy, understanding, reliability, tension];
  
  const getPoint = (val: number, idx: number) => {
    const angle = (Math.PI * 2 * idx) / axisCount - Math.PI / 2;
    const r = (val / 100) * radius;
    return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
  };

  const polyPoints = points.map((v, i) => getPoint(v, i)).join(' ');

  return (
    <div className="relative w-full h-48 flex items-center justify-center bg-slate-50/50 rounded-3xl border border-slate-100 my-4 overflow-hidden">
      <div className="absolute top-2 left-3 flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 tracking-widest">
        <Activity size={12} /> 关系维度雷达
      </div>
      <svg width={size} height={size} className="animate-in zoom-in duration-700">
        {[0.2, 0.4, 0.6, 0.8, 1].map(scale => (
           <polygon key={scale} points={Array.from({length: 5}).map((_, i) => getPoint(100 * scale, i)).join(' ')} fill="none" stroke="#e2e8f0" strokeWidth="1" />
        ))}
        <polygon points={polyPoints} fill="rgba(99, 102, 241, 0.2)" stroke="#6366f1" strokeWidth="2" />
        <text x={center} y={15} fontSize="8" textAnchor="middle" fill="#94a3b8" fontWeight="bold">信任</text>
        <text x={size-15} y={center-20} fontSize="8" textAnchor="middle" fill="#94a3b8" fontWeight="bold">亲密</text>
        <text x={size-20} y={size-30} fontSize="8" textAnchor="middle" fill="#94a3b8" fontWeight="bold">了解</text>
        <text x={30} y={size-30} fontSize="8" textAnchor="middle" fill="#94a3b8" fontWeight="bold">依赖</text>
        <text x={10} y={center-20} fontSize="8" textAnchor="middle" fill="#94a3b8" fontWeight="bold">张力</text>
      </svg>
    </div>
  );
};

// 2. Keyword Cloud (New Feature)
const KeywordCloud: React.FC<{ memories: MemoryEvent[] }> = ({ memories }) => {
  // Simple extraction: split by common punctuation and count
  const keywords = useMemo(() => {
    const text = memories.map(m => m.content + " " + m.emotion + " " + m.impact).join(" ");
    // Mock simple segmentation by spaces and common separators (not true NLP but visual enough)
    const words = text.split(/[\s，。、！？]/).filter(w => w.length >= 2 && !['没有', '一个', '因为', '所以'].includes(w));
    const counts: Record<string, number> = {};
    words.forEach(w => counts[w] = (counts[w] || 0) + 1);
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [memories]);

  return (
    <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm">
      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
        <BrainCircuit size={12} /> 核心印象
      </h4>
      <div className="flex flex-wrap gap-2">
        {keywords.length === 0 ? (
          <span className="text-xs text-slate-300 italic">暂无足够数据分析...</span>
        ) : (
          keywords.map(([word, count], i) => (
            <span 
              key={word} 
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${i < 3 ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-50 text-slate-500'}`}
              style={{ fontSize: `${Math.max(10, 10 + count)}px` }}
            >
              {word}
            </span>
          ))
        )}
      </div>
    </div>
  );
};

// 3. Memory Timeline Component
const MemoryTimeline: React.FC<{ memories: MemoryEvent[]; onEdit: (m: MemoryEvent) => void }> = ({ memories, onEdit }) => {
  return (
    <div className="relative pl-4 space-y-6 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
      {memories.length === 0 ? (
        <div className="pl-8 text-xs text-slate-400 italic">暂无时间线记录...</div>
      ) : (
        memories.map((m, i) => (
          <div key={m.id} className="relative pl-8 group cursor-pointer" onClick={() => onEdit(m)}>
            <div className={`absolute left-0 top-1 w-[10px] h-[10px] rounded-full border-2 border-white shadow-sm z-10 transition-colors ${i === 0 ? 'bg-indigo-500 ring-2 ring-indigo-100' : 'bg-slate-300 group-hover:bg-indigo-400'}`} />
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm transition-all group-hover:shadow-md group-hover:border-indigo-100 group-active:scale-[0.99]">
               <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{m.date}</span>
                    {/* AI Indicator */}
                    {m.id.startsWith('ai_') && (
                       <span className="text-[9px] text-indigo-500 flex items-center gap-0.5 bg-indigo-50 px-1.5 py-0.5 rounded-full font-bold">
                         <Sparkles size={8} /> AI
                       </span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1"><MapPin size={8} /> {m.location}</span>
               </div>
               <p className="text-xs font-bold text-slate-700 leading-relaxed line-clamp-3">{m.content}</p>
               <div className="flex gap-2 mt-2 pt-2 border-t border-slate-50">
                  <span className="text-[9px] text-rose-400 bg-rose-50 px-1.5 py-0.5 rounded font-medium">#{m.emotion}</span>
                  <span className="text-[9px] text-indigo-400 bg-indigo-50 px-1.5 py-0.5 rounded font-medium">#{m.impact}</span>
               </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

interface MemoryEditorProps {
  contact: Contact;
  onBack: () => void;
}

// --- 记忆编辑器组件 (主视图) ---
const MemoryEditor: React.FC<MemoryEditorProps> = ({ contact, onBack }) => {
  const { updateContact, systemTime, triggerMemorySync, isMemorySyncing } = useCharacters(); 
  
  // Local state for list to ensure UI updates immediately
  // CRITICAL: Initialize from props, but also watch for prop changes
  const [memoryList, setMemoryList] = useState<MemoryEvent[]>(contact.memoryList || []);
  
  useEffect(() => {
    setMemoryList(contact.memoryList || []);
  }, [contact.memoryList]);
  
  const [subTab, setSubTab] = useState<'list' | 'timeline' | 'analysis'>('list');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'ai' | 'manual'>('all'); // New filter
  
  // New/Edit memory input state
  const [formData, setFormData] = useState<MemoryEvent>({ 
    id: '', role: contact.name, content: '', date: formatDate(systemTime), location: '', emotion: '', impact: '' 
  });

  const handleDelete = (id: string) => {
    if (!confirm('确定删除这条记忆节点吗？')) return;
    const newList = memoryList.filter(m => m.id !== id);
    setMemoryList(newList);
    updateContact(contact.id, { memoryList: newList });
    if (editingId === id) { setIsAdding(false); setEditingId(null); }
  };

  const handleSave = () => {
    if (!formData.content.trim()) return;
    let newList;
    if (editingId) {
      newList = memoryList.map(m => m.id === editingId ? formData : m);
    } else {
      const newItem: MemoryEvent = { ...formData, id: `manual_mem_${Date.now()}` }; // Mark as manual
      newList = [newItem, ...memoryList];
    }
    newList.sort((a, b) => b.date.localeCompare(a.date));
    setMemoryList(newList);
    updateContact(contact.id, { memoryList: newList });
    setFormData({ id: '', role: contact.name, content: '', date: formatDate(systemTime), location: '', emotion: '', impact: '' });
    setIsAdding(false);
    setEditingId(null);
  };

  const startEdit = (mem: MemoryEvent) => {
    setFormData(mem);
    setEditingId(mem.id);
    setIsAdding(true);
  };

  // Manual Trigger for Sync - With Feedback
  const handleManualSync = async () => {
    if (isMemorySyncing) return;
    const result = await triggerMemorySync(contact.id);
    alert(result); // Show the result from context (e.g. "Synced 3 memories")
  };

  // Filtering Logic
  const filteredList = useMemo(() => {
    let list = memoryList.filter(m => 
      m.content.includes(searchQuery) || m.role.includes(searchQuery) || m.location.includes(searchQuery)
    );
    if (filterType === 'ai') list = list.filter(m => m.id.startsWith('ai_'));
    if (filterType === 'manual') list = list.filter(m => !m.id.startsWith('ai_'));
    return list;
  }, [memoryList, searchQuery, filterType]);

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800 animate-in slide-in-from-right duration-300 font-sans">
      <header className="h-44 pt-10 px-6 flex flex-col justify-between bg-white/80 backdrop-blur-md border-b border-slate-200 shrink-0 z-20 sticky top-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full transition-all active:scale-90">
              <ChevronLeft size={24} />
            </button>
            <div>
              <h2 className="text-lg font-black tracking-tight text-slate-800 flex items-center gap-2">
                {contact.name}
                {contact.favorability !== undefined && (
                  <span className="text-[10px] bg-rose-50 text-rose-500 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                    <Heart size={10} fill="currentColor" /> {contact.favorability.toFixed(1)}
                  </span>
                )}
              </h2>
              {/* Added: Stage Display */}
              <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest flex items-center gap-1">
                 {getStageName(contact.favorability || 0)}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
             <button 
                onClick={handleManualSync}
                disabled={isMemorySyncing}
                className={`p-2.5 rounded-2xl shadow-sm transition-all active:scale-90 border border-slate-100 flex items-center gap-2 ${isMemorySyncing ? 'bg-indigo-50 text-indigo-500 animate-pulse' : 'bg-white text-indigo-500 hover:bg-indigo-50'}`}
             >
                {isMemorySyncing ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                <span className="text-[10px] font-black uppercase tracking-wider">{isMemorySyncing ? '智能归档中' : '自动同步'}</span>
             </button>
             <button 
                onClick={() => { setEditingId(null); setFormData({ id: '', role: contact.name, content: '', date: formatDate(systemTime), location: '', emotion: '', impact: '' }); setIsAdding(true); }}
                className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 active:scale-90 transition-all hover:bg-indigo-500"
             >
                <Plus size={18} />
             </button>
          </div>
        </div>
        
        {/* Tab Switcher */}
        <div className="flex gap-6 border-b border-slate-100 pb-0.5 mt-2">
           {[
             { id: 'list', label: '档案列表', icon: List },
             { id: 'timeline', label: '时空轨迹', icon: Activity },
             { id: 'analysis', label: '深度解析', icon: BrainCircuit },
           ].map(t => (
             <button 
               key={t.id}
               onClick={() => setSubTab(t.id as any)}
               className={`flex items-center gap-2 pb-3 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all ${subTab === t.id ? 'text-indigo-600 border-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
             >
               <t.icon size={14} /> {t.label}
             </button>
           ))}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pb-32">
        
        {/* LIST VIEW */}
        {subTab === 'list' && (
          <div className="space-y-4">
             <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-2">
                <button onClick={() => setFilterType('all')} className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all border ${filterType === 'all' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200'}`}>全部</button>
                <button onClick={() => setFilterType('ai')} className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all border flex items-center gap-1 ${filterType === 'ai' ? 'bg-indigo-500 text-white border-indigo-500' : 'bg-white text-slate-500 border-slate-200'}`}><Sparkles size={10} />生成</button>
                <button onClick={() => setFilterType('manual')} className={`px-4 py-1.5 rounded-full text-[10px] font-black transition-all border flex items-center gap-1 ${filterType === 'manual' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-slate-500 border-slate-200'}`}><PenTool size={10} /> 手写</button>
             </div>

             <div className="relative mb-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="搜索事件、地点或角色..."
                    className="w-full bg-white border border-slate-100 rounded-2xl py-3 pl-10 pr-4 text-xs font-bold text-slate-600 outline-none focus:ring-2 ring-indigo-50 transition-all placeholder:text-slate-300 shadow-sm"
                />
             </div>
             
             {filteredList.length === 0 ? (
                <div className="py-20 text-center opacity-40 flex flex-col items-center gap-4 text-slate-400">
                    <BrainCircuit size={48} strokeWidth={1.5} />
                    <p className="text-xs font-black uppercase tracking-widest">暂无相关记忆</p>
                </div>
             ) : (
                <div className="space-y-3">
                    {filteredList.map((mem) => (
                    <div 
                        key={mem.id} 
                        onClick={() => startEdit(mem)}
                        className="group bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer p-4 relative overflow-hidden active:scale-[0.99] flex flex-col gap-2"
                    >
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full ${mem.id.startsWith('ai_') ? 'bg-indigo-400 animate-pulse' : 'bg-emerald-400'}`} />
                                <span className="text-[10px] font-black text-slate-400 font-mono tracking-tight">{mem.date}</span>
                                {mem.id.startsWith('ai_') && <span className="text-[8px] bg-indigo-50 text-indigo-400 px-1.5 rounded font-bold">AI</span>}
                            </div>
                            <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1"><MapPin size={10} /> {mem.location}</span>
                        </div>
                        <p className="text-[13px] font-bold text-slate-700 leading-relaxed line-clamp-3">{mem.content}</p>
                        <div className="flex gap-2 pt-2 border-t border-slate-50 mt-1">
                            <span className="text-[9px] font-black text-rose-500 bg-rose-50 px-2 py-1 rounded-lg truncate max-w-[40%] flex items-center gap-1"><Tag size={10} /> {mem.emotion}</span>
                            {mem.impact && <span className="text-[9px] text-indigo-500 bg-indigo-50 px-2 py-1 rounded-lg truncate max-w-[50%] flex items-center gap-1"><Zap size={10} /> {mem.impact}</span>}
                        </div>
                    </div>
                    ))}
                </div>
             )}
          </div>
        )}

        {/* TIMELINE VIEW */}
        {subTab === 'timeline' && (
           <MemoryTimeline memories={memoryList} onEdit={startEdit} />
        )}

        {/* ANALYSIS VIEW */}
        {subTab === 'analysis' && (
           <div className="space-y-6 animate-in fade-in">
              <RelationshipRadar favorability={contact.favorability || 0} />
              
              <KeywordCloud memories={memoryList} />
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">档案收录</span>
                    <span className="text-3xl font-black text-indigo-600">{memoryList.length}</span>
                 </div>
                 <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">最新羁绊变动</span>
                    <span className="text-xs font-bold text-slate-600 line-clamp-2">{memoryList.length > 0 ? memoryList[0].impact : 'N/A'}</span>
                 </div>
              </div>

              <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                 <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2 relative z-10"><Infinity size={16} /> 人格核心</h3>
                 <p className="text-xs font-medium leading-relaxed opacity-80 relative z-10 italic">
                    "{contact.persona}"
                 </p>
              </div>
           </div>
        )}
      </div>

      {/* Edit/Add Modal */}
      {isAdding && (
        <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-[340px] rounded-[2rem] shadow-2xl p-6 space-y-5 animate-in zoom-in-95 border border-white/50">
            <header className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-indigo-600">
                <Edit3 size={18} />
                <h3 className="text-sm font-black uppercase tracking-widest">{editingId ? '编辑记忆' : '新增记忆'}</h3>
              </div>
              <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600 bg-slate-50 p-2 rounded-full"><X size={16}/></button>
            </header>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-black pl-1">角色 Role</label>
                  <input value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} placeholder="角色名..." className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-black pl-1">日期 Date</label>
                  <input value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} placeholder="YYYY-MM-DD" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-all" />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-black pl-1">地点 Location</label>
                <input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-slate-50 border-border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-all" />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-black pl-1">事件 Event Summary</label>
                <textarea rows={3} value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 focus:bg-white resize-none transition-all" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-black pl-1">情绪 Emotion</label>
                  <input value={formData.emotion} onChange={e => setFormData({...formData, emotion: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-black pl-1">影响 Impact</label>
                  <input value={formData.impact} onChange={e => setFormData({...formData, impact: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition-all" />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              {editingId && (
                <button onClick={() => handleDelete(editingId)} className="flex-1 py-3.5 bg-rose-50 text-rose-500 border border-rose-100 rounded-xl text-xs font-black uppercase active:scale-95 transition-all hover:bg-rose-100">删除</button>
              )}
              <button onClick={handleSave} className="flex-[2] py-3.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase active:scale-95 transition-all hover:bg-indigo-500 shadow-xl shadow-indigo-200">保存记录</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ... (UseItemModal, EditItemModal, DeleteItemModal, InventoryView remain unchanged - assume they are imported or present) ...
const UseItemModal: React.FC<{ item: UserItem; onClose: () => void }> = ({ item, onClose }) => {
  const { setAppNavigation, contacts } = useCharacters();
  const [usageDesc, setUsageDesc] = useState('');
  const [selectedTargetId, setSelectedTargetId] = useState<string>(''); // Default empty

  const handleUse = () => {
    if (!usageDesc.trim()) {
      alert("请描述一下怎么使用这个物品...");
      return;
    }
    // Added: Require selecting a target
    if (!selectedTargetId) {
      alert("请选择对谁使用...");
      return;
    }

    setAppNavigation({ 
      targetAppId: AppID.PRISM, 
      data: { 
        action: 'use_item', 
        item: item, 
        usageDescription: usageDesc,
        targetContactId: selectedTargetId // Pass target contact ID
      } 
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[7000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div className="bg-white border border-indigo-100 w-full max-w-[320px] rounded-[3rem] p-8 shadow-2xl space-y-6 animate-in zoom-in-95 relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-300 hover:text-slate-500"><X size={20} /></button>
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-inner border border-indigo-100 mb-2"><Box size={28} /></div>
          <h3 className="text-xl font-black text-slate-800 tracking-tight">使用物品</h3>
          <p className="text-xs font-bold text-indigo-500">{item.name}</p>
        </div>
        
        {/* Added: Character Selection */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Target Object</label>
          <div className="relative">
            <select 
              value={selectedTargetId} 
              onChange={e => setSelectedTargetId(e.target.value)} 
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-bold text-slate-700 outline-none appearance-none focus:border-indigo-500 transition-all"
            >
              <option value="" disabled>选择使用对象...</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none rotate-90" size={14} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">How to use?</label>
          <textarea value={usageDesc} onChange={e => setUsageDesc(e.target.value)} placeholder="例如：把创可贴贴在他的伤口上..." className="w-full h-24 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-medium text-slate-700 outline-none resize-none focus:border-indigo-500 focus:bg-white transition-all" />
        </div>
        <button onClick={handleUse} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-indigo-500"><ExternalLink size={14} /> 确认并跳转表世界</button>
      </div>
    </div>
  );
};

const EditItemModal: React.FC<{ item: UserItem; onClose: () => void }> = ({ item, onClose }) => {
  const { updateInventoryItem } = useCharacters();
  const [desc, setDesc] = useState(item.description || '');
  const [name, setName] = useState(item.name || '');

  const handleSave = () => {
    updateInventoryItem(item.id, { name, description: desc });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[7000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div className="bg-white border border-slate-100 w-full max-w-[320px] rounded-[3rem] p-8 shadow-2xl space-y-6 animate-in zoom-in-95 relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-300 hover:text-slate-500"><X size={20} /></button>
        <div className="text-center">
          <h3 className="text-lg font-black text-slate-800 tracking-tight mb-4">编辑物品</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-1.5">
             <label className="text-[10px] text-slate-400 uppercase font-black pl-1">Name</label>
             <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-700 outline-none focus:border-indigo-500 transition-all" />
          </div>
          <div className="space-y-1.5">
             <label className="text-[10px] text-slate-400 uppercase font-black pl-1">Description</label>
             <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 transition-all resize-none" />
          </div>
        </div>
        <button onClick={handleSave} className="w-full py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">保存更改</button>
      </div>
    </div>
  );
};

const DeleteItemModal: React.FC<{ item: UserItem; onClose: () => void }> = ({ item, onClose }) => {
  const { removeInventoryItem } = useCharacters();

  const handleConfirm = () => {
    removeInventoryItem(item.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[7000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div className="bg-white border border-rose-100 w-full max-w-[300px] rounded-[3rem] p-8 shadow-2xl space-y-6 text-center animate-in zoom-in-95">
        <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto mb-2 shadow-inner border border-rose-100"><Trash2 size={32} /></div>
        <div className="space-y-2">
          <h3 className="text-lg font-black text-slate-800 tracking-tight">丢弃物品？</h3>
          <p className="text-xs text-slate-400 font-medium">
            确定要丢弃 <span className="text-rose-500 font-bold">{item.name}</span> 吗？<br/>此操作不可恢复。
          </p>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 py-3.5 bg-slate-50 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all">取消</button>
          <button onClick={handleConfirm} className="flex-1 py-3.5 bg-rose-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-rose-200 active:scale-95 transition-all">确认丢弃</button>
        </div>
      </div>
    </div>
  );
};

const InventoryView: React.FC = () => {
  const { inventory, addInventoryItem } = useCharacters();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<UserItem | null>(null);
  const [useTarget, setUseTarget] = useState<UserItem | null>(null);
  const [editTarget, setEditTarget] = useState<UserItem | null>(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  
  // New Item Input State
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');

  const filtered = inventory.filter(i => i.name.includes(search));

  const handleAddNewItem = () => {
    if (!newItemName.trim()) return;
    const newItem: UserItem = { 
      id: `custom_item_${Date.now()}`, 
      name: newItemName, 
      description: newItemDesc, 
      price: 0, 
      category: 'ITEM', 
      image: '', 
      date: new Date().toLocaleString() 
    };
    addInventoryItem(newItem);
    setNewItemName('');
    setNewItemDesc('');
    setIsAddingItem(false);
  };

  return ( 
    <div className="flex flex-col h-full bg-[#f8fafc] animate-in fade-in relative">
      <div className="px-6 py-4 bg-white/80 backdrop-blur border-b border-slate-100 flex gap-2 items-center">
        <div className="relative flex-1">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索物品..." className="w-full bg-slate-100 border-none rounded-xl py-2 pl-9 pr-4 text-xs font-bold text-slate-600 outline-none focus:ring-2 ring-indigo-50 transition-all" />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
        </div>
        <button onClick={() => setIsAddingItem(true)} className="p-2 bg-indigo-50 text-indigo-500 rounded-xl hover:bg-indigo-100 active:scale-90 transition-all"><Plus size={20} /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar pb-32">
        {filtered.length === 0 ? (
            <div className="py-20 text-center opacity-40 flex flex-col items-center gap-4 text-slate-400">
                <Package size={48} strokeWidth={1.5} />
                <p className="text-xs font-black uppercase tracking-widest">暂无物品</p>
            </div>
        ) : (
            filtered.map(item => (
                <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 group hover:shadow-md transition-all">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500 shrink-0 shadow-inner"><Box size={24} strokeWidth={1.5} /></div>
                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-black text-slate-800 truncate">{item.name}</h4>
                    <div className="text-[10px] text-slate-500 font-medium leading-tight line-clamp-2 mt-1 mb-1.5 opacity-80">{item.description}</div>
                    <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2"><span className="text-[9px] text-indigo-400 font-bold bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 uppercase">{item.category || 'ITEM'}</span></div>
                    {item.price > 0 && <span className="text-xs font-black text-slate-700">¥{item.price}</span>}
                    </div>
                </div>
                <div className="flex flex-col gap-1">
                    <button onClick={() => setUseTarget(item)} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold active:scale-95 transition-all shadow-md shadow-indigo-100 hover:bg-indigo-500">使用</button>
                    <div className="flex justify-end gap-1"><button onClick={() => setEditTarget(item)} className="p-1.5 text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-all active:scale-90"><Edit3 size={16} /></button><button onClick={() => setDeleteTarget(item)} className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-90"><Trash2 size={16} /></button></div>
                </div>
                </div>
            ))
        )}
      </div>

      {useTarget && <UseItemModal item={useTarget} onClose={() => setUseTarget(null)} />}
      {editTarget && <EditItemModal item={editTarget} onClose={() => setEditTarget(null)} />}
      {deleteTarget && <DeleteItemModal item={deleteTarget} onClose={() => setDeleteTarget(null)} />}
      
      {isAddingItem && (
        <div className="fixed inset-0 z-[7000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in">
            <div className="bg-white border border-slate-100 w-full max-w-[320px] rounded-[3rem] p-8 shadow-2xl space-y-5 animate-in zoom-in-95 relative">
                <button onClick={() => setIsAddingItem(false)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-500"><X size={20}/></button>
                <h3 className="text-lg font-black text-slate-800 text-center">添加物品</h3>
                <div className="space-y-3">
                    <div className="space-y-1"><label className="text-[10px] text-slate-400 font-bold uppercase pl-1">名称</label><input value={newItemName} onChange={e => setNewItemName(e.target.value)} className="w-full bg-slate-50 border-none p-3 rounded-xl text-xs font-bold outline-none focus:ring-2 ring-indigo-100" /></div>
                    <div className="space-y-1"><label className="text-[10px] text-slate-400 font-bold uppercase pl-1">描述</label><textarea value={newItemDesc} onChange={e => setNewItemDesc(e.target.value)} className="w-full bg-slate-50 border-none p-3 rounded-xl text-xs font-medium outline-none focus:ring-2 ring-indigo-100 resize-none" rows={3} /></div>
                </div>
                <button onClick={handleAddNewItem} className="w-full py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">确认添加</button>
            </div>
        </div>
      )}
  </div>);
};

// --- New Settings Modal Component ---
const MemorySettingsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, updateSettings } = useSettings();
  
  return (
    <div className="fixed inset-0 z-[8000] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
        <div className="bg-white w-full max-w-[320px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 relative overflow-hidden animate-in zoom-in-95">
            <header className="flex justify-between items-center">
                <h3 className="text-xl font-black text-slate-800 italic">记忆库设置</h3>
                <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-full"><X size={20} /></button>
            </header>
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-600">自动总结阈值</label>
                        <span className="text-xs font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded">{settings.autoSummaryThreshold} 条</span>
                    </div>
                    <input 
                        type="range" min="10" max="100" step="10"
                        value={settings.autoSummaryThreshold}
                        onChange={(e) => updateSettings({ autoSummaryThreshold: parseInt(e.target.value) })}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                        当与某个角色的聊天记录新增数量超过此阈值时，系统将在后台自动触发 AI 总结并归档。
                    </p>
                </div>
            </div>
            
            <button onClick={onClose} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all">完成</button>
        </div>
    </div>
  );
};

const MemoryApp: React.FC = () => {
  const { contacts, updateContact, systemTime, currentUser, triggerMemorySync, isMemorySyncing } = useCharacters();
  const { settings } = useSettings();
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [tab, setTab] = useState<'contacts' | 'items'>('contacts');
  
  // New Global Auto-Sync State
  const [globalSyncStatus, setGlobalSyncStatus] = useState<'idle' | 'scanning' | 'syncing' | 'complete'>('idle');
  const [syncProgress, setSyncProgress] = useState<{ currentName: string, count: number, total: number }>({ currentName: '', count: 0, total: 0 });
  const [syncResults, setSyncResults] = useState<string[]>([]);
  
  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);

  const selectedContact = contacts.find(c => c.id === selectedContactId);

  const handleGlobalAutoSync = async () => {
    // Check config exists
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) { alert('请先配置 API。'); return; }
    
    setGlobalSyncStatus('scanning');
    setSyncResults([]);
    const total = contacts.length;
    setSyncProgress({ currentName: 'Initializing...', count: 0, total });

    // Iterate through all contacts sequentially
    for (let i = 0; i < total; i++) {
        const contact = contacts[i];
        setGlobalSyncStatus('syncing');
        setSyncProgress({ currentName: contact.name, count: i + 1, total });

        // Use context function
        const result = await triggerMemorySync(contact.id);
        setSyncResults(prev => [...prev, `${contact.name}: ${result}`]);
        
        // Pause to respect rate limits
        await new Promise(r => setTimeout(r, 1000));
    }

    setGlobalSyncStatus('complete');
  };

  if (selectedContact) {
    return <MemoryEditor contact={selectedContact} onBack={() => setSelectedContactId(null)} />;
  }

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800 font-sans relative">
      <header className="h-32 pt-12 px-6 flex flex-col justify-end pb-4 bg-white/90 border-b border-slate-200 shrink-0 sticky top-0 z-20 backdrop-blur-xl">
        <div className="flex justify-between items-center">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <BrainCircuit className="text-indigo-600" /> 记忆中枢
            </h1>
            <button onClick={() => setShowSettings(true)} className="p-2 text-slate-400 hover:text-indigo-500 transition-colors active:scale-90">
                <Settings size={20} />
            </button>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl mt-3">
          <button onClick={() => setTab('contacts')} className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${tab === 'contacts' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>人际档案</button>
          <button onClick={() => setTab('items')} className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-lg transition-all ${tab === 'items' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>物品清单</button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden relative">
        {tab === 'contacts' ? (
          <div className="h-full overflow-y-auto p-6 space-y-4 custom-scrollbar pb-32">
            {contacts.map(contact => (
              <div 
                key={contact.id} 
                onClick={() => setSelectedContactId(contact.id)}
                className="bg-white p-5 rounded-[1.5rem] border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer flex items-center gap-5 group active:scale-[0.98]"
              >
                <img src={contact.avatar} className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm group-hover:scale-105 transition-transform" alt={contact.name} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-800">{contact.name}</h3>
                    {contact.favorability !== undefined && (
                      <span className="text-[9px] bg-rose-50 text-rose-500 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                        <Heart size={10} fill="currentColor" /> {contact.favorability.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{contact.sign}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[9px] bg-indigo-50 text-indigo-500 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                      {contact.memoryList?.length || 0} 条记录
                    </span>
                    {contact.memoryList && contact.memoryList.length > 0 && (
                       <span className="text-[9px] text-slate-300 font-mono">Last: {contact.memoryList[0].date.split(' ')[0]}</span>
                    )}
                  </div>
                </div>
                <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                  <ArrowRight size={16} />
                </div>
              </div>
            ))}
            {contacts.length === 0 && (
               <div className="py-20 text-center opacity-30 flex flex-col items-center gap-4 text-slate-400">
                 <Fingerprint size={48} strokeWidth={1} />
                 <p className="text-xs font-black font-mono">暂无连接</p>
               </div>
            )}
          </div>
        ) : (
          <InventoryView />
        )}
      </div>

      {/* Global Sync Trigger Button (Bottom Floating) */}
      {tab === 'contacts' && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30">
            <button 
                onClick={handleGlobalAutoSync}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 py-3.5 rounded-full shadow-xl shadow-indigo-200 active:scale-95 transition-all hover:scale-105"
            >
                <Sparkles size={16} />
                <span className="text-xs font-black uppercase tracking-widest">全域记忆同步</span>
            </button>
        </div>
      )}

      {/* Global Sync Progress Overlay Modal */}
      {(globalSyncStatus === 'scanning' || globalSyncStatus === 'syncing' || globalSyncStatus === 'complete') && (
        <div className="fixed inset-0 z-[8000] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
            <div className="bg-white/95 w-full max-w-[320px] rounded-[2.5rem] p-8 text-center shadow-2xl relative overflow-hidden">
                {/* Background Decor */}
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-50 to-transparent pointer-events-none" />
                
                <div className="relative z-10 flex flex-col items-center gap-6">
                    {globalSyncStatus === 'complete' ? (
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center animate-in zoom-in">
                            <CheckCircle2 size={40} />
                        </div>
                    ) : (
                        <div className="w-20 h-20 bg-indigo-100 text-indigo-500 rounded-full flex items-center justify-center animate-pulse relative">
                            <BrainCircuit size={36} />
                            <div className="absolute inset-0 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
                        </div>
                    )}

                    <div className="space-y-2">
                        <h3 className="text-xl font-black text-slate-800 italic">
                            {globalSyncStatus === 'complete' ? '神经链接同步完成' : '记忆重构中...'}
                        </h3>
                        {globalSyncStatus !== 'complete' && (
                            <p className="text-xs text-indigo-500 font-bold uppercase tracking-widest">
                                Processing: {syncProgress.currentName} ({syncProgress.count}/{syncProgress.total})
                            </p>
                        )}
                    </div>

                    {/* Progress Bar */}
                    {globalSyncStatus !== 'complete' && (
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-indigo-500 transition-all duration-500" 
                                style={{ width: `${(syncProgress.count / syncProgress.total) * 100}%` }} 
                            />
                        </div>
                    )}

                    {/* Results Log */}
                    <div className="w-full bg-slate-50 rounded-xl p-4 h-32 overflow-y-auto custom-scrollbar text-left space-y-2 border border-slate-100 shadow-inner">
                        {syncResults.map((res, i) => (
                            <div key={i} className="text-[10px] font-mono text-slate-500 border-b border-slate-100 pb-1 last:border-0">
                                {'>'} {res}
                            </div>
                        ))}
                        {globalSyncStatus !== 'complete' && (
                            <div className="text-[10px] font-mono text-indigo-400 animate-pulse">
                                {'>'} Analyzing neural patterns...
                            </div>
                        )}
                    </div>

                    {globalSyncStatus === 'complete' && (
                        <button 
                            onClick={() => setGlobalSyncStatus('idle')}
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all shadow-lg"
                        >
                            关闭终端
                        </button>
                    )}
                </div>
            </div>
        </div>
      )}
      
      {showSettings && <MemorySettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
};

export default MemoryApp;
