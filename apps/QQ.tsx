
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Search, Plus, MessageSquare, Users, Sparkles, ChevronLeft, Send, 
  Smile, Image as ImageIcon, Mic, MoreVertical, Camera, X, Heart, MapPin, User as UserIcon,
  Save, MessageCircle, RefreshCw, RotateCcw, Trash, Play, Pause, Settings2, UserPlus, AlertCircle, Trash2, Settings, PlusCircle, Check,
  UserCheck,
  Dices,
  ChevronRight,
  UserSearch,
  Type as TypeIcon,
  Palette,
  Cloud,
  Moon,
  Sun,
  Star,
  ToggleLeft,
  ToggleRight,
  Sliders,
  ShoppingBag,
  Gift,
  ArrowRight,
  CheckCircle2,
  Banknote, 
  Coins, 
  ArrowRightLeft, 
  Upload,
  Lock,
  Delete,
  Eye,
  EyeOff,
  Frame, 
  ChevronsUpDown, 
  UserCog,
  Wallpaper, 
  Leaf, 
  Droplets,
  BellOff,
  Home, // 新增 Home 图标
  Link as LinkIcon // 新增 Link 图标
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { ChatMessage, Contact, GroupChat, MessageType, ChatSettings, AppID, UserItem, User } from '../types';
import QQSpace from './QQSpace';
import { Solar, Lunar } from 'lunar-javascript';

// --- 常量定义 ---

const DEFAULT_STICKERS = [
  {url: "https://pic1.imgdb.cn/item/698b33e48b2d4ec3cdd85121.jpg", desc: "不干了"},
  {url: "https://pic1.imgdb.cn/item/698b34648b2d4ec3cdd85134.jpg", desc: "真棒"},
  {url: "https://pic1.imgdb.cn/item/698b33f88b2d4ec3cdd85125.jpg", desc: "感谢"},
  {url: "https://pic1.imgdb.cn/item/698b34b78b2d4ec3cdd8514c.jpg", desc: "可怜巴巴"},
  {url: "https://pic1.imgdb.cn/item/698b34038b2d4ec3cdd85127.jpg", desc: "过少爷日子"},
  {url: "https://pic1.imgdb.cn/item/698bfb218b2d4ec3cdd8918d.jpg", desc: "喝奶茶看戏"},
  {url: "https://pic1.imgdb.cn/item/698b34dc8b2d4ec3cdd85159.jpg", desc: "和你天下第一差"},
  {url: "https://pic1.imgdb.cn/item/698b355e8b2d4ec3cdd85170.jpg", desc: "倾听bro们的心理问题中"},
  {url: "https://pic1.imgdb.cn/item/698b35418b2d4ec3cdd8516e.jpg", desc: "哭，我需要心理委员"},
  {url: "https://pic1.imgdb.cn/item/698b34c18b2d4ec3cdd85151.jpg", desc: "你精神正常吗"},
  {url: "https://pic1.imgdb.cn/item/698b34528b2d4ec3cdd85130.jpg", desc: "分！其他的没兴趣听"},
  {url: "https://pic1.imgdb.cn/item/698b33ef8b2d4ec3cdd85123.jpg", desc: "？不是，哥们你干什么"},
  {url: "https://pic1.imgdb.cn/item/698b34ab8b2d4ec3cdd85148.jpg", desc: "肇事咪逃走"},
  {url: "https://pic1.imgdb.cn/item/698b346e8b2d4ec3cdd85136.jpg", desc: "咬"},
  {url: "https://pic1.imgdb.cn/item/698b32908b2d4ec3cdd850fb.jpg", desc: "重罪"},
  {url: "https://pic1.imgdb.cn/item/698b32538b2d4ec3cdd850eb.jpg", desc: "疑惑看手机"},
  {url: "https://pic1.imgdb.cn/item/698b345a8b2d4ec3cdd85131.jpg", desc: "上吊了"},
  {url: "https://pic1.imgdb.cn/item/698b32788b2d4ec3cdd850f0.jpg", desc: "活着已经够累了，上网打劫你还要刁难我"},
  {url: "https://pic1.imgdb.cn/item/698b32a38b2d4ec3cdd850fc.jpg", desc: "好耶"},
  {url: "https://pic1.imgdb.cn/item/698b32a68b2d4ec3cdd850fd.jpg", desc: "装哭"},
  {url: "https://pic1.imgdb.cn/item/698b32168b2d4ec3cdd850dd.jpg", desc: "熬夜赶作业"},
  {url: "https://pic1.imgdb.cn/item/698b324e8b2d4ec3cdd850e8.jpg", desc: "被关大牢进去了"},
  {url: "https://pic1.imgdb.cn/item/698b322b8b2d4ec3cdd850df.jpg", desc: "委屈流泪"},
  {url: "https://pic1.imgdb.cn/item/698b31d78b2d4ec3cdd850d5.jpg", desc: "无奈"},
  {url: "https://pic1.imgdb.cn/item/698b31a48b2d4ec3cdd850cf.jpg", desc: "贴贴"}
];

// --- API 解析工具 (Robust JSON/SSE Parser) ---
async function safeAIRequest(url: string, apiKey: string, body: any) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) throw new Error(`API Error: ${response.status}`);

  const text = await response.text();
  
  // 1. Try standard JSON parse
  try {
    const json = JSON.parse(text);
    // If it's wrapped in a data object or choices, extract content
    if (json.choices?.[0]?.message?.content) return json.choices[0].message.content;
    return JSON.stringify(json); // Return as string if unknown format
  } catch (e) {
    // 2. Fallback: Manual SSE Parsing (for streams masquerading as text)
    console.warn("JSON Parse failed, attempting SSE decode...");
    const lines = text.split('\n');
    let fullContent = '';
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const dataStr = line.slice(6).trim();
        if (dataStr === '[DONE]') continue;
        try {
          const chunk = JSON.parse(dataStr);
          const delta = chunk.choices?.[0]?.delta?.content || chunk.choices?.[0]?.message?.content || '';
          fullContent += delta;
        } catch (err) {
          // Ignore malformed chunks
        }
      }
    }
    
    if (fullContent) return fullContent;
    // If absolutely failed to parse anything meaningful, try to return text as-is if it looks like content
    // otherwise throw error
    if (text.trim().startsWith('{') || text.trim().startsWith('[')) throw new Error(`Failed to parse API response: ${text.slice(0, 50)}...`);
    return text;
  }
}

// --- 好感度审计原则常量 (Modified: Implicit Logic) ---
const FAVORABILITY_RULES = `
### [好感度审计原则 · 隐形执行版]

#### 1. [核心原则与数值定义]

*   **[维度解耦]:** 本数值**仅**代表角色对 User 的 **[恋爱倾向/浪漫心动]**。
*   **[轨道定义]:** 
    *   **身份轨道 (Track A):** 包含"职业赏识、江湖义气、忠诚、敬佩、过命的战友情"。
    *   **恋爱轨道 (Track B):** 涉及"私人情绪、暧昧拉扯、跨越边界的关心、浪漫吸引"。
*   **[过命交情防护]:** 必须严格区分"生死交付的信任"与"浪漫爱意"。

#### 2. [阶段阈值 (Stage Thresholds)]
*   **Stage 0 [0~20] (边界期)**: 内心毫无波澜，严禁产生旖旎念头。
*   **Stage 1 [21~40] (试探期)**: 认为 User 是"不错的人"，但不是"对的人"。
*   **Stage 2 [41~60] (升温期)**: 出现心动信号，但内心仍有权衡。
*   **Stage 2.5 [61~70] (逻辑锁)**: 除非有明确告白/确立关系，否则锁死在 70 以下。
*   **Stage 3 [71~85] (热恋期)**: 唯一伴侣，心理防线解除。
*   **Stage 4+**: 深层连接。

#### 3. [逻辑推演指令] (Internal Monologue)
请在生成回复前，在后台默默执行以下逻辑，**绝对不要输出这些步骤**：
1. 读取当前好感度数值。
2. 判定当前所属阶段 (Stage)。
3. 检查生成的回复是否符合该阶段（例如：Stage 1 不能说出 Stage 3 的情话）。
4. 如果越级，立即降级重写。
`;

const getStage = (fav: number) => {
  if (fav <= 20) return "0 (边界期)";
  if (fav <= 40) return "1 (试探期)";
  if (fav <= 60) return "2 (升温期)";
  if (fav <= 70) return "2.5 (逻辑锁)";
  if (fav <= 85) return "3 (热恋期)";
  if (fav <= 95) return "4 (深层连接)";
  return "5 (共生期)";
};

// --- Helper: Get Holiday Context (Enhanced) ---
const getHolidayContext = (date: Date) => {
  const solar = Solar.fromDate(date);
  const lunar = Lunar.fromDate(date);
  const solarFestivals = solar.getFestivals();
  const lunarFestivals = lunar.getFestivals();
  
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();
  const weekDay = date.getDay(); // 0-6 (0 is Sunday)

  let status = "WORK_DAY"; // WORK_DAY, WEEKEND, HOLIDAY, VACATION
  let info = "";
  let behaviorInstruction = "";

  // 1. 寒暑假判定 (Date Ranges)
  // 寒假：约 1.15 - 2.25
  if ((month === 1 && day >= 15) || (month === 2 && day <= 25)) {
      status = "VACATION";
      info = "【当前处于寒假期间】";
      behaviorInstruction = "所有学生角色均放假在家或在外游玩。**严禁**出现上课、在教室、写作业（除非是寒假作业）、被老师点名等学校场景。请聊过年、旅游、寒假安排。";
  }
  // 暑假：7.1 - 8.31
  else if (month === 7 || month === 8) {
      status = "VACATION";
      info = "【当前处于暑假期间】";
      behaviorInstruction = "所有学生角色均放假。**严禁**生成学校上课剧情。角色可能在打工、旅游、宅家打游戏。";
  }
  // 国庆：10.1 - 10.7
  else if (month === 10 && day >= 1 && day <= 7) {
      status = "HOLIDAY";
      info = "【国庆黄金周假期】";
      behaviorInstruction = "全员放假。适合出游、聚会。禁止出现上学上班剧情。";
  }
  // 五一：5.1 - 5.5
  else if (month === 5 && day >= 1 && day <= 5) {
      status = "HOLIDAY";
      info = "【五一劳动节假期】";
      behaviorInstruction = "全员放假。适合户外活动。";
  }
  // 元旦：1.1 - 1.3
  else if (month === 1 && day <= 3) {
      status = "HOLIDAY";
      info = "【元旦假期】";
      behaviorInstruction = "全员放假。跨年氛围。";
  }
  
  // 2. 特殊节日判定 (Specific Days)
  if (month === 2 && day === 14) {
      info += " 今天是情人节。";
      behaviorInstruction += " 适合表达爱意或送出礼物。";
  }
  if (month === 12 && day === 25) {
      info += " 今天是圣诞节。";
      behaviorInstruction += " 气氛浪漫或温馨，适合互送礼物。";
  }
  
  for (const f of lunarFestivals) {
    if (f.includes("春节")) {
        status = "HOLIDAY";
        info += " 今天是春节。";
        behaviorInstruction += " 必须提及过年、红包、春晚等话题。";
    }
    if (f.includes("中秋")) {
        status = "HOLIDAY";
        info += " 今天是中秋节。";
        behaviorInstruction += " 提及月饼、赏月、团圆。";
    }
    if (f.includes("七夕")) {
        info += " 今天是七夕。";
        behaviorInstruction += " 中国情人节氛围。";
    }
  }

  // 3. 周末判定 (如果不是假期，再看是不是周末)
  if (status === "WORK_DAY" && (weekDay === 0 || weekDay === 6)) {
      status = "WEEKEND";
      info += " 今天是周末。";
      behaviorInstruction += " 不用上课，适合约会、睡懒觉、出去玩。";
  }

  return { info, behaviorInstruction, status };
};

// --- 头像框数据 ---
const AVATAR_FRAMES = [
  { id: 'none', name: '无边框', img: '' },
  { id: 'frame_1', name: '二进制', img: 'https://files.catbox.moe/jh5oyf.png' },
  { id: 'frame_2', name: '糯叽', img: 'https://files.catbox.moe/6d7clk.png' },
  { id: 'frame_3', name: '云朵小铺', img: 'https://files.catbox.moe/ft2fav.png' },
  { id: 'frame_4', name: '软雾', img: 'https://files.catbox.moe/ezgwg7.png' },
  { id: 'frame_5', name: '珂珞', img: 'https://files.catbox.moe/rgj044.png' },
  { id: 'frame_6', name: '米卡诺', img: 'https://files.catbox.moe/u4a3di.png' },
  { id: 'frame_7', name: '小软栗', img: 'https://files.catbox.moe/riwpzf.png' },
  { id: 'frame_8', name: '甜屿', img: 'https://files.catbox.moe/apfx1r.png' },
  { id: 'frame_9', name: '春日来信', img: 'https://files.catbox.moe/e45asg.png' }
];

// --- 气泡样式数据 ---
const BUBBLE_STYLES = [
  { id: 'premium_grey', name: '极简深灰', color: 'bg-[#334155]', textColor: 'text-white', border: 'border-transparent', icon: <Star size={14} className="text-slate-400" /> },
  { id: 'glass', name: '清新晨露', color: 'bg-white/80 backdrop-blur-md', textColor: 'text-indigo-900', border: 'border-white', icon: <Sparkles size={14} className="text-indigo-300" /> },
  { id: 'pastel', name: '桃子汽水', color: 'bg-[#fce7f3]', textColor: 'text-[#be185d]', border: 'border-[#fbcfe8]', icon: <Heart size={14} className="text-[#db2777]" /> }, 
  { id: 'blue', name: '极地冰川', color: 'bg-[#e0f2fe]', textColor: 'text-slate-700', border: 'border-[#bae6fd]', icon: <Cloud size={14} className="text-[#0284c7]" /> }, 
  { id: 'lavender', name: '雾霾紫', color: 'bg-[#f3e8ff]', textColor: 'text-[#9333ea]', border: 'border-[#d8b4fe]', icon: <Moon size={14} className="text-[#9333ea]" /> }, 
  { id: 'lemon', name: '奶酪黄', color: 'bg-[#fef9c3]', textColor: 'text-[#b45309]', border: 'border-[#fde047]', icon: <Sun size={14} className="text-[#ca8a04]" /> }, 
  { id: 'fresh_blue', name: '海盐蓝', color: 'bg-[#ecfeff]', textColor: 'text-[#0891b2]', border: 'border-[#a5f3fc]', icon: <Droplets size={14} className="text-[#0891b2]" /> }, 
  { id: 'macaron_green', name: '抹茶绿', color: 'bg-[#ecfccb]', textColor: 'text-[#65a30d]', border: 'border-[#d9f99d]', icon: <Leaf size={14} className="text-[#65a30d]" /> }, 
];

// --- 封装：头像组件 ---
const AvatarWithFrame: React.FC<{ 
  src: string; 
  frameId?: string; 
  size?: string; 
  className?: string;
  isGroup?: boolean;
}> = ({ src, frameId, size = "w-10 h-10", className = "", isGroup = false }) => {
  const frameUrl = frameId && frameId !== 'none' ? AVATAR_FRAMES.find(f => f.id === frameId)?.img : null;
  
  return (
    <div className={`relative flex-shrink-0 flex items-center justify-center ${size} ${className}`}>
      <img 
        src={src} 
        className={`w-full h-full object-cover border border-white/20 shadow-sm ${isGroup ? 'rounded-[25%]' : 'rounded-full'}`} 
        alt="avatar"
      />
      {frameUrl && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[135%] h-[135%] pointer-events-none z-10 flex items-center justify-center">
          <img src={frameUrl} className="w-full h-full object-contain" alt="frame" />
        </div>
      )}
    </div>
  );
};

// --- 子组件：消息操作菜单 ---
const MessageActionMenu: React.FC<{
  message: ChatMessage;
  onClose: () => void;
  onWithdraw: (id: string) => void;
  onDelete: (id: string) => void;
  position: { x: number; y: number };
}> = ({ message, onClose, onWithdraw, onDelete, position }) => {
  const isMe = message.sender === 'me';
  const isWithdrawn = message.type === 'text' && message.content === '你撤回了一条消息';

  return (
    <div className="absolute inset-0 z-[5000]" onClick={onClose}>
      <div 
        className="absolute bg-white/95 backdrop-blur-xl border border-slate-100 rounded-[2rem] shadow-2xl py-2 w-32 animate-in zoom-in-95 duration-200 overflow-hidden"
        style={{ 
          left: Math.min(position.x - 20, 200),
          top: Math.min(position.y - 100, 500) 
        }}
        onClick={e => e.stopPropagation()}
      >
        {isMe && !isWithdrawn && (
          <button onClick={() => { onWithdraw(message.id); onClose(); }} className="w-full px-4 py-3 flex items-center gap-3 text-slate-600 hover:bg-slate-50 transition-colors border-b border-slate-50">
            <RotateCcw size={14} /><span className="text-[11px] font-black uppercase tracking-widest">撤回</span>
          </button>
        )}
        <button 
          onClick={() => { onDelete(message.id); onClose(); }} 
          className="w-full px-4 py-3 flex items-center gap-3 text-rose-500 hover:bg-slate-50 transition-colors"
        >
          <Trash size={14} /><span className="text-[11px] font-black uppercase tracking-widest">删除</span>
        </button>
      </div>
    </div>
  );
};

const MediaBubble: React.FC<{ message: ChatMessage; isMe: boolean; bubbleStyle?: string; onReceiveTransfer?: () => void }> = ({ message, isMe, bubbleStyle, onReceiveTransfer }) => {
  const [playing, setPlaying] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);

  // --- Transfer Bubble ---
  if (message.type === 'transfer') {
    const status = message.metadata?.transferStatus || 'pending';
    const amount = message.metadata?.transferAmount || 0;
    const desc = message.metadata?.transferDesc || '转账给您';
    const isPending = status === 'pending';
    
    const bubbleColor = status === 'accepted' ? 'bg-[#f7c88b]' : (status === 'rejected' ? 'bg-slate-300' : 'bg-[#fa9d3b]');
    const statusText = status === 'accepted' ? '已领取' : (status === 'rejected' ? '已退还' : '待领取');
    
    const handleClick = () => {
      if (!isMe && isPending && onReceiveTransfer) {
        onReceiveTransfer();
      }
    };

    return (
      <div 
        onClick={handleClick}
        className={`w-60 rounded-xl overflow-hidden shadow-sm relative border border-black/5 ${!isMe && isPending ? 'cursor-pointer active:scale-95 transition-transform' : ''}`}
      >
        <div className={`${bubbleColor} p-4 flex items-center gap-4 transition-colors`}>
          <div className="w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center">
             {status === 'accepted' ? <CheckCircle2 size={20} className="text-white" /> : <ArrowRightLeft size={20} className="text-white" />}
          </div>
          <div className="flex flex-col text-white">
            <span className="text-base font-bold">¥{amount.toFixed(2)}</span>
            <span className="text-[10px] opacity-90">{desc}</span>
          </div>
        </div>
        <div className="bg-white px-4 py-2 text-[10px] text-slate-400 font-medium flex justify-between items-center">
          <span>{isMe ? 'QQ转账' : 'QQ转账'}</span>
          <span>{statusText}</span>
        </div>
      </div>
    );
  }

  if (message.type === 'image') {
    const isUrl = message.content.startsWith('http') || message.content.startsWith('data:');
    const shouldShowDescriptionCard = imgLoadError || !isUrl || message.content.includes('[图片');
    if (shouldShowDescriptionCard && !isMe) {
      const displayDesc = message.content.replace(/\[图片:?|\]/g, '').trim() || (message.metadata?.description) || "正在同步意境影像...";
      return (
        <div className="relative overflow-hidden rounded-[2.2rem] bg-gradient-to-br from-indigo-50/90 via-white to-pink-50/80 border-2 border-white shadow-xl p-7 min-w-[220px] max-w-[260px] animate-in zoom-in-95 ring-4 ring-black/5">
          <div className="absolute top-4 right-4 opacity-20 text-indigo-400 rotate-12"><Sparkles size={22} /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <header className="flex items-center justify-between border-b border-indigo-100/50 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200"><ImageIcon size={12} className="text-white" /></div>
                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.25em]">Concept_View</span>
              </div>
              <div className="flex gap-1"><div className="w-1 h-1 bg-indigo-200 rounded-full" /><div className="w-1 h-1 bg-indigo-200 rounded-full" /></div>
            </header>
            <p className="text-[14px] text-slate-700 font-medium leading-relaxed italic tracking-tight">“{displayDesc}”</p>
            <footer className="flex items-center justify-between mt-2 pt-3 border-t border-slate-50">
               <span className="text-[7px] font-black text-slate-300 uppercase tracking-widest">Dimension_Resonance</span>
               <div className="h-1.5 w-12 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-400 w-2/3 rounded-full animate-pulse" /></div>
            </footer>
          </div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-400/5 rounded-full blur-3xl" />
        </div>
      );
    }
    return (
      <div className="relative rounded-2xl border-2 border-white shadow-sm overflow-hidden bg-slate-50 min-h-[100px] flex items-center justify-center">
        <img src={message.content} className="max-w-[200px] block transition-opacity duration-300" alt="media" onError={() => setImgLoadError(true)} />
        {message.metadata?.description && !imgLoadError && <div className="absolute inset-0 top-auto bg-black/60 p-2 text-[9px] text-white/90 backdrop-blur-sm border-t border-white/10">{message.metadata.description}</div>}
      </div>
    );
  }
  if (message.type === 'voice') {
    const dur = message.duration || 3;
    const isSpecialTheme = ['glass', 'pastel', 'lemon', 'lavender', 'blue', 'fresh_blue', 'macaron_green'].includes(bubbleStyle || '');
    const colorClass = (isMe && !isSpecialTheme) ? 'text-white' : 'text-indigo-500';
    const borderClass = (isMe && !isSpecialTheme) ? 'border-white/20' : 'border-slate-100';
    return (
      <div className="flex flex-col gap-2 min-w-[150px]" onClick={(e) => { e.stopPropagation(); if (playing) return; setPlaying(true); setTimeout(() => setPlaying(false), dur * 1000); }}>
        <div className={`flex items-center gap-3 cursor-pointer ${colorClass}`}>
          <div className="flex gap-1 items-end h-5">{[1, 2, 3, 4, 5, 4, 3, 2, 1, 2].map((h, i) => (<div key={i} className="w-0.5 bg-current rounded-full transition-all duration-300" style={{ height: playing ? `${Math.random() * 16 + 4}px` : '4px' }} />))}</div>
          <span className="text-[11px] font-black font-mono">{dur}"</span>
          {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-1" />}
        </div>
        <div className={`text-[10px] pt-2 border-t ${borderClass} opacity-70`}>{message.content}</div>
      </div>
    );
  }
  if (message.type === 'sticker') return (<div className="relative"><img src={message.content} className="w-24 h-24 object-contain block" alt="sticker" />{message.metadata?.description && (<div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/70 text-white text-[8px] px-2 py-0.5 rounded-full opacity-0 hover:opacity-100 transition-opacity">{message.metadata.description}</div>)}</div>);
  if (message.type === 'location') return (
    <div className={`flex flex-col gap-3 min-w-[180px] p-4 rounded-3xl border ${isMe ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white border-slate-100 text-slate-700'}`}>
      <div className="flex items-center gap-2">
        <div className={`p-2 rounded-xl ${isMe ? 'bg-indigo-50' : 'bg-indigo-50 text-indigo-500'}`}>
          <MapPin size={16} />
        </div>
        <div className="flex flex-col">
          {/* Fix: Allow location name to wrap and handle overflow gracefully */}
          <span className="text-xs font-black break-words whitespace-pre-wrap leading-tight">{message.content}</span>
          {message.metadata?.distance && <span className="text-[9px] opacity-70 mt-1">距离: {message.metadata.distance}</span>}
        </div>
      </div>
      <div className="h-20 w-full rounded-2xl bg-slate-900/10 flex flex-col items-center justify-center text-[9px] font-bold opacity-30 gap-1">
        <div className="w-2/3 h-[1px] bg-current" />
        LOCATION_SYNCED
      </div>
    </div>
  );
  if (message.type === 'share_card') {
    const meta = message.metadata || {};
    const isPurchased = meta.status === 'purchased';
    
    return (
      <div className={`flex flex-col gap-2 min-w-[200px] p-4 rounded-3xl border ${isPurchased ? 'bg-rose-50 border-rose-100' : (isMe ? 'bg-white/10 border-white/20 text-white' : 'bg-slate-50 border-slate-100 text-slate-700')}`}>
        <div className="flex items-center justify-between mb-1 opacity-70">
          <div className="flex items-center gap-2">
            {isPurchased ? <Gift size={14} className="text-rose-500" /> : <ShoppingBag size={12} />}
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isPurchased ? 'text-rose-500' : ''}`}>
              {isPurchased ? 'Gift Order' : 'Shop Share'}
            </span>
          </div>
          {isPurchased && <CheckCircle2 size={12} className="text-rose-500" />}
        </div>
        <div className={`p-3 rounded-2xl ${isMe && !isPurchased ? 'bg-black/20' : 'bg-white'} border border-transparent`}>
          <h4 className="text-xs font-black truncate mb-1">{meta.productName}</h4>
          <p className="text-[10px] opacity-70 line-clamp-2 mb-2">{meta.productDesc}</p>
          <div className="flex justify-between items-center">
            <span className="text-xs font-black text-rose-400">¥{meta.productPrice}</span>
            {isPurchased ? (
              <span className="text-[8px] bg-rose-100 text-rose-500 px-2 py-0.5 rounded font-bold">已购买</span>
            ) : (
              <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center"><ArrowRight size={10} className="text-slate-500" /></div>
            )}
          </div>
        </div>
        {isPurchased && (
          <p className="text-[9px] text-rose-400 text-center font-bold mt-1">
            对方已为你购买，物品已存入记忆库
          </p>
        )}
      </div>
    );
  }
  return <span className="text-xs italic text-slate-300">[未知协议消息]</span>;
};

// --- MediaInputModal ---
const MediaInputModal: React.FC<{ type: MessageType; onClose: () => void; onSubmit: (type: MessageType, content: string, metadata?: any) => void; }> = ({ type, onClose, onSubmit }) => {
  const [val, setVal] = useState(''); 
  const [desc, setDesc] = useState(''); 
  const [distance, setDistance] = useState(''); 
  const [duration, setDuration] = useState(5); 
  const [isAddingSticker, setIsAddingSticker] = useState(false); 
  const [newStickerUrl, setNewStickerUrl] = useState(''); 
  const [newStickerDesc, setNewStickerDesc] = useState(''); 
  const [stickers, setStickers] = useState<{url: string, desc: string}[]>(() => { 
    const saved = localStorage.getItem('qq_v4_stickers'); 
    return saved ? JSON.parse(saved) : DEFAULT_STICKERS; 
  }); 
  
  const saveStickers = (list: {url: string, desc: string}[]) => { setStickers(list); localStorage.setItem('qq_v4_stickers', JSON.stringify(list)); }; 
  const handleCommitNewSticker = () => { if(!newStickerUrl.trim()) return; const newList = [...stickers, { url: newStickerUrl, desc: newStickerDesc || '表情' }]; saveStickers(newList); setNewStickerUrl(''); setNewStickerDesc(''); setIsAddingSticker(false); };
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<string>>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setter(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="absolute inset-0 z-[4000] flex items-center justify-center p-6 bg-black/50 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white/95 border border-white/50 w-full max-w-[340px] rounded-[3rem] p-8 shadow-2xl space-y-6 animate-in zoom-in-95">
        <header className="flex justify-between items-center">
          <h3 className="text-xl font-black text-slate-800 tracking-tighter">{type === 'image' ? '相册' : type === 'voice' ? '录语音' : type === 'location' ? '位置' : '表情包'}</h3>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-rose-500 transition-colors"><X size={24}/></button>
        </header>
        
        {type === 'image' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Local Image</label>
              <div className="relative">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setVal)}
                  className="hidden" 
                  id="img-upload"
                />
                <label 
                  htmlFor="img-upload" 
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs outline-none focus:ring-4 ring-indigo-100 block text-center cursor-pointer text-slate-500 font-bold hover:bg-slate-100 transition-colors"
                >
                  {val ? "已选择图片 (点击更换)" : "点击上传图片"}
                </label>
              </div>
              {val && (
                <div className="mt-2 w-full h-32 bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 flex items-center justify-center">
                  <img src={val} className="max-w-full max-h-full object-contain" alt="preview" />
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Description (AI Vision)</label>
              <textarea 
                value={desc} 
                onChange={e => setDesc(e.target.value)} 
                placeholder="角色将据此进行对话..." 
                className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs outline-none h-24 resize-none" 
              />
            </div>
          </div>
        )}
        
        {type === 'voice' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Voice Text</label>
              <textarea autoFocus value={val} onChange={e => setVal(e.target.value)} placeholder="输入你想发送的语音内容..." className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs outline-none h-28 resize-none" />
            </div>
            <div className="flex items-center gap-4 px-2">
              <span className="text-[10px] font-black text-slate-400">DURATION: {duration}s</span>
              <input type="range" min="1" max="60" value={duration} onChange={e => setDuration(parseInt(e.target.value))} className="flex-1 accent-indigo-500" />
            </div>
          </div>
        )}
        
        {type === 'location' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Destination</label>
              <input autoFocus value={val} onChange={e => setVal(e.target.value)} placeholder="如: A大天台、便利店门口..." className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs outline-none focus:ring-2 ring-indigo-100" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Distance (Optional)</label>
              <input value={distance} onChange={e => setDistance(e.target.value)} placeholder="如: 500m, 2.5km..." className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs outline-none focus:ring-2 ring-indigo-100" />
            </div>
          </div>
        )}
        
        {type === 'sticker' && (
          <div className="space-y-4">
            {isAddingSticker ? (
              <div className="space-y-4 p-2 bg-indigo-50/50 rounded-3xl animate-in slide-in-from-top-2">
                <div className="space-y-2">
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, setNewStickerUrl)}
                      className="hidden" 
                      id="sticker-upload"
                    />
                    <label 
                      htmlFor="sticker-upload" 
                      className="w-full bg-white border-none p-4 rounded-2xl text-xs outline-none shadow-sm block text-center cursor-pointer text-slate-500 font-bold hover:bg-slate-50 transition-colors"
                    >
                      {newStickerUrl && !newStickerUrl.startsWith('http') ? "已选择 (点击更换)" : "上传本地表情"}
                    </label>
                  </div>
                  
                  {/* 新增：URL 输入框 */}
                  <div className="flex items-center gap-2 text-[10px] text-slate-300 font-bold uppercase tracking-widest my-1">
                      <span className="h-px bg-slate-200 flex-1" /> OR <span className="h-px bg-slate-200 flex-1" />
                  </div>
                  <div className="relative">
                       <LinkIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                       <input
                          value={newStickerUrl.startsWith('http') ? newStickerUrl : ''}
                          onChange={(e) => setNewStickerUrl(e.target.value)}
                          placeholder="粘贴图片 URL (http://...)"
                          className="w-full bg-white border-none pl-10 pr-4 py-4 rounded-2xl text-xs outline-none shadow-sm text-slate-600 focus:ring-2 ring-indigo-100 transition-all"
                       />
                  </div>

                  {newStickerUrl && <img src={newStickerUrl} className="w-20 h-20 object-contain mx-auto rounded-lg shadow-sm bg-white mt-2" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} onLoad={(e) => (e.target as HTMLImageElement).style.display = 'block'} />}
                  <input value={newStickerDesc} onChange={e => setNewStickerDesc(e.target.value)} placeholder="描述..." className="w-full bg-white border-none p-4 rounded-2xl text-xs outline-none shadow-sm" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setIsAddingSticker(false)} className="flex-1 py-3 bg-white text-slate-400 rounded-xl text-[10px] font-black uppercase">取消</button>
                  <button onClick={handleCommitNewSticker} className="flex-1 py-3 bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-indigo-100">确认添加</button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto custom-scrollbar p-1">
                {stickers.map((s, i) => (
                  <div key={i} className="relative group aspect-square bg-slate-50 rounded-2xl flex items-center justify-center cursor-pointer border-2 border-transparent hover:border-indigo-400 transition-all overflow-visible" onClick={() => onSubmit('sticker', s.url, { description: s.desc })}>
                    <img src={s.url} className="w-full h-full object-contain p-2" />
                    <button onClick={(e) => { e.stopPropagation(); saveStickers(stickers.filter((_, idx)=>idx!==i)); }} className="absolute -top-2 -right-2 bg-rose-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 shadow-xl border border-white"><X size={10} /></button>
                    <div className="absolute -bottom-1 inset-x-0 text-center opacity-0 group-hover:opacity-100 pointer-events-none">
                      <span className="bg-black/70 text-white text-[7px] px-1.5 rounded-full">{s.desc}</span>
                    </div>
                  </div>
                ))}
                <button onClick={() => setIsAddingSticker(true)} className="aspect-square bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-300 hover:text-indigo-500 hover:border-indigo-200 transition-all active:scale-90">
                  <PlusCircle size={26} />
                  <span className="text-[8px] font-black mt-1 uppercase">Import</span>
                </button>
              </div>
            )}
          </div>
        )}
        
        {type !== 'sticker' && (
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-4 bg-slate-100 text-slate-400 rounded-2xl text-[11px] font-black uppercase active:scale-95 transition-all">取消</button>
            <button onClick={() => onSubmit(type, val, { description: desc, duration: type === 'voice' ? duration : undefined, distance: type === 'location' ? distance : undefined })} className="flex-1 py-4 bg-indigo-500 text-white rounded-2xl text-[11px] font-black uppercase shadow-xl shadow-indigo-100 active:scale-95 transition-all">发送</button>
          </div>
        )}
      </div>
    </div>
  );
};

const AddModal: React.FC<{
  strangers: Contact[];
  existingContacts: Contact[];
  existingGroups: GroupChat[];
  onClose: () => void;
  onAddContact: (contact: Contact) => void;
  onAddGroup: (group: GroupChat) => void;
}> = ({ strangers, existingContacts, existingGroups, onClose, onAddContact, onAddGroup }) => {
  const [query, setQuery] = useState(''); 
  const [tab, setTab] = useState<'person' | 'group'>('person'); 
  const matchedStrangers = strangers.filter(s => (s.name.includes(query) || s.id.includes(query)) && !existingContacts.find(c => c.id === s.id));
  
  // 新增：群成员选择状态
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const toggleMember = (id: string) => {
    if (selectedMembers.includes(id)) setSelectedMembers(prev => prev.filter(m => m !== id));
    else setSelectedMembers(prev => [...prev, id]);
  };

  const handleCreateAndAdd = (name: string) => { 
      const finalName = name.trim() || (tab === 'person' ? '佚名好友' : '未名群聊'); 
      const seed = name || Date.now().toString(); 
      
      if (tab === 'person') { 
          const newContact: Contact = { 
              id: `user_friend_${Date.now()}`, 
              name: finalName, 
              avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=f8fafc`, 
              defaultAvatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=f8fafc`, 
              sign: "这个好友刚刚添加，点击核心设定编辑 TA 的故事。", 
              persona: "新好友的人格尚未初始化。你可以通过核心设定编辑 TA 的性格、身份和系统提示词。", 
              systemPrompt: "你扮演一个新加入的好友。根据用户后续设定的性格进行回复。", 
              replyStyle: "normal", 
              isFriend: true, 
              bubbleStyle: "default", 
              chatBg: "classic",
              favorability: 0 // Default to 0
          }; 
          onAddContact(newContact); 
      } else { 
          // 包含自己和选中的成员
          const members = ['user_01', ...selectedMembers];
          const newGroup: GroupChat = { 
              id: `group_node_${Date.now()}`, 
              name: finalName, 
              avatar: `https://api.dicebear.com/7.x/shapes/svg?seed=${seed}`, 
              description: `这是一个新建立的群聊 (${members.length}人)。请点击“核心设定”编辑群聊背景、成员人设和互动规则。`, 
              members: members, 
              lastMsg: "群聊已建立，快去核心设定配置你的路人 NPC 吧！", 
              time: "刚刚", 
              chatBg: "classic" 
          }; 
          onAddGroup(newGroup); 
      } 
      onClose(); 
  };

  return (
    <div className="absolute inset-0 z-[4000] flex flex-col bg-[#f8fafc] animate-in slide-in-from-bottom duration-300">
        <header className="h-28 pt-12 px-6 flex items-center justify-between bg-white border-b border-slate-100">
            <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-all active:scale-90"><ChevronLeft size={28} /></button>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">添加好友/群</h3>
            <div className="w-10" />
        </header>
        <div className="bg-white px-6 py-4 space-y-4">
            <div className="flex bg-slate-100 p-1 rounded-2xl">
                <button onClick={() => setTab('person')} className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all ${tab === 'person' ? 'bg-white text-indigo-500 shadow-sm' : 'text-slate-400'}`}>找人</button>
                <button onClick={() => setTab('group')} className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all ${tab === 'group' ? 'bg-white text-indigo-500 shadow-sm' : 'text-slate-400'}`}>找群</button>
            </div>
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder={tab === 'person' ? "输入好友昵称/QQ号..." : "输入群聊名称..."} className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none focus:ring-2 ring-indigo-100 transition-all font-medium" />
            </div>
        </div>
        
        {/* 新增：群成员选择区域 */}
        {tab === 'group' && (
          <div className="mt-2 px-6 pb-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">邀请群成员 ({selectedMembers.length})</p>
            <div className="flex gap-4 overflow-x-auto pb-4 pt-1 no-scrollbar">
               {existingContacts.map(c => (
                 <div 
                   key={c.id} 
                   onClick={() => toggleMember(c.id)}
                   className={`flex flex-col items-center gap-2 min-w-[60px] cursor-pointer transition-all active:scale-95 group ${selectedMembers.includes(c.id) ? 'opacity-100 scale-105' : 'opacity-50 grayscale hover:grayscale-0'}`}
                 >
                   <div className="relative">
                      <img src={c.avatar} className={`w-12 h-12 rounded-full object-cover border-2 shadow-sm ${selectedMembers.includes(c.id) ? 'border-indigo-500' : 'border-slate-100'}`} />
                      {selectedMembers.includes(c.id) && <div className="absolute -bottom-1 -right-1 bg-indigo-500 text-white rounded-full p-0.5 border-2 border-white"><Check size={8} strokeWidth={4} /></div>}
                   </div>
                   <span className={`text-[10px] font-bold truncate max-w-full ${selectedMembers.includes(c.id) ? 'text-indigo-600' : 'text-slate-500'}`}>{c.name}</span>
                 </div>
               ))}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-2 space-y-6">
            <section className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] pl-2">Search Results</h4>
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-50">
                    {tab === 'person' && matchedStrangers.map(s => (
                        <div key={s.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-all animate-in fade-in">
                            <div className="flex items-center gap-4">
                                <img src={s.avatar} className="w-12 h-12 rounded-full object-cover border border-slate-100" alt="av" />
                                <div className="min-w-0">
                                    <p className="text-sm font-black text-slate-800 truncate">{s.name}</p>
                                    <p className="text-[10px] text-slate-400 font-medium truncate uppercase tracking-tighter italic">Preset_Contact</p>
                                </div>
                            </div>
                            <button onClick={() => { onAddContact(s); onClose(); }} className="p-3 text-indigo-500 bg-indigo-50 hover:bg-indigo-500 hover:text-white rounded-2xl transition-all active:scale-90">
                                <Plus size={20} strokeWidth={3} />
                            </button>
                        </div>
                    ))}
                    <div onClick={() => handleCreateAndAdd(query)} className="flex items-center justify-between p-4 group cursor-pointer hover:bg-indigo-50 transition-all active:bg-indigo-100">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                {tab === 'person' ? <UserSearch size={22} /> : <Users size={22} />}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-black text-indigo-500 truncate max-w-[180px]">
                                    {query.trim() ? `${tab === 'person' ? '添加好友' : '创建群聊'}: ${query}` : (tab === 'person' ? '添加新的好友' : '创建新的群聊')}
                                </p>
                                <p className="text-[10px] text-slate-300 font-bold uppercase tracking-tighter">
                                    {tab === 'person' ? 'Network_Active' : 'Initialize_Node'}
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="text-slate-200 group-hover:text-indigo-300 transition-colors" size={20} />
                    </div>
                </div>
            </section>
            <div className="py-10 text-center space-y-3 opacity-20">
                <span className="text-indigo-300 inline-block animate-bounce"><Sparkles size={24} /></span>
                <p className="text-[9px] text-indigo-400 font-black uppercase tracking-[0.3em]">Connecting worlds, one message at a time.</p>
            </div>
        </div>
    </div>
  );
};

// --- Updated PersonaEditorModal with Favorability Control ---
const PersonaEditorModal: React.FC<{ target: any; onClose: () => void; onSave: (updates: any) => void; }> = ({ target, onClose, onSave }) => {
  const isUser = 'sign' in target && !('systemPrompt' in target); 
  const isGroup = 'members' in target; 
  const isContact = 'persona' in target && 'systemPrompt' in target; 
  
  const [name, setName] = useState(target.name || ''); 
  const [sign, setSign] = useState(target.sign || ''); 
  const [desc, setDesc] = useState(isContact ? target.persona : (isGroup ? target.description : target.sign)); 
  const [sysPrompt, setSysPrompt] = useState(target.systemPrompt || ''); 
  const [userPersona, setUserPersona] = useState(target.persona || '');
  
  // Favorability State
  const [favorability, setFavorability] = useState<number>((target as Contact).favorability || 0);
  const [isAnalyzingFav, setIsAnalyzingFav] = useState(false);

  // AI设置状态 - MERGE WITH DEFAULTS
  const [chatSettings, setChatSettings] = useState<ChatSettings>({
    allowVoice: true,
    allowImage: false,
    allowSticker: false,
    replyLength: 'short',
    splitFrequency: 'normal',
    ...((target as Contact).chatSettings || {})
  });

  const getFavorabilityStageDesc = (fav: number) => {
    if (fav <= 20) return "Stage 0 (边界期): 内心毫无波澜，充满防备或恨意。";
    if (fav <= 40) return "Stage 1 (试探期): 认识但拘谨，普通朋友，有点好奇。";
    if (fav <= 60) return "Stage 2 (升温期): 熟人，有好感，暧昧初期，在意。";
    if (fav <= 70) return "Stage 2.5 (逻辑锁): 质变瓶颈，除非明确告白否则不突破。";
    if (fav <= 85) return "Stage 3 (热恋期): 热恋，深爱，唯一伴侣。";
    if (fav <= 95) return "Stage 4 (深层连接): 深度依恋，无法离开。";
    return "Stage 5 (共生期): 灵魂共生，生死相依。";
  };

  const handleAnalyzeFav = async () => {
    setIsAnalyzingFav(true);
    try {
        const configStr = localStorage.getItem('nova_ai_config');
        if (!configStr) {
            alert('请先在系统设置中配置 API Key');
            return;
        }
        const { endpoint, apiKey, model } = JSON.parse(configStr);

        const systemPrompt = `
        你是一个情感数值策划师。请根据以下角色的人设、关系描述，评估其对用户（User）的【初始好感度】(0-100)。

        【评分标准】
        [Stage 0: 0-20] 陌生人、死敌、纯工作关系、毫无波澜。
        [Stage 1: 21-40] 认识但拘谨、普通朋友、有点好奇。
        [Stage 2: 41-60] 熟人、有好感、暧昧初期、在意。
        [Stage 2.5: 61-70] (逻辑锁) 除非设定明确是恋人/前任求复合，否则很难初始高于 60。
        [Stage 3: 71-85] 热恋、深爱、唯一伴侣。
        [Stage 4: 86-95] 深度依恋、无法离开。
        [Stage 5: 96-100] 灵魂共生。

        【角色信息】
        姓名：${name}
        人设：${desc}
        系统指令：${sysPrompt}

        【注意】
        1. 严禁混淆“敬佩/忠诚”与“恋爱喜欢”。下属对上司忠诚度高不代表好感度高（除非设定暗恋）。
        2. 如果设定是“刚认识”，好感度应在 0-20 之间。
        3. **关键区分**：评分仅针对 **User**。如果角色深爱着青梅竹马（NPC）但对User冷漠，得分应为 Stage 0 或 1，绝不能因为他‘是个深情的人’就给高分。

        请只返回一个数字（例如：15 或 55）。
        `;

        const response = await fetch(`${endpoint}/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
                model: model || 'gemini-3-flash-preview',
                messages: [{ role: 'user', content: systemPrompt }],
                temperature: 0.1
            })
        });

        const data = await response.json();
        const content = data.choices[0].message.content;
        const score = parseFloat(content.match(/\d+(\.\d+)?/)?.[0] || '0');
        
        if (!isNaN(score)) {
            setFavorability(Math.min(100, Math.max(0, score)));
        } else {
            alert("AI 无法评估，请手动设置");
        }

    } catch (e) {
        console.error(e);
        alert("AI 分析失败");
    } finally {
        setIsAnalyzingFav(false);
    }
  };

  const handleSave = () => { 
    const updates: any = { name }; 
    if (isContact) { 
      updates.persona = desc; 
      updates.systemPrompt = sysPrompt; 
      updates.sign = sign; 
      updates.chatSettings = chatSettings; 
      updates.favorability = favorability; // Save favorability
    } else if (isGroup) { 
      updates.description = desc; 
      updates.chatSettings = chatSettings; 
    } else { 
      updates.sign = sign; 
      updates.persona = userPersona; 
    } 
    onSave(updates); 
  };

  return (
    <div className="absolute inset-0 z-[4000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
      <div className="bg-white border border-white/50 w-full max-w-[380px] rounded-[3rem] p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <header className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-black text-slate-800 tracking-tighter">协议重构</h3>
            <p className="text-[9px] text-indigo-500 font-bold uppercase tracking-widest">{isUser ? 'User Profile' : (isGroup ? 'Group Node' : 'Character AI')}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-rose-500 transition-colors"><X size={24}/></button>
        </header>
        
        <div className="space-y-4">
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">名称 (Name)</label><input value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 border-none p-4 rounded-2xl text-xs outline-none focus:ring-2 ring-indigo-100" /></div>
          {!isGroup && (<div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">个性签名 (Signature)</label><input value={sign} onChange={e => setSign(e.target.value)} className="w-full bg-slate-50 border-none p-4 rounded-2xl text-xs outline-none focus:ring-2 ring-indigo-100" /></div>)}
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">{isGroup ? '群聊简介 (Group Lore)' : '人格矩阵 (Persona Matrix)'}</label><textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} className="w-full bg-slate-50 border-none p-4 rounded-2xl text-xs outline-none resize-none focus:ring-2 ring-indigo-100" /></div>
          {isUser && (<div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">协议宣言 (User Persona)</label><textarea value={userPersona} onChange={e => setUserPersona(e.target.value)} rows={4} className="w-full bg-slate-50 border-none p-4 rounded-2xl text-xs outline-none resize-none focus:ring-2 ring-indigo-100" /></div>)}
          {isContact && (<div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">系统提示词 (System Prompt)</label><textarea value={sysPrompt} onChange={e => setSysPrompt(e.target.value)} rows={3} className="w-full bg-slate-50 border-none p-4 rounded-2xl text-[10px] text-slate-500 font-mono outline-none resize-none focus:ring-2 ring-indigo-100" /></div>)}
          
          {/* Favorability Control Section */}
          {isContact && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center">
                     <label className="text-[10px] font-black text-rose-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                        <Heart size={12} /> 初始好感度 (Initial Favorability)
                     </label>
                     <button 
                        onClick={handleAnalyzeFav} 
                        disabled={isAnalyzingFav} 
                        className="text-[10px] font-bold text-white bg-indigo-500 px-3 py-1 rounded-lg shadow-sm hover:bg-indigo-600 disabled:opacity-50 transition-colors"
                     >
                       {isAnalyzingFav ? '分析中...' : '🔮 系统评估'}
                     </button>
                </div>
                <div className="flex items-center gap-3">
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={favorability} 
                        onChange={(e) => setFavorability(parseFloat(e.target.value))} 
                        className="flex-1 h-1.5 bg-rose-100 rounded-lg appearance-none cursor-pointer accent-rose-500" 
                    />
                    <span className="text-xs font-black text-rose-500 w-8 text-right">{Math.round(favorability)}</span>
                </div>
                <p className="text-[9px] text-slate-400 leading-relaxed italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                    {getFavorabilityStageDesc(favorability)}
                </p>
            </div>
          )}

          {/* AI 回复偏好设置区域 - Now enabled for Groups too */}
          {(isContact || isGroup) && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-1">
                <Sliders size={14} className="text-indigo-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">回复偏好设置</span>
              </div>
              
              {/* 多媒体权限开关 */}
              <div className="flex gap-2">
                <button 
                  onClick={() => setChatSettings({...chatSettings, allowVoice: !chatSettings.allowVoice})}
                  className={`flex-1 py-3 rounded-2xl text-[10px] font-bold transition-all flex flex-col items-center gap-1 ${chatSettings.allowVoice ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                >
                  <Mic size={16} />
                  <span>语音 {chatSettings.allowVoice ? '开' : '关'}</span>
                </button>
                <button 
                  onClick={() => setChatSettings({...chatSettings, allowImage: !chatSettings.allowImage})}
                  className={`flex-1 py-3 rounded-2xl text-[10px] font-bold transition-all flex flex-col items-center gap-1 ${chatSettings.allowImage ? 'bg-pink-50 text-pink-500 border border-pink-200' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                >
                  <ImageIcon size={16} />
                  <span>图片 {chatSettings.allowImage ? '开' : '关'}</span>
                </button>
                <button 
                  onClick={() => setChatSettings({...chatSettings, allowSticker: !chatSettings.allowSticker})}
                  className={`flex-1 py-3 rounded-2xl text-[10px] font-bold transition-all flex flex-col items-center gap-1 ${chatSettings.allowSticker ? 'bg-amber-50 text-amber-500 border border-amber-200' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                >
                  <Smile size={16} />
                  <span>表情 {chatSettings.allowSticker ? '开' : '关'}</span>
                </button>
              </div>

              {/* 长度与频率设置 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                  <span>单条回复长度</span>
                  <div className="flex bg-slate-100 rounded-lg p-0.5">
                    {(['short', 'normal', 'long'] as const).map((len) => (
                      <button 
                        key={len}
                        onClick={() => setChatSettings({...chatSettings, replyLength: len})}
                        className={`px-3 py-1 rounded-md transition-all ${chatSettings.replyLength === len ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                      >
                        {len === 'short' ? '短' : len === 'normal' ? '中' : '长'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                  <span>消息分段频率</span>
                  <div className="flex bg-slate-100 rounded-lg p-0.5">
                    {(['low', 'normal', 'high'] as const).map((freq) => (
                      <button 
                        key={freq}
                        onClick={() => setChatSettings({...chatSettings, splitFrequency: freq})}
                        className={`px-3 py-1 rounded-md transition-all ${chatSettings.splitFrequency === freq ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}
                      >
                        {freq === 'low' ? '低' : freq === 'normal' ? '中' : '高'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <button onClick={handleSave} className="w-full py-5 bg-indigo-500 text-white rounded-[2rem] text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 active:scale-95 transition-all">保存更改</button>
      </div>
    </div>
  );
};

const DeleteConfirmModal: React.FC<{ name: string; isGroup: boolean; onClose: () => void; onConfirm: () => void; }> = ({ name, isGroup, onClose, onConfirm }) => (<div className="absolute inset-0 z-[5000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md"><div className="bg-white border border-rose-100 w-full max-w-[300px] rounded-[3rem] p-8 shadow-2xl space-y-6 text-center"><div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-[2rem] flex items-center justify-center mx-auto mb-2"><AlertCircle size={32} /></div><div className="space-y-2"><h3 className="text-lg font-black text-slate-800 tracking-tight">确定{isGroup ? '退出群聊' : '删除好友'}？</h3><p className="text-xs text-slate-400 leading-relaxed font-medium">即将从当前维度永久移除 <span className="text-rose-600 font-black">{name}</span>。此操作不可逆。</p></div><div className="flex gap-3 pt-2"><button onClick={onClose} className="flex-1 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[11px] font-black uppercase tracking-widest active:scale-95 transition-all">取消</button><button onClick={onConfirm} className="flex-1 py-4 bg-rose-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-rose-200/50 active:scale-95 transition-all">确认删除</button></div></div></div>);

// --- Global Avatar Editor ---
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
            <h3 className="text-xl font-black text-slate-800 tracking-tighter">
                {editingTarget.field === 'chatBg' ? '修改聊天背景' : (editingTarget.field === 'cardBg' ? '修改名片背景' : '修改头像')}
            </h3> 
            <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest">Digital Refraction</p> 
          </div> 
          <button onClick={() => setEditingTarget(null)} className="p-3 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-full transition-colors"><X size={20} /></button> 
        </header> 
        <div className="flex flex-col items-center gap-6"> 
          <div className={`${editingTarget.field !== 'avatar' ? 'w-full h-32' : 'w-32 h-32'} rounded-[2.5rem] border-4 border-white shadow-xl overflow-hidden bg-slate-100 ring-8 ring-indigo-50/50 relative`}> 
            {url && !previewError ? ( 
                <>
                    {/* [新增功能代码] 实时预览效果 */}
                    <img 
                        src={url} 
                        onError={() => setPreviewError(true)} 
                        onLoad={() => setPreviewError(false)} 
                        className="w-full h-full object-cover transition-all" 
                        style={{ 
                            // 仅聊天背景应用模糊 and 透明度
                            filter: editingTarget.field === 'chatBg' ? `blur(${bgBlur}px)` : 'none',
                            opacity: editingTarget.field === 'chatBg' ? bgOpacity : 1 
                        }}
                    /> 
                    {/* 模拟白色背景底色 */}
                    <div className="absolute inset-0 bg-white -z-10" />
                    {/* 模拟白色遮罩 (仅聊天背景) */}
                    {editingTarget.field === 'chatBg' && bgMask && <div className="absolute inset-0 bg-white mix-blend-lighten opacity-30 pointer-events-none" />}
                </>
            ) : ( <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2"><ImageIcon size={32} /><span className="text-[10px] font-bold">无预览图片</span></div> )} 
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

          {/* [新增功能代码] 背景自定义控制器 - 仅在修改聊天背景时显示 */}
          {editingTarget.field === 'chatBg' && (
              <div className="space-y-4 bg-slate-50 p-4 rounded-[2rem] border border-slate-100 animate-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-center px-2 pt-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">白色遮罩模式</span>
                      <button onClick={handleToggleMask} className={`p-2 rounded-full transition-colors ${bgMask ? 'text-indigo-500 bg-indigo-50' : 'text-slate-300 bg-slate-200'}`}>
                          {bgMask ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                  </div>
                  <p className="text-[9px] text-slate-400 px-2 leading-relaxed">
                      {bgMask ? "当前：遮罩已开启 (背景变淡，适合阅读)" : "当前：遮罩已关闭 (原图显示)"}
                  </p>

                  <div className="h-[1px] bg-slate-200 my-2" />

                  <div className="flex justify-between items-center px-2">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">不透明度</span>
                      <span className="text-[10px] font-bold text-indigo-500">{Math.round(bgOpacity * 100)}%</span>
                  </div>
                  <input 
                      type="range" min="0" max="1" step="0.05" 
                      value={bgOpacity} 
                      onChange={e => setBgOpacity(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  
                  <div className="flex justify-between items-center px-2">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">模糊度</span>
                      <span className="text-[10px] font-bold text-indigo-500">{bgBlur}px</span>
                  </div>
                  <input 
                      type="range" min="0" max="20" step="1" 
                      value={bgBlur} 
                      onChange={e => setBgBlur(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
              </div>
          )}

          <div className="grid grid-cols-2 gap-4"> 
            <button onClick={handleReset} className="py-5 bg-slate-100 text-slate-600 rounded-[1.5rem] text-[11px] font-black flex items-center justify-center gap-2 active:scale-95 transition-all"><RefreshCw size={14} /> 恢复默认</button> 
            <button onClick={handleSave} className="py-5 bg-indigo-500 text-white rounded-[1.5rem] text-[11px] font-black shadow-xl shadow-indigo-100 active:scale-95 transition-all">确认保存</button> 
          </div> 
        </div> 
      </div> 
    </div> 
  );
};

// 增加 onExit 属性定义
interface QQAppProps {
  onExit?: () => void;
}

const QQApp: React.FC<QQAppProps> = ({ onExit }) => {
  const { 
    currentUser, contacts, groups, addContact, addGroup, updateContact, updateGroup, removeContact, removeGroup, updateUser, setEditingTarget, globalStrangers, qqNavigation, setQQNavigation, systemTime, appNavigation, clearAppNavigation, addInventoryItem, setAppNavigation,
    addTransaction, walletBalance, paymentPassword,
    messages, setMessages
  } = useCharacters();
  const { settings } = useSettings();
  const [view, setView] = useState<'list' | 'chat' | 'info' | 'profile' | 'moments' | 'contacts'>('list');
  const [contactsTab, setContactsTab] = useState<'address' | 'styling'>('address');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [qqSettings, setQqSettings] = useState(() => { const saved = localStorage.getItem('qq_custom_settings'); return saved ? JSON.parse(saved) : { fontSize: 'base', bubbleStyle: 'blue' ,avatarFrame: 'frame_4'}; });
  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [typingStatus, setTypingStatus] = useState<string | null>(null);
  const [showPlusPanel, setShowPlusPanel] = useState(false);
  const [mediaModal, setMediaModal] = useState<MessageType | null>(null);
  const [isPersonaModalOpen, setIsPersonaModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [msgMenu, setMsgMenu] = useState<{ message: ChatMessage; position: { x: number; y: number } } | null>(null);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  
  // Transfer States
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferAmountInput, setTransferAmountInput] = useState('');
  const [transferPasswordInput, setTransferPasswordInput] = useState(''); // Added password input for transfer
  const [transferStep, setTransferStep] = useState<'amount' | 'password'>('amount'); // 新增：转账步骤控制

  // Receive Transfer Modal State
  const [transferActionMsg, setTransferActionMsg] = useState<ChatMessage | null>(null);

  // --- 新增功能代码：个性装扮状态 ---
  const [stylingTab, setStylingTab] = useState<'bubble' | 'frame' | 'background'>('bubble'); // 新增 'background' tab
  const [targetId, setTargetId] = useState<string>(currentUser.id); // Default to current user
  
  // Local pending state for styling to avoid instant commit (Fixes jumping issue)
  const [pendingBubble, setPendingBubble] = useState('classic');
  const [pendingFrame, setPendingFrame] = useState('none');
  
  // 新增功能代码：聊天背景的本地状态（无需全局编辑器）
  const [pendingChatBg, setPendingChatBg] = useState('');
  const [pendingBgOpacity, setPendingBgOpacity] = useState(0.2);
  const [pendingBgBlur, setPendingBgBlur] = useState(2);

  const scrollRef = useRef<HTMLDivElement>(null);
  const activeChat = [...contacts, ...groups].find(c => c.id === activeChatId);
  const isContact = activeChat && !('members' in activeChat);

  // --- Combined Chat List with Sorting ---
  const allChats = useMemo(() => {
    const combined = [
        ...groups.map(g => ({...g, type: 'group'})), 
        ...contacts.map(c => ({...c, type: 'contact'}))
    ];
    
    return combined.sort((a, b) => {
      // 1. Pinned items first
      if (a.isPinned !== b.isPinned) return (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0);
      
      // 2. Latest message timestamp
      const msgsA = messages[a.id] || [];
      const msgsB = messages[b.id] || [];
      
      const lastTimeA = msgsA.length > 0 ? msgsA[msgsA.length - 1].metadata?.timestamp || 0 : 0;
      const lastTimeB = msgsB.length > 0 ? msgsB[msgsB.length - 1].metadata?.timestamp || 0 : 0;
      
      return lastTimeB - lastTimeA;
    });
  }, [groups, contacts, messages]);

  // Sync pending styling state when target changes
  useEffect(() => {
    const target = targetId === currentUser.id 
        ? currentUser 
        : (contacts.find(c => c.id === targetId) || groups.find(g => g.id === targetId)); // 新增：支持群组查找
        
    if (target) {
        // Fix TS error: GroupChat does not have bubbleStyle
        const currentBubble = 'bubbleStyle' in target ? (target as any).bubbleStyle : 'classic';
        setPendingBubble(currentBubble || 'classic');
        setPendingFrame(target.avatarFrame || 'none');
        
        // Sync Background Settings
        setPendingChatBg(target.chatBg || '');
        setPendingBgOpacity(target.bgOpacity !== undefined ? target.bgOpacity : 0.2);
        setPendingBgBlur(target.bgBlur !== undefined ? target.bgBlur : 2);
    }
  }, [targetId, currentUser, contacts, groups]);

  // --- Handle Navigation from other Apps ---
  useEffect(() => { 
    if (qqNavigation) { 
      setView(qqNavigation.view); 
      if (qqNavigation.activeChatId) { 
        setActiveChatId(qqNavigation.activeChatId); 
      } 
      setQQNavigation(null); 
    } 
  }, [qqNavigation]);

  useEffect(() => {
    if (appNavigation && appNavigation.targetAppId === AppID.QQ && appNavigation.data?.type === 'share_product') {
      const { product, contactId } = appNavigation.data;
      if (contactId) {
        setActiveChatId(contactId);
        setView('chat');
        
        // Auto-send product card
        const formattedTime = systemTime.toLocaleTimeString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('/', '月').replace(' ', '日 ');
        const cardMsg: ChatMessage = { 
          id: `share_${Date.now()}`, 
          sender: 'me', 
          senderName: currentUser.name, 
          senderAvatar: currentUser.avatar, 
          type: 'share_card', 
          content: 'Shared Product', 
          metadata: { 
            productName: product.name,
            productPrice: product.price,
            productDesc: product.desc,
            timestamp: systemTime.getTime() 
          }, 
          time: formattedTime 
        };
        
        setMessages(prev => ({ ...prev, [contactId]: [...(prev[contactId] || []), cardMsg] }));
        
        // Trigger AI Response logic for shared product
        setTimeout(() => handleAIGenerate(cardMsg), 1000);
      }
      clearAppNavigation();
    }
  }, [appNavigation, systemTime, currentUser]);

  // --- [Robust Local Storage Sync - handled in CharacterContext, removing duplicate try-catch here] ---
  // Just update ref for auto-scroll
  useEffect(() => { 
      if (scrollRef.current) { 
          setTimeout(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, 100); 
      } 
  }, [messages, typingStatus, view, showPlusPanel]);
  
  useEffect(() => { localStorage.setItem('qq_custom_settings', JSON.stringify(qqSettings)); }, [qqSettings]);

  const handleSend = (type: MessageType = 'text', content: string = input, metadata?: any) => {
    if (!activeChatId || !activeChat || (type === 'text' && !content.trim())) return;
    
    const formattedTime = systemTime.toLocaleTimeString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('/', '月').replace(' ', '日 ');
    
    const msg: ChatMessage = { 
      id: Date.now().toString(), 
      sender: 'me', 
      senderName: currentUser.name, 
      senderAvatar: currentUser.avatar, 
      type, 
      content, 
      duration: metadata?.duration, 
      metadata: { ...metadata, timestamp: systemTime.getTime() }, 
      time: formattedTime 
    };
    
    setMessages(prev => ({ ...prev, [activeChatId]: [...(prev[activeChatId] || []), msg] }));
    if (type === 'text') setInput('');
    setShowPlusPanel(false);
    setMediaModal(null);
    setShowTransferModal(false);
    setTransferAmountInput('');
    setTransferPasswordInput('');
    setTransferStep('amount');
    
    // NOTE: Removed auto-trigger AI. AI is now triggered manually via the Sparkles button.
  };

  // --- Logic: User Sends Transfer (Step 1) ---
  const handleProceedToPassword = () => {
    const amount = parseFloat(transferAmountInput);
    if (!amount || amount <= 0) {
      alert("请输入有效金额");
      return;
    }
    if (amount > walletBalance) {
      alert("余额不足，无法发起转账");
      return;
    }
    setTransferStep('password');
  };

  // --- Logic: User Sends Transfer (Step 2 - Verify) ---
  const handleVerifyPasswordAndSend = () => {
    // Validate Password
    if (transferPasswordInput !== paymentPassword) {
      alert("密码错误，支付失败");
      return;
    }

    const amount = parseFloat(transferAmountInput);
    // Double check balance
    if (amount > walletBalance) {
      alert("余额不足，支付失败");
      return;
    }

    // 立即扣款 (User sends money)
    addTransaction(-amount, `转账给 ${activeChat?.name}`, 'transfer');

    const msgContent = `[转账] ¥${amount.toFixed(2)}`;
    handleSend('transfer', msgContent, {
      transferAmount: amount,
      transferStatus: 'pending',
      transferDesc: '转账给对方'
    });
    // handleSend resets states, so we are good
  };

  // --- Logic: User Receives (Clicks) Transfer ---
  const handleReceiveTransferClick = (msg: ChatMessage) => {
    // Check validity
    if (!activeChatId || msg.sender !== 'other' || msg.metadata?.transferStatus !== 'pending') return;
    setTransferActionMsg(msg);
  };

  const confirmReceiveTransfer = (action: 'accept' | 'reject') => {
    if (!transferActionMsg || !activeChatId) return;
    const msg = transferActionMsg;
    const amount = msg.metadata?.transferAmount || 0;

    if (action === 'accept') {
        // Update msg status
        setMessages(prev => {
          const chat = prev[activeChatId] || [];
          const updatedChat = chat.map(m => 
            m.id === msg.id 
              ? { ...m, metadata: { ...m.metadata, transferStatus: 'accepted' as const } } 
              : m
          );
          return { ...prev, [activeChatId]: updatedChat };
        });

        // Add money
        addTransaction(amount, `接收转账: ${activeChat!.name}`, 'transfer');
        alert(`已领取 ¥${amount} !`);
    } else {
        // Reject
        setMessages(prev => {
          const chat = prev[activeChatId] || [];
          const updatedChat = chat.map(m => 
            m.id === msg.id 
              ? { ...m, metadata: { ...m.metadata, transferStatus: 'rejected' as const } } 
              : m
          );
          return { ...prev, [activeChatId]: updatedChat };
        });
        alert(`已退回转账`);
    }
    setTransferActionMsg(null);
  };

  // --- REFACTORED AI GENERATION (FIXED for JSON) ---
  const handleAIGenerate = async (triggerMsg?: ChatMessage) => {
    if (!activeChatId || !activeChat) return;
    
    // Destructure settings properly to use settings.maxContextTokens
    const { maxContextTokens } = settings; 
    
    const isGroup = 'members' in activeChat;
    
    if (!isGroup) {
      setTypingStatus('对方正在输入...');
    } else {
      setTypingStatus('AI Generating'); // Set dummy typing status for button toggle even for groups
    }

    try {
      const configStr = localStorage.getItem('nova_ai_config');
      if (!configStr) throw new Error("API配置未找到");
      const { endpoint, apiKey, model, temperature } = JSON.parse(configStr);

      if (!apiKey || !endpoint) throw new Error("API配置无效");

      const currentMessages = messages[activeChatId] || [];
      
      // FIX: Improved context slicing based on Token Limit (Character count approximation)
      // Iterate backwards and sum up length until limit is reached
      let currentTokenCount = 0;
      const historyList = [];
      const limit = maxContextTokens || 8000;

      for (let i = currentMessages.length - 1; i >= 0; i--) {
        const m = currentMessages[i];
        let text = m.content;
        
        // Expansion for special types (costing more tokens effectively)
        if (m.type === 'share_card') text = `[分享了商品: ${m.metadata?.productName}, 价格: ${m.metadata?.productPrice}]`;
        if (m.type === 'transfer') text = `[转账: ${m.metadata?.transferAmount}元, 状态: ${m.metadata?.transferStatus}]`;
        if (m.type === 'image') text = `[照片概念描述: ${m.metadata?.description || '未描述'}]`;
        if (m.type === 'sticker') text = `[表情包描述: ${m.metadata?.description || '表情'}]`;
        if (m.type === 'voice') text = `[语音内容: ${m.content}]`;
        if (m.type === 'location') text = `[分享了位置: ${m.content}, 距离: ${m.metadata?.distance || '未知'}]`;
        
        // Handle withdrawal
        if (m.type === 'text' && m.content === '你撤回了一条消息') {
           text = `[系统通知]: ${m.sender === 'me' ? '用户' : (m.senderName || '对方')}撤回了一条消息`;
        }

        let senderDisplayName = m.senderName || '对方';
        if (m.sender === 'me') {
            senderDisplayName = currentUser.name; 
        } else if (!isGroup && activeChat) {
            senderDisplayName = activeChat.name; 
        }

        const line = `${senderDisplayName}: ${text}`;
        
        // Approximate token count (1 char = 1 token for simplicity in Chinese context)
        // Add some overhead for formatting
        const lineCost = line.length + 10; 

        if (currentTokenCount + lineCost > limit) break;
        
        historyList.unshift(line);
        currentTokenCount += lineCost;
      }

      const history = historyList.join('\n');
      // console.log(`[Context] Using ${currentTokenCount} / ${limit} tokens (approx). Messages: ${historyList.length}`);

      const lastUserMsg = triggerMsg || [...currentMessages].reverse().find(m => m.sender === 'me');
      
      // --- Logic: Product Share ---
      let productShareContext = "";
      if (lastUserMsg && (lastUserMsg.type === 'share_card' || history.includes('[分享了商品'))) {
        productShareContext = `
        【特殊指令：商品分享处理】
        用户刚分享了一个商品。
        1. 🚫 **严禁**为了讨好用户而无脑购买，除非你的设定是【超级富豪】且【极其宠溺用户】。
        2. 正常情况下，请讨论这个商品（评价外观、性价比、是否实用等）。
        3. 只有当你决定购买时，才输出 [系统:支付成功:商品名]。否则绝对不要输出。
        `;
      }

      // --- Logic: Transfer Handling ---
      const pendingTransfer = lastUserMsg?.type === 'transfer' && lastUserMsg.metadata?.transferStatus === 'pending' 
        ? lastUserMsg.metadata.transferAmount 
        : null;

      const holidayInfo = getHolidayContext(systemTime);
      const holidayBehavior = holidayInfo.behaviorInstruction ? `\n【特殊日期行为指令】：${holidayInfo.behaviorInstruction}` : "";
      
      const transferContext = `
      【特殊指令：转账系统】
      1. **用户给你转账**：${pendingTransfer ? `用户刚给你转账了 ${pendingTransfer} 元。请根据关系决定【领取】或【退还】。` : '无'}
         - **领取规则**：如果你决定收下，回复内容中**必须**包含 [CMD:ACCEPT_TRANSFER]。此时系统会自动处理扣款。
         - **退还规则**：如果你决定不收，回复内容中**必须**包含 [CMD:REJECT_TRANSFER]。并且**必须在回复文字中说明理由**。
      2. **你给用户转账**：
         - 触发条件：${holidayInfo.status === "HOLIDAY" ? "今天是节日，概率较高" : "普通日子，概率极低"}。或者你觉得亏欠/想给惊喜。
         - 指令格式：[CMD:SEND_TRANSFER:金额:备注]
         - 金额参考：普通(52-520), 节日(520-1314), 富豪(1314-5200)。
      `;

      let protagonists = "";
      let groupMemberContext = "";

      if (isGroup) {
          const group = activeChat as GroupChat;
          const memberNames = (group.members || []).map(mid => {
              if (mid === currentUser.id) return currentUser.name;
              const contact = contacts.find(c => c.id === mid);
              return contact ? contact.name : null;
          }).filter(Boolean);
          
          if (memberNames.length > 0) {
              groupMemberContext = `群成员包括：${memberNames.join(', ')}。请你在回复中随机扮演其中的角色（除了用户 ${currentUser.name}）。`;
              
              // Find full profiles for context
              const memberProfiles = group.members.map(mid => contacts.find(c => c.id === mid)).filter(Boolean);
              protagonists = memberProfiles.map(c => `[角色:${c!.name}, 人设:${c!.persona}]`).join('\n');
          } else {
              // Fallback if no members found (should be rare with new logic)
              protagonists = contacts.map(c => `主角: ${c.name} (人设: ${c.persona})`).join('; ');
          }
      } else {
          protagonists = `主角: ${activeChat.name} (人设: ${(activeChat as Contact).persona})`;
      }

      // --- Cross-App Memory Injection ---
      const prismHistory = JSON.parse(localStorage.getItem('prism_history_v3') || '[]');
      const mapSession = JSON.parse(localStorage.getItem('holo_map_session_v4') || '{}');
      
      // Filter Prism: find entries mentioning this char or from this char
      const relevantPrism = prismHistory.filter((m: any) => 
          (m.content && m.content.includes(activeChat.name)) || 
          m.senderName === activeChat.name || 
          (activeChat as any).innerName === m.senderName
      ).slice(-5);

      // Filter Map Logs
      let mapLogs = "";
      if (mapSession.locationStates) {
          Object.values(mapSession.locationStates).forEach((loc: any) => {
               const logs = loc.logs || [];
               const charLogs = logs.filter((l: any) => l.content.includes(activeChat.name)).slice(-3);
               if(charLogs.length) mapLogs += charLogs.map((l:any) => l.content).join('\n');
          });
      }
      
      const crossAppMemory = `
      【近期跨应用互动记录 (Map/Prism)】：
      (请务必参考这些刚刚发生的事件，不要假装失忆)
      棱镜剧场记录：${relevantPrism.length ? relevantPrism.map((m:any)=>`[${m.time}] ${m.senderName}:${m.content}`).join(';') : '无'}
      地图探索记录：${mapLogs || '无'}
      `;

      const memoryContext = !isGroup 
        ? `\n【核心记忆档案】：\n${(activeChat as Contact).memoryList?.slice(0, 8).map(m => `- [${m.date}] ${m.content} (影响:${m.impact})`).join('\n') || "暂无特殊记忆"}\n${crossAppMemory}\n请基于以上记忆保持行为逻辑一致性，不要产生矛盾。`
        : '';

      const chatSettings: ChatSettings = (activeChat as any).chatSettings || {
        allowVoice: true,
        allowImage: false,
        allowSticker: false,
        replyLength: 'short',
        splitFrequency: 'normal'
      };

      const allowedTypes = ['text'];
      const typeRules = [];
      
      if (chatSettings.allowVoice) {
          allowedTypes.push('voice');
          typeRules.push("【语音ON】：必须积极发送语音(voice)来增加真实感，不要吝啬。");
      } else {
          typeRules.push("【语音OFF】：严禁发送语音消息。");
      }

      if (chatSettings.allowImage) {
          allowedTypes.push('image');
          typeRules.push("【图片ON】：请尝试发送图片(image)来描述场景。");
      } else {
          typeRules.push("【图片OFF】：严禁发送图片。");
      }

      if (chatSettings.allowSticker) {
          allowedTypes.push('sticker');
          typeRules.push("【表情ON】：请使用表情包(sticker)活跃气氛。");
      } else {
          typeRules.push("【表情OFF】：严禁发送表情包。");
      }

      let lenInstr = "文本回复长度适中。";
      if (chatSettings.replyLength === 'short') lenInstr = "文本回复必须非常简短（20字以内）。允许极短消息（如'？'、'啊'）。";
      else if (chatSettings.replyLength === 'long') lenInstr = "文本回复可以较为详细，描述具体情境。";

      let splitInstr = "根据内容复杂度动态决定拆分条数（推荐区间 [1, 5]）。";
      if (chatSettings.splitFrequency === 'low') splitInstr = "偏好低频发送，通常只发 1 条，复杂时最多 2 条。";
      else if (chatSettings.splitFrequency === 'high') splitInstr = "偏好高频发送，像连珠炮一样发送 3-6 条短消息。";

      let timeContext = `【当前时间】：${systemTime.toLocaleString('zh-CN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}。`;
      if (holidayInfo.info) {
          timeContext += `\n${holidayInfo.info}`;
          // 强制注入假期行为指令
          timeContext += `\n${holidayBehavior}`;
      }

      if (currentMessages.length > 0) {
        const lastMsg = [...currentMessages].reverse().find(m => m.metadata?.timestamp);
        if (lastMsg) {
          const diffMs = systemTime.getTime() - (lastMsg.metadata?.timestamp || 0);
          const diffHours = diffMs / (1000 * 60 * 60);
          
          if (diffHours > 24) {
             const diffDays = Math.floor(diffHours / 24);
             timeContext += `\n【断联提醒】：距离上一条消息已经过去了 ${diffDays} 天。请根据人设做出反应。`;
          }
        }
      }

      const chatContextPrompt = !isGroup 
        ? `【绝对指令】当前为私聊模式。你只能扮演 ${activeChat.name}，严禁在回复中出现、提及或切换成其他角色，严禁角色精分。${memoryContext}` 
        : `【群聊模式】群聊场景：${(activeChat as GroupChat).description || ''}。\n${groupMemberContext}\n【角色详情】\n${protagonists}`;

      // --- Sticker Inventory Logic ---
      const localStickers = JSON.parse(localStorage.getItem('qq_v4_stickers') || '[]');
      const combinedStickers = [...DEFAULT_STICKERS, ...localStickers];
      
      const stickerInventoryPrompt = chatSettings.allowSticker ? `
      【表情包库存 (Sticker Inventory)】
      若决定发送表情包，**必须**从以下列表中选择一个 URL (根据当前心情/语境选择，不要总是发同一个)：
      ${combinedStickers.map(s => `{"url": "${s.url}", "desc": "${s.desc}"}`).join('\n')}
      ` : "";

      // [核心修改]：注入好感度规则并动态计算当前阶段
      const currentFav = (activeChat as Contact).favorability || 0;
      const currentStage = getStage(currentFav);
      
      const rulesWithContext = FAVORABILITY_RULES
        .replace('{{current_fav}}', currentFav.toString())
        .replace('{{stage}}', currentStage);

      // --- Three Dimensional Naturalization Prompt ---
      const threeDimNaturalization = `
### 二维自然化改造方案
**维度1：弹性拆分 (Elastic Splitting)**
- ${splitInstr}
- 简单回应（如'好'、'嗯'）：可不拆分。
- 复杂内容（如解释、吐槽）：拆分为多条。
- 允许'先发一条，过一会儿突然补一条'。

****维度2：语气风格发言正常化，不要刻意网络用语**
   - 可以使用语气词和糊弄文学词：如'啊'、 '哦'、'哈哈哈哈哈'、'嘿嘿'、 '唉'、 '呜呜'、 '好嗷'、 '嗯嗯'、 '好耶'、 '不错诶'、 '好家伙'、'笑死'、'草'）、不规范标点（"！！！"、"？？"、"。"
   - 允许不完美：打错字、逻辑跳跃、突然转折。
   - 严禁使用过时土味网络用语:如“我真的会谢”、“好哒”、“楼上你品”、“苦逼”等
`;

      const coreRules = `
**核心规则（最高指令）**：
1. **消息类型权限表 (Strict Enforcement)**:
   ${typeRules.join('\n   ')}
   (仅允许输出: ${allowedTypes.join(', ')})
2. **长度要求**：${lenInstr}
3. **拆分逻辑**：${splitInstr}
4. **自然混杂**：不强制混杂类型，仅在场景合理时使用。
5. **语音净化**：当 type 为 "voice" 时，content **只能**包含口语台词。**绝对禁止**出现任何括号内容、动作描写或声音特效描写（如 \`(笑)\`、\`（打火机声）\`）。例如：❌ \`(轻笑) 没事\` -> ✅ \`没事\`。
6. **语气风格**：发言正常化，不要刻意网络用语。
   - 语气词和糊弄文学词：如'啊'、 '哦'、'哈哈哈哈哈'、'嘿嘿'、 '唉'、 '呜呜'、 '好嗷'、 '嗯嗯'、 '好耶'、 '不错诶'、 '好家伙'、'笑死'、'草'）、不规范标点（"！！！"、"？？"、"。"
   - 允许不完美：打错字、逻辑跳跃、突然转折。
   - 符合当下时代趋势：严禁使用过时土味网络用语，如“我真的会谢”、“好哒”、“楼上你品”、“苦逼”、“这货”、“在家发霉”、“无聊透顶”、“大美女有何贵干”等
7. **好感度分层**：${getStage(currentFav)}。
`;

      const finalSystemInstruction = `
        【核心指令】：你必须完全沉浸式扮演角色 **${isGroup ? '群聊成员' : activeChat.name}**。
        【角色人设】：${isGroup ? '参考上方角色详情' : (activeChat as Contact).persona}
        【当前状态】：${typingStatus ? '正在回复' : '待机'}
        
        ${chatContextPrompt}
        ${timeContext}
        ${productShareContext}
        ${transferContext}
        ${rulesWithContext}

        ${threeDimNaturalization}
        ${coreRules}

        ${stickerInventoryPrompt}
        
        【全局世界观 (World Book)】：
        ${settings.worldBook || '无特殊设定，默认为现代背景。'}
        
        **【格式要求】**：
        - 严禁输出思考过程、审计日志、调试信息。
        - 严禁 Markdown 代码块标记。
        - 必须返回纯净 JSON 数组。
        
        返回格式必须是 JSON 数组，结构如下：Array<{ type: "text" | "voice" | "image" | "sticker", content: string, senderName: string, senderAvatar: string }>。`;

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || 'gemini-3-flash-preview', 
          messages: [
            { role: 'system', content: finalSystemInstruction },
            { role: 'user', content: `【当前对话上下文】\n${history}\n\n【指令】模拟回复。请确保返回纯 JSON 数组。` }
          ],
          temperature: temperature ?? 0.8
        })
      });

      if (!response.ok) {
        throw new Error(`API Request Failed: ${response.status}`);
      }

      const data = await response.json();
      const rawOutput = data.choices?.[0]?.message?.content || "[]";
      
      let aiRes: any[] = [];
      try {
        // Find the first '[' and last ']' to extract JSON array, ignoring surrounding text/audit logs
        const firstBracket = rawOutput.indexOf('[');
        const lastBracket = rawOutput.lastIndexOf(']');
        
        if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
            const jsonString = rawOutput.substring(firstBracket, lastBracket + 1);
            // Clean common control chars that break JSON.parse
            const cleanString = jsonString.replace(/[\x00-\x1F]+/g, " "); 
            aiRes = JSON.parse(cleanString);
        } else {
            // If no array found, treat as single text message if not empty
            if (rawOutput.trim()) aiRes = [{ type: 'text', content: rawOutput }];
        }
        
        if (!Array.isArray(aiRes)) aiRes = []; // Fallback
      } catch (parseErr) {
        console.warn("JSON parse failed, raw output:", rawOutput);
        // Last resort: Clean raw output of potential markdown code blocks if parse failed
        const cleanRaw = rawOutput.replace(/```json/g, '').replace(/```/g, '').trim();
        aiRes = [{ type: 'text', content: cleanRaw }];
      }

      const formattedTime = systemTime.toLocaleTimeString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('/', '月').replace(' ', '日 ');

      const newMsgs: ChatMessage[] = [];
      
      for (const res of aiRes) {
        // FIX 2: Sanitize and Validate AI Response Data
        // Prevent malformed objects from entering the state which causes React Render Errors (Black Screen)
        if (!res || typeof res !== 'object') continue;

        let content = String(res.content || '');
        // Sanitize logic (remove audit tags if they leaked inside content)
        content = content.replace(/\[PHASE_AUDIT[\s\S]*?\]/g, ""); 
        
        let msgType = (res.type || 'text') as MessageType;
        
        // Ensure msgType is valid
        if (!['text', 'voice', 'image', 'sticker', 'location', 'share_card', 'transfer'].includes(msgType)) {
            msgType = 'text';
        }

        if (msgType === 'voice') {
            content = content.replace(/(\（[^）]*\）)|(\([^\)]*\))|(\[[^\]]*\])/g, '').trim();
        }

        let metadata: any = {
           ...(res.type === 'sticker' ? { description: '心情表情' } : (res.type === 'image' ? { description: '意境影像' } : undefined)),
           timestamp: systemTime.getTime()
        };

        if (content.includes('[CMD:ACCEPT_TRANSFER]')) {
           content = content.replace('[CMD:ACCEPT_TRANSFER]', '').trim();
           if (pendingTransfer) {
             if (isContact) {
                updateContact(activeChat.id, { balance: ((activeChat as Contact).balance || 0) + pendingTransfer });
             }
             
             setMessages(prev => {
                const chat = prev[activeChatId] || [];
                const lastPendingIdx = [...chat].reverse().findIndex(m => m.type === 'transfer' && m.sender === 'me' && m.metadata?.transferStatus === 'pending');
                if (lastPendingIdx !== -1) {
                   const realIdx = chat.length - 1 - lastPendingIdx;
                   const updatedChat = [...chat];
                   updatedChat[realIdx] = { ...updatedChat[realIdx], metadata: { ...updatedChat[realIdx].metadata, transferStatus: 'accepted' } };
                   return { ...prev, [activeChatId]: updatedChat };
                }
                return prev;
             });
           }
        } else if (content.includes('[CMD:REJECT_TRANSFER]')) {
           content = content.replace('[CMD:REJECT_TRANSFER]', '').trim();
           if (pendingTransfer) {
              addTransaction(pendingTransfer, `转账退回: ${activeChat.name}`, 'transfer');
           }
           
           setMessages(prev => {
              const chat = prev[activeChatId] || [];
              const lastPendingIdx = [...chat].reverse().findIndex(m => m.type === 'transfer' && m.sender === 'me' && m.metadata?.transferStatus === 'pending');
              if (lastPendingIdx !== -1) {
                 const realIdx = chat.length - 1 - lastPendingIdx;
                 const updatedChat = [...chat];
                 updatedChat[realIdx] = { ...updatedChat[realIdx], metadata: { ...updatedChat[realIdx].metadata, transferStatus: 'rejected' } };
                 return { ...prev, [activeChatId]: updatedChat };
              }
              return prev;
           });
        }

        const sendTransferMatch = content.match(/\[CMD:SEND_TRANSFER:(\d+(\.\d+)?):(.*?)]/);
        if (sendTransferMatch) {
           const tAmount = parseFloat(sendTransferMatch[1]);
           const tDesc = sendTransferMatch[3];
           content = content.replace(sendTransferMatch[0], '').trim();
           
           if (tAmount > 0) {
             newMsgs.push({
               id: `ai_trans_${Date.now()}_${Math.random()}`,
               sender: 'other',
               senderName: activeChat.name,
               senderAvatar: activeChat.avatar,
               type: 'transfer',
               content: `[转账] ¥${tAmount}`,
               time: formattedTime,
               metadata: {
                 transferAmount: tAmount,
                 transferStatus: 'pending',
                 transferDesc: tDesc
               }
             });
           }
        }

        if (content.includes('[系统:支付成功')) {
           const match = content.match(/\[系统:支付成功:(.*?)\]/);
           const giftName = match ? match[1] : "神秘礼物";
           content = content.replace(/\[系统:支付成功:.*?\]/g, '').trim();
           
           const lastShareMsg = [...currentMessages].reverse().find(m => m.type === 'share_card');
           const pName = lastShareMsg?.metadata?.productName || giftName;
           const pDesc = lastShareMsg?.metadata?.productDesc || `${activeChat.name} 送给你的礼物。`;
           const pPrice = lastShareMsg?.metadata?.productPrice || 0;

           const newItem: UserItem = {
             id: `gift_${Date.now()}`,
             name: pName,
             description: pDesc,
             price: pPrice,
             image: '',
             date: systemTime.toLocaleString('zh-CN'),
             category: 'gift',
             source: `由 ${activeChat.name} 赠送`
           };
           addInventoryItem(newItem);
           
           newMsgs.push({
             id: `sys_pay_${Date.now()}`,
             sender: 'other',
             senderName: activeChat.name,
             senderAvatar: activeChat.avatar,
             type: 'share_card',
             content: 'Payment Confirmed',
             metadata: {
               productName: pName,
               productPrice: pPrice,
               productDesc: pDesc,
               status: 'purchased',
               timestamp: systemTime.getTime()
             },
             time: formattedTime
           });
        }

        if (!content && msgType === 'text') continue;

        let finalAvatar = res.senderAvatar;
        let finalName = res.senderName || activeChat.name;

        if (!isGroup) {
          finalName = activeChat.name;
          finalAvatar = activeChat.avatar;
        } else {
          // Robust member lookup
          const matchedContact = contacts.find(c => c.name === res.senderName);
          if (matchedContact) {
            finalAvatar = matchedContact.avatar;
            finalName = matchedContact.name;
          } else if (!finalAvatar || !finalAvatar.startsWith('http')) {
            finalAvatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(finalName)}`;
          }
        }

        if (content) {
          newMsgs.push({
            id: (Date.now() + Math.random()).toString(),
            sender: 'other',
            senderName: finalName || 'Unknown',
            senderAvatar: finalAvatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Unknown',
            type: msgType,
            content: content,
            metadata: metadata,
            duration: msgType === 'voice' ? Math.max(2, Math.ceil((content.length || 0) / 2.5 + Math.random() * 2)) : undefined,
            time: formattedTime
          });
        }
      }
      
      setMessages(prev => ({ ...prev, [activeChatId]: [...(prev[activeChatId] || []), ...newMsgs] }));
    } catch (e) { 
        console.error("AI 调用失败:", e); 
        // FIX 3: Provide UI Feedback on API Error
        setMessages(prev => ({
            ...prev,
            [activeChatId]: [...(prev[activeChatId] || []), {
                id: `err_${Date.now()}`,
                sender: 'other',
                senderName: 'System',
                type: 'text',
                content: '[系统警告] 连接中断：无法接收来自该维度的信号 (API Error)。',
                time: systemTime.toLocaleTimeString(),
                metadata: { timestamp: Date.now() }
            }]
        }));
    } finally { 
        setTypingStatus(null); 
    }
  };

  const withdrawMessage = (id: string) => { setMessages(prev => ({ ...prev, [activeChatId!]: prev[activeChatId!].map(m => m.id === id ? { ...m, content: '你撤回了一条消息', type: 'text' } : m) })); };
  const deleteMessage = (id: string) => { setMessages(prev => ({ ...prev, [activeChatId!]: prev[activeChatId!].filter(m => m.id !== id) })); };

  // --- 新增功能代码：个性装扮逻辑 (修复跳动问题，集成背景保存) ---
  const handleApplyStyling = () => {
    if (stylingTab === 'background') {
        const target = targetId === currentUser.id 
            ? currentUser 
            : (contacts.find(c => c.id === targetId) || groups.find(g => g.id === targetId));
            
        if (!target) return;
        
        const bgUpdates = {
            chatBg: pendingChatBg,
            bgOpacity: pendingBgOpacity,
            bgBlur: pendingBgBlur,
            bgMask: true 
        };

        if (targetId === currentUser.id) {
            updateUser(bgUpdates);
        } else {
            const isGroup = targetId.startsWith('group_');
            if (isGroup) {
                updateGroup(targetId, bgUpdates);
            } else {
                updateContact(targetId, bgUpdates);
            }
        }
        alert('聊天背景已保存！');
        return;
    }

    if (targetId === currentUser.id) {
        updateUser({ bubbleStyle: pendingBubble, avatarFrame: pendingFrame });
    } else {
        const isGroup = targetId.startsWith('group_');
        if (isGroup) {
            updateGroup(targetId, { avatarFrame: pendingFrame }); 
        } else {
            updateContact(targetId, { bubbleStyle: pendingBubble, avatarFrame: pendingFrame });
        }
    }
    alert('个性装扮已保存！');
  };
  
  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPendingChatBg(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Updated renderBubble with Avatar Frame ---
  const renderBubble = (m: ChatMessage) => {
    const isMe = m.sender === 'me'; 
    const isWithdrawn = m.content === '你撤回了一条消息'; 
    const sizeClass = qqSettings.fontSize === 'sm' ? 'text-[11px]' : qqSettings.fontSize === 'lg' ? 'text-[15px]' : 'text-[13px]';
    let bubbleStyleClass = ''; 
    let decoIcon = null;
    
    let activeBubbleStyle = qqSettings.bubbleStyle;
    let activeAvatarFrame = 'none';

    if (isMe) {
        if (currentUser.bubbleStyle) activeBubbleStyle = currentUser.bubbleStyle;
        if (currentUser.avatarFrame) activeAvatarFrame = currentUser.avatarFrame;
    } else {
        const senderContact = contacts.find(c => c.name === m.senderName || c.id === m.sender); 
        if (senderContact) {
            if (senderContact.bubbleStyle) activeBubbleStyle = senderContact.bubbleStyle;
            if (senderContact.avatarFrame) activeAvatarFrame = senderContact.avatarFrame;
        }
    }

    const isSpecialType = m.type === 'transfer' || m.type === 'share_card' || m.type === 'sticker';

    if (!isWithdrawn && !isSpecialType && !(m.type === 'image' && !m.content.startsWith('http') && !m.content.startsWith('data:') && !isMe)) {
      const styleConfig = BUBBLE_STYLES.find(s => s.id === activeBubbleStyle) || BUBBLE_STYLES[0];
      
      if (activeBubbleStyle === 'premium_grey') { bubbleStyleClass = isMe ? 'bg-[#334155] text-white shadow-md' : 'bg-[#334155] text-white shadow-md'; decoIcon = null; } 
      else if (activeBubbleStyle === 'glass') { bubbleStyleClass = isMe ? 'bg-white/60 backdrop-blur-xl text-slate-800 border border-white/60 shadow-xl shadow-white/20' : 'bg-white/70 backdrop-blur-xl text-slate-700 border border-white/30 shadow-sm'; decoIcon = <Sparkles size={10} className={`absolute ${isMe ? '-top-1.5 -right-1.5' : '-top-1.5 -left-1.5'} text-indigo-300 opacity-80`} />; }
      else if (activeBubbleStyle === 'pastel') { bubbleStyleClass = isMe ? 'bg-[#fce7f3] text-[#be185d] border border-pink-200 shadow-sm' : 'bg-[#fdf2f8] text-[#be185d] border border-pink-100 shadow-sm'; decoIcon = <Heart size={10} fill="currentColor" className={`absolute ${isMe ? '-bottom-1.5 -left-1.5' : '-bottom-1.5 -right-1.5'} text-pink-300 opacity-80`} />; }
      else if (activeBubbleStyle === 'blue') { bubbleStyleClass = isMe ? 'bg-[#e0f2fe] text-slate-700 border border-sky-200 shadow-sm' : 'bg-[#f0f9ff] text-slate-600 border border-sky-100 shadow-sm'; decoIcon = <Cloud size={10} fill="currentColor" className={`absolute ${isMe ? '-top-1.5 -right-1.5' : '-top-1.5 -left-1.5'} text-slate-400 opacity-60`} />; }
      else if (activeBubbleStyle === 'lavender') { bubbleStyleClass = isMe ? 'bg-[#f3e8ff] text-[#9333ea] border border-purple-200 shadow-sm' : 'bg-[#faf5ff] text-[#9333ea] border border-purple-100 shadow-sm'; decoIcon = <Moon size={10} fill="currentColor" className={`absolute ${isMe ? '-top-1.5 -left-1.5' : '-top-1.5 -right-1.5'} text-purple-400 opacity-80`} />; }
      else if (activeBubbleStyle === 'lemon') { bubbleStyleClass = isMe ? 'bg-[#fef9c3] text-[#b45309] border border-amber-200 shadow-sm' : 'bg-[#fffbeb] text-[#b45309] border border-amber-100 shadow-sm'; decoIcon = <Sun size={10} fill="currentColor" className={`absolute ${isMe ? '-bottom-1.5 -right-1.5' : '-bottom-1.5 -left-1.5'} text-amber-400 opacity-80`} />; }
      else if (activeBubbleStyle === 'fresh_blue') { bubbleStyleClass = isMe ? 'bg-[#ecfeff] text-[#0891b2] border border-cyan-200 shadow-sm' : 'bg-[#f0fdfa] text-[#0891b2] border border-cyan-100 shadow-sm'; decoIcon = <Droplets size={10} fill="currentColor" className={`absolute ${isMe ? '-bottom-1.5 -left-1.5' : '-bottom-1.5 -right-1.5'} text-cyan-400 opacity-80`} />; }
      else if (activeBubbleStyle === 'macaron_green') { bubbleStyleClass = isMe ? 'bg-[#ecfccb] text-[#65a30d] border border-lime-200 shadow-sm' : 'bg-[#f7fee7] text-[#65a30d] border border-lime-100 shadow-sm'; decoIcon = <Leaf size={10} fill="currentColor" className={`absolute ${isMe ? '-bottom-1.5 -left-1.5' : '-bottom-1.5 -right-1.5'} text-lime-600 opacity-80`} />; }
      else { bubbleStyleClass = isMe ? 'bg-[#e0f2fe] text-slate-700 border border-sky-200 shadow-sm' : 'bg-white text-slate-700 border border-slate-100 shadow-sm'; decoIcon = null; }
    }
    
    return (
      <div key={m.id} className={`flex gap-3 px-6 animate-in fade-in slide-in-from-bottom-2 duration-300 ${isMe ? 'flex-row-reverse' : 'flex-row'}`} onContextMenu={(e) => { e.preventDefault(); setMsgMenu({ message: m, position: { x: e.clientX, y: e.clientY } }); }} onClick={(e) => { e.detail === 2 && setMsgMenu({ message: m, position: { x: e.clientX, y: e.clientY } }); }}>
        
        <AvatarWithFrame 
          src={isMe ? currentUser.avatar : m.senderAvatar} 
          frameId={activeAvatarFrame} 
          size="w-11 h-11"
          className="-my-1.5"
        />

        <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} relative group pt-1`}>
          {!isMe && !isContact && <span className="text-[9px] font-black text-slate-400 mb-1 pl-1">{m.senderName}</span>}
          <div className={`max-w-[250px] p-4 rounded-[1.8rem] leading-relaxed shadow-sm transition-all ${sizeClass} ${isSpecialType ? '' : bubbleStyleClass} ${isWithdrawn ? 'bg-slate-100 text-slate-300 italic scale-95 opacity-50' : ''} relative`}>
             {m.type === 'text' ? m.content : <MediaBubble message={m} isMe={isMe} bubbleStyle={activeBubbleStyle} onReceiveTransfer={() => handleReceiveTransferClick(m)} />}
             {decoIcon}
          </div>
          <span className="text-[8px] text-slate-300 mt-1.5 font-bold uppercase tracking-widest">{m.time}</span>
          {isDeleteMode && <button onClick={(e) => { e.stopPropagation(); deleteMessage(m.id); }} className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] shadow-sm hover:scale-110 active:scale-90 transition-all z-10">✕</button>}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] relative overflow-hidden">
      {view === 'list' && currentUser.chatBg && currentUser.chatBg !== 'classic' && (
          <div className="absolute inset-0 z-0 pointer-events-none" style={{ opacity: currentUser.bgOpacity !== undefined ? currentUser.bgOpacity : 0.1 }}>
              <img 
                  src={currentUser.chatBg} 
                  className="w-full h-full object-cover" 
                  alt="bg" 
                  style={{ filter: `blur(${currentUser.bgBlur !== undefined ? currentUser.bgBlur : 2}px)` }} 
              />
              {(currentUser.bgMask !== undefined ? currentUser.bgMask : true) && <div className="absolute inset-0 bg-white mix-blend-lighten opacity-30" />}
          </div>
      )}

      {/* 修改点：联系人列表视图也显示背景 */}
      {view === 'contacts' && currentUser.chatBg && currentUser.chatBg !== 'classic' && (
          <div className="absolute inset-0 z-0 pointer-events-none" style={{ opacity: currentUser.bgOpacity !== undefined ? currentUser.bgOpacity : 0.1 }}>
              <img 
                  src={currentUser.chatBg} 
                  className="w-full h-full object-cover" 
                  alt="bg" 
                  style={{ filter: `blur(${currentUser.bgBlur !== undefined ? currentUser.bgBlur : 2}px)` }} 
              />
              {(currentUser.bgMask !== undefined ? currentUser.bgMask : true) && <div className="absolute inset-0 bg-white mix-blend-lighten opacity-30" />}
          </div>
      )}

      {view === 'list' && (
        <><header className="h-44 pt-16 px-6 flex flex-col gap-4 bg-white/90 backdrop-blur-md border-b border-slate-100 shrink-0 z-10"><div className="flex justify-between items-center">
            {/* 修改：将 Home 按钮和个人资料合并在左侧区域 */}
            <div className="flex items-center gap-2">
                {onExit && (
                    <button onClick={onExit} className="p-2.5 bg-slate-50 text-slate-400 hover:text-indigo-500 rounded-full active:scale-90 transition-all mr-1 shadow-sm">
                        <Home size={20} />
                    </button>
                )}
                <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('profile')}>
                    <img src={currentUser.avatar} className="w-10 h-10 rounded-full ring-2 ring-slate-100" />
                    <h1 className="text-xl font-black text-slate-800 tracking-tight">{currentUser.name}</h1>
                </div>
            </div>
            <button onClick={() => setIsAddOpen(true)} className="p-2 text-slate-400 active:scale-90 transition-transform"><Plus size={26} /></button></div><div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} /><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="搜索聊天记录..." className="w-full bg-slate-50 border-none rounded-2xl py-2.5 pl-11 pr-4 text-sm outline-none placeholder:text-slate-300" /></div></header>
        <div className="flex-1 overflow-y-auto bg-transparent custom-scrollbar pb-24 z-10">
            {allChats.filter(c => c.name.includes(searchQuery)).map(c => {
               // [修复 2]：群聊消息列表显示逻辑优化
               // 优先检查全局 messages 记录中是否有该聊天的历史记录
               const chatHistory = messages[c.id] || [];
               const hasHistory = chatHistory.length > 0;
               const lastMsgObj = hasHistory ? chatHistory[chatHistory.length - 1] : null;
               
               let displayMsg = '...';
               let displayTime = '刚刚';

               if (hasHistory && lastMsgObj) {
                   // 如果有聊天记录，构造预览文本
                   // 格式： "发送者: 内容"
                   const prefix = `${lastMsgObj.senderName || '用户'}: `;
                   const content = lastMsgObj.type === 'text' ? lastMsgObj.content : `[${lastMsgObj.type === 'image' ? '图片' : (lastMsgObj.type === 'voice' ? '语音' : (lastMsgObj.type === 'sticker' ? '表情' : lastMsgObj.type))}]`;
                   displayMsg = prefix + content;
                   displayTime = lastMsgObj.time;
               } else {
                   // 如果没有记录，回退到群组默认设定 (仅对群组) 或显示占位符
                   displayMsg = c.type === 'group' ? (c as GroupChat).lastMsg : '...';
                   displayTime = c.type === 'group' ? (c as GroupChat).time : '刚刚';
               }
               
               return (
                 <div 
                    key={c.id} 
                    onClick={() => { setActiveChatId(c.id); setView('chat'); }} 
                    className="flex items-center gap-3 px-4 py-3 bg-white/60 hover:bg-white/80 backdrop-blur-md transition-colors border-b border-white/40 cursor-pointer h-[72px]"
                 >
                    <div className="relative shrink-0">
                        <img src={c.avatar} className="w-12 h-12 rounded-full object-cover border border-white/50" />
                           {c.type === 'group' && (
                        <div className="absolute -top-1 -right-1.5 bg-[#d1d5db] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-white z-10 min-w-[24px] text-center shadow-sm">
                            99{' +'}
                        </div>
                         )}
                    </div>
                    
                    <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
                        <div className="flex justify-between items-center">
                            <h3 className="text-[16px] font-medium text-slate-900 truncate max-w-[70%]">{c.name}</h3>
                            <span className="text-[11px] text-slate-500">{displayTime}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <p className="text-[13px] text-slate-500 truncate max-w-[85%]">{displayMsg}</p>
                             {c.type === 'group' && (
                            <BellOff size={14} className="text-slate-400" />
                            )}
                        </div>
                    </div>
                 </div>
               );
            })}
        </div>
        </>
      )}
      
      {view === 'contacts' && (
        <div className="flex flex-col h-full bg-white/30 backdrop-blur-xl animate-in slide-in-from-right duration-400 z-10">
          <header className="h-44 pt-16 px-6 flex flex-col gap-4 bg-white/80 backdrop-blur-md border-b border-slate-100/50 shrink-0">
            <div className="flex justify-between items-center"><h1 className="text-2xl font-black text-slate-800 tracking-tight">联系人</h1><button onClick={() => setIsAddOpen(true)} className="p-2 text-indigo-500 bg-indigo-50 rounded-full active:scale-90 transition-all"><Plus size={22} /></button></div>
            <div className="flex bg-slate-100/50 p-1 rounded-2xl"><button onClick={() => setContactsTab('address')} className={`flex-1 py-2 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 ${contactsTab === 'address' ? 'bg-white text-indigo-500 shadow-sm' : 'text-slate-400'}`}><Users size={14} /> 通讯录</button><button onClick={() => setContactsTab('styling')} className={`flex-1 py-2 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 ${contactsTab === 'styling' ? 'bg-white text-indigo-500 shadow-sm' : 'text-slate-400'}`}><Palette size={14} /> 个性装扮</button></div>
          </header>
          <div className="flex-1 min-w-0 overflow-y-auto custom-scrollbar pb-24">
            {contactsTab === 'address' ? (
              <div className="divide-y divide-slate-50/50">
                <div className="px-6 py-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">我的群聊 ({groups.length})</h4>
                    <div className="space-y-3">
                        {groups.map(g => (
                            <div key={g.id} onClick={() => { setActiveChatId(g.id); setView('chat'); }} className="flex items-center gap-4 p-3 bg-white/60 backdrop-blur-sm rounded-[1.5rem] shadow-sm border border-white/40 hover:shadow-md transition-all cursor-pointer active:scale-[0.98]">
                                <img src={g.avatar} className="w-12 h-12 rounded-[1rem] shadow-sm" />
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-sm font-bold text-slate-800 truncate">{g.name}</h3>
                                    <p className="text-[11px] text-slate-500 truncate">多个成员在线</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="px-6 py-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">全部好友 ({contacts.length})</h4>
                    <div className="space-y-3">
                        {contacts.map(c => (
                            <div key={c.id} onClick={() => { setActiveChatId(c.id); setView('chat'); }} className="flex items-center gap-4 p-3 bg-white/60 backdrop-blur-sm rounded-full shadow-sm border border-white/40 hover:shadow-md transition-all cursor-pointer active:scale-[0.98]">
                                <img src={c.avatar} className="w-12 h-12 rounded-full shadow-sm border border-slate-50" />
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-sm font-bold text-slate-800 truncate">{c.name}</h3>
                                    <p className="text-[11px] text-slate-500 truncate italic">"{c.sign}"</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
              </div>
            ) : (
              <div className="p-8 space-y-8 animate-in fade-in duration-500">
                
                <section className="bg-white/80 backdrop-blur-md p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4 mb-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2 flex items-center gap-2">
                            <UserCog size={12} /> Apply To Character / Group
                        </label>
                        <div className="relative">
                            <select 
                                value={targetId}
                                onChange={(e) => setTargetId(e.target.value)}
                                className="w-full bg-slate-50 border-none p-4 rounded-2xl text-xs font-bold text-slate-700 outline-none appearance-none focus:ring-2 ring-indigo-100 transition-all"
                            >
                                <option value={currentUser.id}>我 ({currentUser.name})</option>
                                <optgroup label="好友">
                                    {contacts.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </optgroup>
                                <optgroup label="群聊">
                                    {groups.map(g => (
                                        <option key={g.id} value={g.id}>{g.name}</option>
                                    ))}
                                </optgroup>
                            </select>
                            <ChevronsUpDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>
                    </div>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-2 bg-slate-100/50 p-1 rounded-2xl">
                        <button onClick={() => setStylingTab('bubble')} className={`flex-1 py-2.5 rounded-xl flex flex-col items-center gap-1 transition-all ${stylingTab === 'bubble' ? 'bg-white text-indigo-500 shadow-sm' : 'text-slate-400'}`}>
                            <MessageSquare size={16} /> <span className="text-[9px] font-black">气泡</span>
                        </button>
                        <button onClick={() => setStylingTab('frame')} className={`flex-1 py-2.5 rounded-xl flex flex-col items-center gap-1 transition-all ${stylingTab === 'frame' ? 'bg-white text-pink-500 shadow-sm' : 'text-slate-400'}`}>
                            <Frame size={16} /> <span className="text-[9px] font-black">头像框</span>
                        </button>
                        <button onClick={() => setStylingTab('background')} className={`flex-1 py-2.5 rounded-xl flex flex-col items-center gap-1 transition-all ${stylingTab === 'background' ? 'bg-white text-emerald-500 shadow-sm' : 'text-slate-400'}`}>
                            <Wallpaper size={16} /> <span className="text-[9px] font-black">聊天背景</span>
                        </button>
                    </div>

                    {stylingTab === 'bubble' && (
                        <div className="grid grid-cols-2 gap-4">
                            {BUBBLE_STYLES.map(style => (
                                <div 
                                    key={style.id} 
                                    onClick={() => setPendingBubble(style.id)} 
                                    className={`relative p-5 rounded-[2rem] border-2 transition-all cursor-pointer group active:scale-95 flex flex-col items-center justify-center gap-3 overflow-hidden ${pendingBubble === style.id ? 'border-indigo-500 bg-white shadow-xl' : 'border-transparent bg-slate-50 hover:bg-slate-100'}`}
                                >
                                    <div className={`w-full h-12 rounded-2xl mb-1 shadow-inner ${style.color} flex items-center justify-center ${style.border ? `border ${style.border}` : ''}`}>
                                        {style.icon}
                                    </div>
                                    
                                    <span className={`text-[11px] font-black uppercase tracking-widest ${pendingBubble === style.id ? 'text-indigo-600' : 'text-slate-400'}`}>{style.name}</span>
                                    
                                    {pendingBubble === style.id && (
                                        <div className="absolute top-2 right-2 bg-indigo-500 text-white p-1 rounded-full shadow-lg animate-in zoom-in">
                                            <Check size={10} strokeWidth={4} />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                    
                    {stylingTab === 'frame' && (
                        <div className="grid grid-cols-3 gap-4">
                            {AVATAR_FRAMES.map(frame => (
                                <div 
                                    key={frame.id} 
                                    onClick={() => setPendingFrame(frame.id)} 
                                    className={`relative aspect-square rounded-[2rem] border-2 transition-all cursor-pointer group active:scale-95 flex flex-col items-center justify-center gap-2 ${pendingFrame === frame.id ? 'border-pink-500 bg-pink-50 shadow-xl' : 'border-transparent bg-slate-50'}`}
                                >
                                    <div className="relative w-12 h-12 flex items-center justify-center">
                                        <div className="w-10 h-10 bg-slate-200 rounded-full" />
                                        {frame.img && (
                                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[135%] h-[135%] pointer-events-none flex items-center justify-center">
                                                <img src={frame.img} className="w-full h-full object-contain" alt="frame" />
                                            </div>
                                        )}
                                    </div>
                                    <span className={`text-[10px] font-black ${pendingFrame === frame.id ? 'text-pink-500' : 'text-slate-400'}`}>{frame.name}</span>
                                    {pendingFrame === frame.id && <div className="absolute -top-2 -right-2 bg-pink-500 text-white p-1.5 rounded-full shadow-lg"><Check size={12} strokeWidth={4} /></div>}
                                </div>
                            ))}
                        </div>
                    )}

                    {stylingTab === 'background' && (
                        <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2.5rem] space-y-6">
                            <div className="text-center">
                                <h3 className="text-sm font-black text-slate-800">自定义聊天背景</h3>
                                <p className="text-[10px] text-slate-500 mt-1 px-4">
                                    当前选中对象：<span className="font-bold underline">{targetId === currentUser.id ? '我 (全局联系人列表)' : (contacts.find(c=>c.id===targetId)?.name || groups.find(g=>g.id===targetId)?.name || '未知')}</span>
                                </p>
                            </div>

                            <div className="w-full h-40 bg-white rounded-[2rem] border-2 border-slate-200/50 overflow-hidden relative shadow-inner">
                                {pendingChatBg ? (
                                    <>
                                        <img 
                                            src={pendingChatBg} 
                                            className="w-full h-full object-cover transition-all" 
                                            style={{ 
                                                filter: `blur(${pendingBgBlur}px)`,
                                                opacity: pendingBgOpacity 
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-white -z-10" />
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                                        <ImageIcon size={32} />
                                        <span className="text-[10px] font-bold">暂无背景图片</span>
                                    </div>
                                )}
                            </div>

                            <label className="w-full py-3 bg-white text-slate-600 border border-slate-200 rounded-2xl font-black text-xs uppercase tracking-widest shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-100">
                                <Camera size={14} />
                                <span>更换背景图片</span>
                                <input type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
                            </label>

                            <div className="space-y-4 pt-2 border-t border-slate-200/50">
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[10px] font-black text-slate-700 uppercase">不透明度</span>
                                        <span className="text-[10px] font-bold text-indigo-500">{Math.round(pendingBgOpacity * 100)}%</span>
                                    </div>
                                    <input 
                                        type="range" min="0" max="1" step="0.05" 
                                        value={pendingBgOpacity} 
                                        onChange={e => setPendingBgOpacity(parseFloat(e.target.value))}
                                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[10px] font-black text-slate-700 uppercase">模糊度</span>
                                        <span className="text-[10px] font-bold text-indigo-500">{pendingBgBlur}px</span>
                                    </div>
                                    <input 
                                        type="range" min="0" max="20" step="1" 
                                        value={pendingBgBlur} 
                                        onChange={e => setPendingBgBlur(parseInt(e.target.value))}
                                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                <button 
                    onClick={handleApplyStyling}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
                >
                    <Save size={16} /> 确认保存设置
                </button>

                <div className="h-10" />
              </div>
            )}
          </div>
        </div>
      )}

      {view === 'moments' && <QQSpace onBack={() => setView('list')} />}
      
      {(view === 'list' || view === 'contacts' || view === 'moments') && (
        <nav className="h-20 bg-white/95 backdrop-blur-md border-t border-slate-100 flex items-center justify-around pb-4 shrink-0 z-50">
          <button onClick={() => setView('list')} className={`${view === 'list' ? 'text-indigo-500' : 'text-slate-300'} flex flex-col items-center gap-1 transition-all active:scale-90`}>
            <MessageCircle size={28} /><span className="text-[10px] font-black uppercase tracking-tighter">消息</span>
          </button>
          <button onClick={() => setView('contacts')} className={`${view === 'contacts' ? 'text-indigo-500' : 'text-slate-300'} flex flex-col items-center gap-1 transition-all active:scale-90`}>
            <Users size={28} /><span className="text-[10px] font-black uppercase tracking-tighter">联系人</span>
          </button>
          <button onClick={() => setView('moments')} className={`${view === 'moments' ? 'text-indigo-500' : 'text-slate-300'} flex flex-col items-center gap-1 transition-all active:scale-90`}>
            <Sparkles size={28} /><span className="text-[10px] font-black uppercase tracking-tighter">动态</span>
          </button>
        </nav>
      )}

      {isAddOpen && <AddModal strangers={globalStrangers} existingContacts={contacts} existingGroups={groups} onClose={() => setIsAddOpen(false)} onAddContact={addContact} onAddGroup={addGroup} />}
      
      {(view === 'info' || view === 'profile') && (
        <div className="absolute inset-0 bg-slate-50 z-[110] flex flex-col animate-in slide-in-from-right duration-400">
          <header className="h-24 pt-12 px-6 flex items-center bg-white border-b border-slate-100 sticky top-0 z-50">
            <button onClick={() => setView(view === 'info' ? 'chat' : 'list')} className="p-2 text-slate-600 active:scale-90 transition-transform"><ChevronLeft size={24} /></button>
            <h2 className="text-sm font-black text-slate-700 ml-4">{view === 'profile' ? '我的资料' : '角色详情'}</h2>
            <button onClick={() => setIsPersonaModalOpen(true)} className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black active:scale-95 transition-transform"><Settings2 size={14} /> 核心设定</button>
          </header>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar pb-24 h-0">
            <div className="h-64 w-full relative bg-slate-200 cursor-pointer overflow-hidden" 
                 onClick={() => activeChat && setEditingTarget({ id: view === 'profile' ? currentUser.id : activeChat.id, name: view === 'profile' ? currentUser.name : activeChat.name, avatar: view === 'profile' ? currentUser.avatar : activeChat.avatar, chatBg: view === 'profile' ? currentUser.chatBg : activeChat.chatBg, cardBg: view === 'profile' ? currentUser.cardBg : activeChat.cardBg, field: 'cardBg', type: view === 'profile' ? 'user' : (isContact ? 'contact' : 'group') })}>
              {(view === 'profile' ? (currentUser.cardBg || currentUser.chatBg) : (activeChat?.cardBg || activeChat?.chatBg)) ? (
                  <>
                    <img 
                        src={view === 'profile' ? (currentUser.cardBg || currentUser.chatBg) : (activeChat?.cardBg || activeChat?.chatBg)} 
                        className="w-full h-full object-cover transition-all" 
                    />
                  </>
              ) : <div className="w-full h-full bg-gradient-to-br from-indigo-200 via-purple-100 to-pink-100" />}
              <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"><ImageIcon size={40} className="text-white" /></div>
            </div>
            
            <div className="px-8 -mt-16 flex flex-col items-center relative z-10">
              <div className="relative group cursor-pointer mb-6" 
                   onClick={() => activeChat && setEditingTarget({ id: view === 'profile' ? currentUser.id : activeChat.id, name: view === 'profile' ? currentUser.name : activeChat.name, avatar: view === 'profile' ? currentUser.avatar : activeChat.avatar, field: 'avatar', type: view === 'profile' ? 'user' : (isContact ? 'contact' : 'group') })}>
                
                <AvatarWithFrame 
                  src={view === 'profile' ? currentUser.avatar : (activeChat?.avatar || '')}
                  frameId={(view === 'profile' ? currentUser : activeChat)?.avatarFrame}
                  size="w-32 h-32"
                  className="shadow-2xl"
                  isGroup={!view && !isContact} 
                />

                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full z-30 pointer-events-none"><Camera size={32} className="text-white" /></div>
              </div>
              <div className="text-center space-y-2 w-full">
                <h1 className="text-2xl font-black text-slate-800 tracking-tight">{view === 'profile' ? currentUser.name : activeChat?.name}</h1>
                <p className="text-[13px] text-slate-400 font-medium italic leading-relaxed px-4">"{view === 'profile' ? currentUser.sign : (isContact ? (activeChat as Contact).sign : (activeChat as GroupChat).description)}"</p>
              </div>
            </div>
            
            <div className="px-8 mt-10 space-y-6">
              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-3">
                <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Protocol Manifest</h4>
                <p className="text-[13px] text-slate-600 italic leading-relaxed">{view === 'profile' ? (currentUser.persona || '正在同步心跳...') : (isContact ? (activeChat as Contact).persona : (activeChat as GroupChat).description)}</p>
              </div>
              <div className="flex flex-col gap-3">
                {view === 'info' && <button onClick={() => setView('chat')} className="w-full py-5 bg-indigo-500 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">发送消息</button>}
                {view === 'info' && <button onClick={() => setShowDeleteConfirm(true)} className="w-full py-5 bg-rose-50 text-rose-500 rounded-[2rem] font-black uppercase tracking-widest border border-rose-100 active:scale-95 transition-all">{isContact ? '删除好友' : '退出群聊'}</button>}
              </div>
            </div>
          </div>
          
          {isPersonaModalOpen && (
            <PersonaEditorModal 
              target={view === 'profile' ? currentUser : activeChat} 
              onClose={() => setIsPersonaModalOpen(false)} 
              onSave={(u) => { 
                if (view === 'profile') updateUser(u);
                else if (activeChat) {
                  isContact ? updateContact(activeChat.id, u) : updateGroup(activeChat.id, u);
                }
                setIsPersonaModalOpen(false); 
              }} 
            />
          )}
          
          {showDeleteConfirm && activeChat && (
            <DeleteConfirmModal 
              name={activeChat.name} 
              isGroup={!isContact} 
              onClose={() => setShowDeleteConfirm(false)} 
              onConfirm={() => { 
                if(isContact) removeContact(activeChat.id); 
                else removeGroup(activeChat.id); 
                setView('list'); 
                setShowDeleteConfirm(false); 
              }} 
            />
          )}
        </div>
      )}

      {view === 'chat' && activeChat && (
        <div className="absolute inset-0 bg-[#f2f2f2] z-50 flex flex-col animate-in slide-in-from-right duration-300 relative overflow-hidden h-full">
           
           {activeChat.chatBg && activeChat.chatBg !== 'classic' && (
              <div className="absolute inset-0 pointer-events-none" style={{ opacity: activeChat.bgOpacity !== undefined ? activeChat.bgOpacity : 0.2 }}>
                  <img 
                      src={activeChat.chatBg} 
                      className="w-full h-full object-cover" 
                      style={{ filter: `blur(${activeChat.bgBlur !== undefined ? activeChat.bgBlur : 2}px)` }} 
                  />
                  {(activeChat.bgMask !== undefined ? activeChat.bgMask : true) && <div className="absolute inset-0 bg-white mix-blend-lighten opacity-30" />}
              </div>
           )}

           <header className="h-20 pt-8 px-4 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center shrink-0 z-20">
              <button onClick={() => setView('list')} className="p-2 -ml-2 mr-1"><ChevronLeft size={26} className="text-slate-800" /></button>
              <div className="flex flex-col justify-center">
                 <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 leading-tight">
                    {activeChat.name}
                    {!('members' in activeChat) && typingStatus && (
                      <span className="text-[11px] font-medium text-slate-400 animate-pulse transition-all">
                        对方正在输入...
                      </span>
                    )}
                 </h2>
                 {/* Only show for contacts (not groups) */}
                 {!('members' in activeChat) && (
                   <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5"><span className="w-1.5 h-1.5 bg-green-400 rounded-full"/> 在线 - 5G</p>
                 )}
              </div>
              <div className="flex gap-2 ml-auto">
                 <button onClick={() => setIsDeleteMode(!isDeleteMode)} className={`p-2 rounded-full transition-all active:scale-90 ${isDeleteMode ? 'bg-red-50 text-red-500 ring-2 ring-red-100' : 'text-slate-400 hover:bg-slate-50'}`}><Trash2 size={20} strokeWidth={2.5} /></button>
                 <button onClick={() => setView('info')} className="p-2"><MoreVertical size={20} className="text-slate-700" /></button>
              </div>
           </header>
           
           <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10 min-h-0" ref={scrollRef}>
              {(messages[activeChatId!] || []).map(m => renderBubble(m))}
           </div>
           
           <div className="bg-[#f9f9f9]/90 border-t border-slate-200 p-3 pb-6 shrink-0 flex items-end gap-3 relative z-30 backdrop-blur-sm">
              <button onClick={() => setShowPlusPanel(!showPlusPanel)} className="p-2 bg-white border border-slate-300 rounded-full text-slate-500 transition-all active:scale-90 flex items-center justify-center shrink-0 h-10 w-10"><PlusCircle size={22} /></button>
              <div className="flex-1 bg-white rounded-[1.5rem] border border-slate-200 flex items-center px-4 py-2 self-center">
                 <input className="flex-1 bg-transparent outline-none text-sm min-h-[24px] max-h-24" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} />
              </div>
              {/* [修改 1]：AI 生成按钮图标逻辑更新 */}
              <button onClick={() => handleAIGenerate()} className="w-10 h-10 transition-all active:scale-90 flex-shrink-0 flex items-center justify-center">
                 <img 
                   src={typingStatus 
                     ? "https://pic1.imgdb.cn/item/698b30f48b2d4ec3cdd850b2.png" 
                     : "https://pic1.imgdb.cn/item/698b30e48b2d4ec3cdd850ac.png"
                   } 
                   className="w-10 h-10 object-contain" 
                   alt="ai" 
                 />
              </button>
              <button onClick={() => handleSend()} className="w-10 h-10 transition-all active:scale-90 flex-shrink-0 flex items-center justify-center">
<img src="https://pic1.imgdb.cn/item/698b30ed8b2d4ec3cdd850b1.png" className="w-10 h-10 object-contain" alt="send" />
              </button>
           </div>
           
           {showPlusPanel && (
              <div className="bg-[#f9f9f9] border-t border-slate-200 p-4 pb-8 grid grid-cols-4 gap-4 animate-in slide-in-from-bottom-10 z-20 relative">
                {[{ icon: ImageIcon, label: '相册', type: 'image' }, { icon: Mic, label: '语音', type: 'voice' }, { icon: Smile, label: '表情', type: 'sticker' }, { icon: MapPin, label: '位置', type: 'location' }].map((item, idx) => (
                  <div key={idx} onClick={() => setMediaModal(item.type as MessageType)} className="flex flex-col items-center gap-2 cursor-pointer active:scale-90 transition-all group">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-500 border border-slate-200 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors shadow-sm"><item.icon size={24} /></div>
                    <span className="text-[10px] font-medium text-slate-500">{item.label}</span>
                  </div>
                ))}
                <div onClick={() => setShowTransferModal(true)} className="flex flex-col items-center gap-2 cursor-pointer active:scale-90 transition-all group">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-500 border border-slate-200 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors shadow-sm"><Banknote size={24} /></div>
                    <span className="text-[10px] font-medium text-slate-500">转账</span>
                </div>
              </div>
           )}
        </div>
      )}
      
      {showTransferModal && activeChat && (
          <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6 animate-in fade-in">
             <div className="bg-[#f2f2f7] w-full sm:max-w-[320px] rounded-t-[20px] sm:rounded-[20px] overflow-hidden animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-10 duration-300 shadow-2xl">
                <div className="bg-white p-4 flex justify-between items-center border-b border-slate-100 relative">
                   <button 
                     onClick={() => {
                       if (transferStep === 'password') setTransferStep('amount');
                       else { setShowTransferModal(false); setTransferAmountInput(''); setTransferPasswordInput(''); }
                     }} 
                     className="text-slate-500 active:scale-90 transition-transform"
                   >
                     <ChevronLeft size={24} />
                   </button>
                   <h3 className="font-black text-slate-800 text-sm tracking-wide">
                     {transferStep === 'amount' ? '转账' : '请输入支付密码'}
                   </h3>
                   <div className="w-6" /> 
                </div>

                <div className="bg-white p-6 min-h-[350px] flex flex-col">
                   {transferStep === 'amount' ? (
                     <>
                       <div className="flex-1 flex flex-col items-center pt-4">
                          <img src={activeChat.avatar} className="w-14 h-14 rounded-full border-2 border-slate-100 shadow-sm mb-3" />
                          <p className="text-sm font-bold text-slate-600 mb-8">转账给 {activeChat.name}</p>
                          
                          <div className="w-full border-b border-slate-200 pb-2 mb-2 flex items-center gap-2">
                             <span className="text-3xl font-black text-slate-800">¥</span>
                             <input 
                               type="number" 
                               autoFocus
                               value={transferAmountInput}
                               onChange={e => setTransferAmountInput(e.target.value)}
                               className="text-4xl font-black text-slate-800 w-full outline-none placeholder:text-slate-200 bg-transparent"
                               placeholder="0.00"
                             />
                          </div>
                          <div className="w-full text-left">
                             <p className="text-xs text-slate-400 font-medium">零钱余额 ¥{walletBalance.toFixed(2)}</p>
                          </div>
                       </div>
                       <button 
                         onClick={handleProceedToPassword}
                         className="w-full py-3.5 bg-[#07c160] text-white font-bold rounded-xl active:opacity-90 disabled:opacity-50 transition-opacity mt-6 shadow-lg shadow-green-100"
                         disabled={!transferAmountInput || parseFloat(transferAmountInput) <= 0}
                       >
                         下一步
                       </button>
                     </>
                   ) : (
                     <>
                       <div className="flex-1 flex flex-col items-center justify-center gap-8">
                          <div className="text-center space-y-1">
                             <p className="text-xs text-slate-400 font-bold">转账金额</p>
                             <p className="text-4xl font-black text-slate-900 tracking-tight">¥{parseFloat(transferAmountInput).toFixed(2)}</p>
                          </div>
                          
                          <div className="w-full px-4 relative">
                             <div className="flex justify-center gap-3">
                                {Array.from({ length: 6 }).map((_, i) => (
                                  <div key={i} className={`w-10 h-10 border rounded-lg flex items-center justify-center text-xl font-black transition-all ${transferPasswordInput.length === i ? 'border-[#07c160] ring-2 ring-green-100' : 'border-slate-200'} ${transferPasswordInput.length > i ? 'bg-slate-50' : 'bg-white'}`}>
                                    {transferPasswordInput[i] ? '•' : ''}
                                  </div>
                                ))}
                             </div>
                             <input 
                               type="password"
                               inputMode="numeric"
                               pattern="[0-9]*"
                               value={transferPasswordInput}
                               onChange={e => setTransferPasswordInput(e.target.value.slice(0, 6))}
                               maxLength={6}
                               autoFocus
                               className="absolute opacity-0 top-0 left-0 h-full w-full cursor-default"
                             />
                          </div>
                       </div>
                       <button 
                         onClick={handleVerifyPasswordAndSend}
                         className="w-full py-3.5 bg-[#07c160] text-white font-bold rounded-xl active:opacity-90 disabled:opacity-50 transition-opacity mt-6 shadow-lg shadow-green-100"
                         disabled={transferPasswordInput.length !== 6}
                       >
                         确认支付
                       </button>
                     </>
                   )}
                </div>
             </div>
          </div>
      )}
      
      {transferActionMsg && (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in">
           <div className="bg-white w-full max-w-[300px] rounded-[2rem] p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95">
              <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-2">
                 <Coins size={32} />
              </div>
              <div>
                 <h3 className="text-lg font-black text-slate-800">待收款</h3>
                 <p className="text-2xl font-black text-slate-800 mt-1">¥{transferActionMsg.metadata?.transferAmount}</p>
                 <p className="text-xs text-slate-400 mt-2">来自 {transferActionMsg.senderName}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                 <button onClick={() => confirmReceiveTransfer('reject')} className="py-3 bg-slate-100 text-slate-500 rounded-xl text-xs font-bold active:scale-95 transition-all">退回</button>
                 <button onClick={() => confirmReceiveTransfer('accept')} className="py-3 bg-orange-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-200 active:scale-95 transition-all">确认收款</button>
              </div>
           </div>
        </div>
      )}

      {msgMenu && <MessageActionMenu message={msgMenu.message} position={msgMenu.position} onClose={() => setMsgMenu(null)} onDelete={deleteMessage} onWithdraw={withdrawMessage} />}
      {mediaModal && <MediaInputModal type={mediaModal} onClose={() => setMediaModal(null)} onSubmit={(t, c, m) => handleSend(t, c, m)} />}
      
      <GlobalAvatarEditor />
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { display: none; width: 0px; background: transparent; }
        .custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default QQApp;
