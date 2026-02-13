
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, X, Play, Pause, 
  SkipForward, SkipBack, Heart, History, Music as MusicIcon, 
  Volume2, Users, Send, Loader2, MessageSquare, Plus, ChevronDown, ListMusic,
  Share2, Radio, LogOut, Image as ImageIcon
} from 'lucide-react';
import { useMusic, Song } from '../context/MusicContext';
import { useCharacters } from '../context/CharacterContext';

// --- 动态飘雪背景 (Light Version) ---
const Snowfall: React.FC = () => {
  const snow = useMemo(() => Array.from({ length: 25 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100 + '%',
    duration: Math.random() * 12 + 8 + 's',
    delay: Math.random() * 5 + 's',
    size: Math.random() * 3 + 2 + 'px',
    opacity: Math.random() * 0.3 + 0.1
  })), []);

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      {snow.map(s => (
        <div 
          key={s.id} 
          className="absolute top-[-10px] bg-white rounded-full animate-snowfall shadow-[0_0_8px_rgba(255,255,255,0.8)]" 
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
    </div>
  );
};

interface MusicChatMsg {
  id: string;
  role: 'user' | 'model' | 'system';
  type: 'text' | 'invite'; // 区分普通文本和邀请卡片
  content: string | Song;  // 卡片类型时 content 为 Song 对象
}

const MusicApp: React.FC = () => {
  const { 
    currentSong, isPlaying, isLoading, progress, currentTime, duration, volume, favorites, 
    searchResult, isSearching, playSong, togglePlay, nextSong, prevSong, 
    seek, updateVolume, toggleFavorite, searchMusic 
  } = useMusic();
  
  const { contacts, currentUser } = useCharacters();

  const [view, setView] = useState<'player' | 'search' | 'library' | 'chat'>('player');
  const [searchKey, setSearchKey] = useState('');
  
  // 背景图片状态管理
  const [bgImage, setBgImage] = useState<string>(() => {
    return localStorage.getItem('nova_music_bg') || "https://pic1.imgdb.cn/item/6988ef59956625ad53578a99.jpg";
  });

  // --- 持久化状态：当前一起听的好友 ---
  const [invitedFriend, setInvitedFriend] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('nova_music_invited_friend');
      if (saved) {
        return JSON.parse(saved);
      }
      return null;
    } catch (e) { return null; }
  });

  const [showInviteModal, setShowInviteModal] = useState(false);
  
  // --- 持久化状态：聊天记录 ---
  const [chatMessages, setChatMessages] = useState<MusicChatMsg[]>(() => {
    try {
      const saved = localStorage.getItem('nova_music_chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [isAiThinking, setIsAiThinking] = useState(false);
  const [userInput, setUserInput] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- 监听状态变化并保存 ---
  useEffect(() => {
    if (invitedFriend) {
      localStorage.setItem('nova_music_invited_friend', JSON.stringify(invitedFriend));
    } else {
      localStorage.removeItem('nova_music_invited_friend');
    }
  }, [invitedFriend]);

  useEffect(() => {
    localStorage.setItem('nova_music_chat_history', JSON.stringify(chatMessages));
  }, [chatMessages]);

  // 自动滚动到底部
  useEffect(() => {
    if (view === 'chat' && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isAiThinking, view]);

  const formatTime = (s: number) => {
    if (!s || isNaN(s) || !isFinite(s)) return "0:00";
    const min = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const handleSearch = () => {
    if (!searchKey.trim()) return;
    setView('search');
    searchMusic(searchKey);
  };

  // 处理背景上传
  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        setBgImage(result);
        localStorage.setItem('nova_music_bg', result);
      };
      reader.readAsDataURL(file);
    }
  };

  /**
   * 核心逻辑：发起邀请
   */
  const handleInviteFriend = (friend: any) => {
    if (!currentSong) {
      alert("请先播放一首歌曲，才能邀请好友一起听哦 🎵");
      return;
    }

    // 判断是否是切换好友 (如果是同一个人，保留历史；如果是新人，重置)
    const isSwitchingFriend = invitedFriend && invitedFriend.id !== friend.id;
    
    setInvitedFriend(friend);
    setShowInviteModal(false);
    setView('chat'); // 强制跳转到聊天界面
    
    // 构造邀请卡片消息
    const inviteMsg: MusicChatMsg = {
      id: `invite_${Date.now()}`,
      role: 'user',
      type: 'invite',
      content: currentSong
    };
    
    // 如果是新朋友，重置历史；如果是老朋友，保留历史并追加新邀请
    let newHistory: MusicChatMsg[] = [];
    if (isSwitchingFriend || !invitedFriend) {
        newHistory = [inviteMsg];
    } else {
        newHistory = [...chatMessages, inviteMsg];
    }
    
    setChatMessages(newHistory);
    
    // 触发 AI 针对这首歌的回复
    setTimeout(() => {
      triggerAIResponse(friend, currentSong, newHistory);
    }, 800);
  };

  /**
   * 核心逻辑：结束一起听
   */
  const handleEndSession = () => {
    setInvitedFriend(null);
    // 可选：是否清空聊天记录？这里选择清空以结束会话
    setChatMessages([]); 
    setView('player');
    localStorage.removeItem('nova_music_invited_friend');
    localStorage.removeItem('nova_music_chat_history');
  };

  /**
   * 核心逻辑：AI 回复生成
   */
  const triggerAIResponse = async (friend: any, song: Song, contextHistory: MusicChatMsg[]) => {
    setIsAiThinking(true);

    try {
      // 1. 获取系统设置中的 API 配置
      const configStr = localStorage.getItem('nova_ai_config');
      if (!configStr) throw new Error("API Config Missing");
      
      const { endpoint, apiKey, model, temperature } = JSON.parse(configStr);

      if (!apiKey || !endpoint) {
        throw new Error("API Key or Endpoint not set");
      }

      // 2. 获取好友最新的记忆总结 (Memory) - 确保使用最新数据，防止改名后 AI 仍然叫旧名字
      const currentFriendData = contacts.find(c => c.id === friend.id) || friend;
      const memoryContext = currentFriendData.memoryList?.slice(0, 5).map((m: any) => `[${m.date}] ${m.content}`).join('\n') || "暂无";
      
      // 3. 构建 Prompt (严格角色扮演)
      const systemPrompt = `
        你现在扮演用户（${currentUser.name}）的好友/恋人：${currentFriendData.name}。
        
        【你的核心人设】：${currentFriendData.persona}
        【你们的共同回忆】：
        ${memoryContext}
        
        【当前场景】：你们正戴着同一副耳机（或使用“一起听”功能）听歌。
        【当前播放】：${song.title} - ${song.artist}

        【回复要求】：
        1. **禁止乐评**：不要像个机器人一样分析歌曲。
        2. **注重社交与氛围**：根据歌曲的情绪（伤感/快乐/激情）和你们的关系做出反应。
        3. **关联回忆**：如果可能，联系回忆中的事件。
        4. **口语化**：简短自然，像微信/QQ聊天。字数控制在 40 字以内。
        5. **特殊反应**：
           - 如果是 ${currentFriendData.name}，请务必体现 TA 的独特说话风格（如季衔厌的傲娇/毒舌，江熠然的温柔/摆烂）。

        请直接输出回复内容。
      `;

      // 4. 转换历史记录 (只取最近的文本对话)
      const recentChats = contextHistory
        .filter(m => m.type === 'text')
        .slice(-6)
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content as string
        }));

      // 5. 调用通用接口
      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || 'gemini-3-flash-preview',
          messages: [
            { role: 'system', content: systemPrompt },
            ...recentChats
          ],
          temperature: temperature ?? 0.8
        })
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);

      const data = await response.json();
      const aiReplyText = data.choices?.[0]?.message?.content || "（听得入神了...）";
      
      const newMsg: MusicChatMsg = {
        id: `ai_${Date.now()}`,
        role: 'model',
        type: 'text',
        content: aiReplyText
      };

      setChatMessages(prev => [...prev, newMsg]);

    } catch (e) {
      console.error(e);
      let errorMsg = "（信号好像断了...）";
      if ((e as Error).message.includes("API Config")) {
        errorMsg = "（去设置里配一下 API 吧，我听不到你了）";
      }
      setChatMessages(prev => [...prev, { 
        id: `err_${Date.now()}`, role: 'model', type: 'text', content: errorMsg 
      }]);
    } finally {
      setIsAiThinking(false);
    }
  };

  /**
   * 处理用户手动发送消息
   */
  const handleUserSend = () => {
    if (!userInput.trim() || !invitedFriend) return;
    
    const newMsg: MusicChatMsg = {
      id: `u_${Date.now()}`,
      role: 'user',
      type: 'text',
      content: userInput
    };
    
    const updatedHistory = [...chatMessages, newMsg];
    setChatMessages(updatedHistory);
    setUserInput('');
    
    // 如果用户说话了，AI 需要基于当前歌曲 + 用户的话继续回复
    if (currentSong) {
      triggerAIResponse(invitedFriend, currentSong, updatedHistory);
    }
  };

  return (
    <div className="h-full w-full flex flex-col relative overflow-hidden text-slate-800 font-sans">
      {/* Background Image & Overlay - Light Theme */}
      <div className="absolute inset-0 z-0">
        <img 
          src={bgImage} 
          className="w-full h-full object-cover" 
          alt="background" 
        />
        {/* Lighter overlay for glass effect */}
        <div className="absolute inset-0 bg-white/30 backdrop-blur-[5px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white/20" />
      </div>

      <Snowfall />
      
      {/* 顶部搜索/功能条 - Glass White */}
      <header className="h-32 pt-14 px-6 flex items-center justify-between shrink-0 z-50">
        <button 
          onClick={() => setView('library')} 
          className="p-3 bg-white/40 hover:bg-white/60 border border-white/60 rounded-2xl shadow-sm text-slate-700 active:scale-90 transition-all backdrop-blur-md"
        >
          <History size={20} />
        </button>
        <div className="flex-1 px-4 relative">
          <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            value={searchKey} 
            onChange={e => setSearchKey(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleSearch()} 
            placeholder="搜寻冬日旋律..." 
            className="w-full bg-white/40 border border-white/50 rounded-full py-2.5 pl-10 pr-4 text-xs text-slate-800 placeholder:text-slate-500 outline-none focus:bg-white/60 focus:border-white/80 shadow-sm transition-all backdrop-blur-md font-medium" 
          />
        </div>
        <div className="flex items-center gap-2">
          {/* 上传背景按钮 */}
          <label className="p-3 bg-white/40 hover:bg-white/60 border border-white/60 rounded-2xl shadow-sm text-slate-700 active:scale-90 transition-all backdrop-blur-md cursor-pointer flex items-center justify-center">
            <input type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
            <ImageIcon size={20} />
          </label>
          <button 
            onClick={() => { if (invitedFriend) setView('chat'); else setShowInviteModal(true); }} 
            className={`p-3 rounded-2xl border transition-all active:scale-90 shadow-sm backdrop-blur-md ${invitedFriend ? 'bg-indigo-500/80 text-white animate-pulse border-indigo-400' : 'bg-white/40 text-slate-700 border-white/60 hover:bg-white/60'}`}
          >
            {invitedFriend ? <Radio size={20} /> : <Users size={20} />}
          </button>
        </div>
      </header>

      {/* 主展示区 */}
      <main className="flex-1 relative z-10 px-8 flex flex-col overflow-hidden pb-4">
        {view === 'player' && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-10 animate-in fade-in duration-700">
            <div className="relative">
              {/* Disc border lighter - Enlarged to w-72 h-72 */}
              <div className={`w-72 h-72 rounded-full border-[8px] border-white/40 shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden ring-1 ring-white/50 transition-transform duration-[20s] ${isPlaying ? 'animate-lp-spin' : ''}`}>
                <img src={currentSong?.cover || "https://images.unsplash.com/photo-1514525253361-bee8718a300a?q=80&w=600"} className="w-full h-full object-cover" alt="cover" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none"><div className="w-20 h-20 bg-white/30 backdrop-blur-md rounded-full border border-white/40" /></div>
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black tracking-tight px-4 line-clamp-1 text-slate-800 drop-shadow-sm">{currentSong?.title || "等待冬日之音"}</h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em] drop-shadow-sm">{currentSong?.artist || "同步声音波段"}</p>
            </div>
            {invitedFriend && (<div onClick={() => setView('chat')} className="absolute top-0 right-0 bg-white/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 shadow-sm border border-white/50 cursor-pointer active:scale-95 transition-transform hover:bg-white/80"><div className="relative"><img src={invitedFriend.avatar} className="w-5 h-5 rounded-full" /><div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full border border-white" /></div><span className="text-[9px] font-bold text-slate-700">正在一起听</span></div>)}
          </div>
        )}

        {(view === 'search' || view === 'library') && (
          <div className="flex-1 flex flex-col min-h-0 animate-in slide-in-from-bottom-4">
            <header className="flex justify-between items-center mb-6 shrink-0 pt-2"><h3 className="text-lg font-black italic text-slate-800 drop-shadow-sm">{view === 'search' ? '搜索结果' : '私藏记录'}</h3><button onClick={() => setView('player')} className="text-slate-500 hover:text-slate-800 p-2 transition-colors"><ChevronDown size={28}/></button></header>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pb-12">
              {(view === 'search' ? searchResult : favorites).map(s => (<div key={s.id} onClick={() => playSong(s)} className={`p-3 rounded-[1.5rem] border transition-all flex items-center gap-4 cursor-pointer group shadow-sm backdrop-blur-xl ${currentSong?.id === s.id ? 'bg-white/80 border-indigo-200 text-indigo-700 shadow-md' : 'bg-white/40 border-white/40 text-slate-700 hover:bg-white/60 active:scale-[0.98]'}`}><img src={s.cover} className="w-12 h-12 rounded-2xl object-cover shrink-0 shadow-sm" alt="c" /><div className="flex-1 min-w-0"><h4 className="text-sm font-bold truncate">{s.title}</h4><p className={`text-[10px] mt-0.5 ${currentSong?.id === s.id ? 'text-indigo-400' : 'text-slate-500'}`}>{s.artist}</p></div><button onClick={(e) => { e.stopPropagation(); toggleFavorite(s); }} className={`p-2 rounded-full transition-all ${favorites.find(f=>f.id===s.id) ? (currentSong?.id === s.id ? 'text-rose-400' : 'text-rose-400') : 'text-slate-300'}`}><Heart size={18} fill={favorites.find(f=>f.id===s.id)?"currentColor":"none"}/></button></div>))}
              {isSearching && <div className="py-20 flex flex-col items-center gap-4 opacity-60"><Loader2 className="animate-spin text-slate-600" size={32}/><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Searching...</p></div>}
              {view === 'library' && favorites.length === 0 && <div className="py-32 text-center opacity-40 space-y-4"><MusicIcon size={64} className="mx-auto text-slate-400"/><p className="text-xs font-black uppercase tracking-widest text-slate-500">暂无记录</p></div>}
            </div>
          </div>
        )}

        {view === 'chat' && invitedFriend && (
          <div className="flex-1 flex flex-col min-h-0 animate-in slide-in-from-right-6 overflow-hidden">
            <header className="flex items-center gap-4 mb-4 shrink-0 pt-2 bg-white/50 backdrop-blur-md p-3 rounded-3xl border border-white/60 shadow-sm"><img src={invitedFriend.avatar} className="w-10 h-10 rounded-full border-2 border-white/60 shadow-sm" alt="a" /><div className="flex-1 min-w-0"><h3 className="text-sm font-black italic truncate text-slate-800">{invitedFriend.name}</h3><div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /><p className="text-[8px] text-slate-500 font-black tracking-widest uppercase">Listening Together</p></div></div><button onClick={() => setView('player')} className="text-slate-500 hover:text-slate-800 p-2 transition-colors"><ChevronDown size={28}/></button></header>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 px-2 pb-4">
               {chatMessages.map((m) => {
                 if (m.type === 'invite') {
                   const songData = m.content as Song;
                   return (<div key={m.id} className="flex justify-end animate-in slide-in-from-bottom-2"><div className="bg-gradient-to-br from-indigo-500/90 to-violet-600/90 backdrop-blur-md text-white p-3 rounded-[1.6rem] rounded-tr-sm shadow-lg max-w-[85%] border border-white/20"><div className="flex items-center gap-3 mb-2 opacity-90"><Share2 size={12} /><span className="text-[9px] font-bold uppercase tracking-widest">邀请你一起听</span></div><div className="flex items-center gap-3 bg-black/20 p-2 rounded-xl backdrop-blur-sm border border-white/10"><img src={songData.cover} className="w-10 h-10 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="text-xs font-bold truncate">{songData.title}</p><p className="text-[9px] opacity-70 truncate">{songData.artist}</p></div><div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-indigo-500"><Play size={10} fill="currentColor" /></div></div></div></div>);
                 }
                 return (<div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in`}>{m.role === 'model' && <img src={invitedFriend.avatar} className="w-8 h-8 rounded-full border border-white/40 shadow-sm mr-2 self-end mb-1" />}<div className={`max-w-[75%] px-5 py-3 rounded-[1.6rem] text-[12px] leading-relaxed shadow-sm backdrop-blur-md ${m.role === 'user' ? 'bg-indigo-500/90 text-white rounded-tr-none' : 'bg-white/70 text-slate-800 rounded-tl-none border border-white/50 shadow-sm'}`}>{m.content as string}</div></div>);
               })}
               {isAiThinking && (<div className="flex justify-start items-center gap-2 pl-10"><span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">正在输入...</span><div className="flex gap-1"><div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0s'}} /><div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}} /><div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}} /></div></div>)}
               <div ref={chatEndRef} />
            </div>
            <div className="flex flex-col gap-3 px-2 mb-2 shrink-0"><div className="flex gap-2 items-center"><input value={userInput} onChange={e => setUserInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleUserSend()} placeholder="说点什么..." className="flex-1 bg-white/60 border border-white/50 rounded-full px-5 py-3 text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:bg-white/80 focus:border-indigo-200 shadow-sm transition-all backdrop-blur-md" /><button onClick={handleUserSend} className="w-10 h-10 bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"><Send size={16}/></button></div><button onClick={handleEndSession} className="w-full py-3 bg-white/40 border border-rose-400/30 text-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all hover:bg-rose-50 hover:text-rose-600 backdrop-blur-md"><LogOut size={14} /> 结束一起听</button></div>
          </div>
        )}
      </main>

      {/* 底部控制面板 - Light Frosted Glass */}
      <footer className="h-[285px] px-5 pb-10 relative z-50 shrink-0">
        <div className="bg-white/30 backdrop-blur-2xl border border-white/50 rounded-[3.8rem] h-full shadow-[0_8px_32px_0_rgba(255,255,255,0.4)] flex flex-col p-8 space-y-8 ring-1 ring-white/40">
          <div className="w-full space-y-2"><div className="relative h-6 flex items-center px-1"><input type="range" min="0" max={duration || 100} step="0.1" value={currentTime} onChange={e => seek(parseFloat(e.target.value))} className="music-progress-range w-full h-1 rounded-full appearance-none cursor-pointer bg-white/40" style={{ background: `linear-gradient(to right, #6366f1 ${progress}%, rgba(255,255,255,0.5) ${progress}%)` }} /></div><div className="flex justify-between px-3 text-[10px] font-black font-mono text-slate-600"><span>{formatTime(currentTime)}</span><span>{formatTime(duration)}</span></div></div>
          
          <div className="flex items-center justify-between px-2">
            {/* 聊天按钮逻辑：有邀请好友时切换视图，无邀请时打开好友列表 */}
            <button 
              onClick={() => { if(invitedFriend) setView(view === 'chat' ? 'player' : 'chat'); else setShowInviteModal(true); }} 
              className={`p-2.5 rounded-2xl transition-all ${view === 'chat' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 hover:bg-white/40'}`}
            >
              <MessageSquare size={20}/>
            </button>
            
            <div className="flex items-center gap-7"><button onClick={prevSong} className="text-slate-600 hover:text-slate-900 active:scale-90 transition-all p-1"><SkipBack size={28} fill="currentColor" /></button><button onClick={togglePlay} className="w-16 h-16 bg-white/60 backdrop-blur-md border border-white/60 text-slate-800 rounded-full flex items-center justify-center shadow-xl active:scale-95 transition-transform hover:bg-white/80">{isLoading ? <Loader2 size={32} className="animate-spin text-indigo-500" /> : isPlaying ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-1" />}</button><button onClick={nextSong} className="text-slate-600 hover:text-slate-900 active:scale-90 transition-all p-1"><SkipForward size={28} fill="currentColor" /></button></div><button onClick={() => currentSong && toggleFavorite(currentSong)} className={`p-2.5 rounded-2xl transition-all ${currentSong && favorites.find(f=>f.id===currentSong.id) ? 'bg-pink-100 text-pink-500 border border-pink-200' : 'text-slate-500 hover:text-slate-800 hover:bg-white/40'}`}><Heart size={20} fill={currentSong && favorites.find(f=>f.id===currentSong.id) ? "currentColor" : "none"}/></button></div>
          <div className="flex items-center gap-4 px-6"><Volume2 size={24} className="text-slate-400" /><input type="range" min="0" max="1" step="0.01" value={volume} onChange={e => updateVolume(parseFloat(e.target.value))} className="w-full h-1 bg-white/40 rounded-full appearance-none cursor-pointer accent-indigo-500" /></div>
        </div>
      </footer>

      {/* 邀请好友弹窗 - Light Glass */}
      {showInviteModal && (<div className="fixed inset-0 z-[2000] flex items-center justify-center p-8 bg-black/40 backdrop-blur-sm animate-in fade-in"><div className="bg-white/80 backdrop-blur-2xl border border-white/60 w-full max-w-[340px] rounded-[3.8rem] p-10 space-y-8 animate-in zoom-in-95 text-center shadow-2xl"><h3 className="text-2xl font-black tracking-tighter uppercase text-slate-800 italic drop-shadow-sm">维度同步共听</h3><div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">{contacts.map(c => (<div key={c.id} onClick={() => handleInviteFriend(c)} className="flex items-center gap-4 p-4 bg-white/50 rounded-[2rem] border border-white/60 hover:bg-white/80 active:scale-95 transition-all cursor-pointer shadow-sm"><img src={c.avatar} className="w-12 h-12 rounded-full border-2 border-white/60 shrink-0 shadow-sm" alt="v" /><div className="text-left flex-1 min-w-0"><h4 className="font-black text-sm truncate text-slate-800">{c.name}</h4><p className="text-[9px] text-slate-500 font-bold truncate">"{c.sign}"</p></div><div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center"><Share2 size={14} /></div></div>))}</div><button onClick={() => setShowInviteModal(false)} className="w-full py-4 text-slate-400 font-black text-[11px] uppercase tracking-widest active:scale-95 hover:text-slate-600 transition-colors">暂不同步</button></div></div>)}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 0px; }
        @keyframes snowfall { 0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(110vh) rotate(360deg); opacity: 0; } } .animate-snowfall { animation: snowfall linear infinite; }
        @keyframes lp-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } .animate-lp-spin { animation: lp-spin 18s linear infinite; }
        .music-progress-range::-webkit-slider-thumb { -webkit-appearance: none; height: 16px; width: 16px; border-radius: 50%; background: #ffffff; cursor: pointer; border: 4px solid #6366f1; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4); margin-top: -6px; } .music-progress-range::-webkit-slider-runnable-track { width: 100%; height: 2px; cursor: pointer; }
      `}</style>
    </div>
  );
};

export default MusicApp;
