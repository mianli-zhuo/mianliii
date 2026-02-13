
import React, { useState, useEffect, useCallback } from 'react';
import { 
  ChevronLeft, RefreshCw, Plus, Heart, MessageSquare, MapPin, Send, X, Camera, Sparkles, Loader2, ImageIcon, Trash2
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { Moment } from '../types';
import { Solar, Lunar } from 'lunar-javascript';

interface QQSpaceProps {
  onBack: () => void;
}

// --- Helper: Get Holiday Context ---
const getHolidayContext = (date: Date) => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekDay = date.getDay(); 

  let status = "WORK_DAY"; 
  let info = "";
  
  // 寒假：1.15 - 2.25
  if ((month === 1 && day >= 15) || (month === 2 && day <= 25)) {
      status = "VACATION";
      info = "寒假期间";
  }
  // 暑假：7.1 - 8.31
  else if (month === 7 || month === 8) {
      status = "VACATION";
      info = "暑假期间";
  }
  // 国庆
  else if (month === 10 && day >= 1 && day <= 7) {
      status = "HOLIDAY";
      info = "国庆长假";
  }
  // 周末
  else if (weekDay === 0 || weekDay === 6) {
      status = "WEEKEND";
      info = "周末";
  }

  return { info, status };
};

const QQSpace: React.FC<QQSpaceProps> = ({ onBack }) => {
  const { currentUser, contacts, globalStrangers, setEditingTarget, addMoment: addMomentToContext, messages, systemTime } = useCharacters();
  const { settings } = useSettings();
  
  // 初始化时优先从本地存储读取，实现秒开
  const [moments, setMoments] = useState<Moment[]>(() => {
    const saved = localStorage.getItem('qq_space_cache_v4');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [activeCommentTarget, setActiveCommentTarget] = useState<{ id: string, user: string } | null>(null);
  const [commentInput, setCommentInput] = useState('');
  
  // 记录正在回复的说说ID，显示“正在输入”状态
  const [replyingMoments, setReplyingMoments] = useState<Record<string, string>>({});

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [userPostText, setUserPostText] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  
  // 新增发布状态
  const [postImage, setPostImage] = useState('');
  const [postLocation, setPostLocation] = useState('');
  const [showLocationInput, setShowLocationInput] = useState(false);

  const allCharacters = [...contacts, ...globalStrangers];

  // 持久化保存到本地
  const saveToCache = (data: Moment[]) => {
    localStorage.setItem('qq_space_cache_v4', JSON.stringify(data));
  };

  const generateMoments = useCallback(async () => {
    // 读取系统设置中的 API 配置
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) {
      alert('❌ 请先在“设置”APP中配置 API (URL 和 Key)！');
      return;
    }
    const { endpoint, apiKey, model } = JSON.parse(configStr);

    if (!apiKey) {
      alert('❌ 未检测到 API Key，请检查设置。');
      return;
    }

    setIsLoading(true);
    try {
      // 1. 准备上下文：包含“最近聊天记录”
      const charData = allCharacters.map(c => {
          const chatHistory = messages[c.id] || [];
          const recentChats = chatHistory.slice(-10).map(m => 
              `${m.sender === 'me' ? 'User' : c.name}: ${m.content}`
          ).join(' | ');

          return { 
              name: c.name, 
              persona: c.persona,
              recent_chat_summary: recentChats || "暂无最近聊天"
          };
      });

      // 2. 获取时间/假期状态
      const holidayInfo = getHolidayContext(systemTime);
      const isVacation = holidayInfo.status === 'VACATION' || holidayInfo.status === 'HOLIDAY';
      
      const systemInstruction = `
        你现在是一个高拟真的社交网络模拟导演 (QQ空间/朋友圈)。
        你的任务是生成 5 条全新的动态，并为每条动态生成评论。
        
        【当前时间环境】:
        - 日期: ${systemTime.toLocaleDateString()} (${holidayInfo.info})
        - 状态: ${holidayInfo.status}
        
        【核心绝对禁令 (System Bans)】：
        1. **禁止扮演用户**：评论区里**绝对禁止**出现名为 "User"、"${currentUser.name}"、"我" 或 "楼主"(指代用户) 的回复。你只能控制 NPC 发言。
        2. **禁止代替用户行动**：不要描写用户的心理活动。
        3. **禁止土味**：严禁“土味情话”、“网抑云语录”、“过时烂梗”。
        
        【关键：社交隔离逻辑 (Strict Social Isolation)】：
        - **绝对互斥原则**：提供的角色列表中的人物（如季衔厌、江熠然、夏琢欣等）属于**完全不同**的平行社交圈子，他们**互不相识**。
        - **评论生成规则**：
          - 当【季衔厌】发帖时，评论区只能出现他的**虚构**关系网（如：管家老张、某家族成员、虚构的A大同学），**绝不能**出现【江熠然】、【夏琢欣】或其他列表中的角色。
          - 当【夏琢欣】发帖时，评论区只能出现她的**摄影客户、社团虚构成员**，**绝不能**出现【季衔厌】。
          - **简而言之**：NPC 的动态下，评论者必须是你**当场虚构的路人NPC**（取个名字，如“可乐”、“A大校友”、“摄影师小李”），**严禁**让列表里的其他主角互评！
        
        【内容生成规则】：
        1. **状态同步**：如果聊天记录里角色说“在忙/在考试”，动态必须反映该状态。
        2. **地理位置**：${isVacation ? "**严禁**出现学校场景（教室/图书馆）。请生成：老家、旅游景点、商业街、卧室。" : "可以是学校或城市场景。"}
        
        【角色数据 (包含最近聊天)】：
        ${JSON.stringify(charData)}

        【输出格式】：
        **以 JSON 数组格式返回。重要：请返回【单行】JSON，不要包含换行符。**
        Array<{
          authorName: string,
          content: string (文案，可为空或emoji),
          time: string (如"10分钟前"),
          location?: string (符合假期逻辑),
          likes: number,
          comments: Array<{ user: string (必须是虚构的路人名字，禁止是列表里的其他人), text: string }>
        }>
      `;

      // 使用 Fetch 调用自定义 API
      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || settings.model || 'gemini-3-flash-preview',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: "生成 5 条朋友圈动态。记住：角色之间互不认识，评论必须全是虚构路人！" }
          ],
          temperature: 0.9
        })
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);

      const data = await response.json();
      const rawOutput = data.choices?.[0]?.message?.content || "[]";
      
      const jsonMatch = rawOutput.match(/\[.*\]/s);
      let parsedData = [];
      
      try {
          const jsonStr = jsonMatch ? jsonMatch[0] : rawOutput;
          parsedData = JSON.parse(jsonStr);
      } catch (e) {
          console.warn("Initial JSON parse failed, trying cleanup...", e);
          const cleanStr = (jsonMatch ? jsonMatch[0] : rawOutput).replace(/[\x00-\x1F]+/g, " ");
          try {
            parsedData = JSON.parse(cleanStr);
          } catch (e2) {
            console.error("JSON Parse Failed completely:", e2);
            throw new Error("Invalid JSON format from AI");
          }
      }

      const newMoments: Moment[] = parsedData.map((item: any, idx: number) => ({
        id: `moment_${Date.now()}_${idx}`,
        authorId: `author_${item.authorName}`,
        authorName: item.authorName,
        authorAvatar: allCharacters.find(c => c.name === item.authorName)?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(item.authorName)}`,
        content: item.content,
        images: [], // Ensure images is initialized
        time: item.time,
        likes: item.likes || Math.floor(Math.random() * 50) + 10,
        comments: (item.comments || [])
            .filter((c: any) => {
                // Filter out any accidental user impersonation
                const name = c.user || c.authorName;
                return name !== 'User' && name !== currentUser.name && name !== 'Me';
            })
            .map((c: any) => ({
                user: c.user || c.authorName || "神秘人",
                text: c.text || c.content || "..."
            })),
        metadata: { location: item.location }
      }));

      setMoments(newMoments);
      saveToCache(newMoments);
    } catch (error) {
      console.error("AI Moments Generation Failed:", error);
      alert(`动态生成失败: ${error}`);
    } finally {
      setIsLoading(false);
    }
  }, [allCharacters, settings.model, messages, systemTime, currentUser.name]);

  useEffect(() => {
    if (moments.length === 0) {
      generateMoments();
    }
  }, []);

  const handleLike = (id: string) => {
    const updated = moments.map(m => 
      m.id === id ? { ...m, isLiked: !m.isLiked, likes: m.isLiked ? m.likes - 1 : m.likes + 1 } as any : m
    );
    setMoments(updated);
    saveToCache(updated);
  };

  const handleDeleteComment = (momentId: string, commentIndex: number) => {
    if (!confirm("确认删除这条评论吗？")) return;
    
    setMoments(prev => {
        const updated = prev.map(m => {
            if (m.id === momentId) {
                const newComments = [...m.comments];
                newComments.splice(commentIndex, 1);
                return { ...m, comments: newComments };
            }
            return m;
        });
        saveToCache(updated);
        return updated;
    });
  };

  const generateAIResponseToUserComment = async (momentId: string, userComment: string) => {
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) {
        alert("⚠️ 请先在设置中配置 AI API (Key/Endpoint)");
        return;
    }
    const { endpoint, apiKey, model } = JSON.parse(configStr);

    if (!apiKey) {
       alert("⚠️ API Key 为空");
       return;
    }

    const moment = moments.find(m => m.id === momentId);
    if (!moment) {
        console.error("Moment not found:", momentId);
        return;
    }

    const character = allCharacters.find(c => c.name === moment.authorName);
    const persona = character ? character.persona : `一位名叫 ${moment.authorName} 的网友`;
    const authorName = moment.authorName;
    
    // Inject recent messages for context consistency in replies too
    let chatContext = "";
    if (character) {
        const msgs = messages[character.id] || [];
        chatContext = msgs.slice(-5).map(m => `${m.sender==='me'?'User':character.name}: ${m.content}`).join('\n');
    }

    setReplyingMoments(prev => ({ ...prev, [momentId]: `${authorName} 正在回复...` }));

    try {
      const systemInstruction = `
        你现在扮演角色【${authorName}】。
        
        【重要：仔细阅读人设，禁止OOC】
        人设：${persona}
        
        【最近你们的聊天记录】(供参考，保持态度一致)：
        ${chatContext}
        
        【回复要求】：
        1. **必须**以回复者的口吻，字数控制在 30 字以内。
        2. **拒绝舔狗**：不要无脑夸。如果关系好可以互怼；如果关系一般就客气点。季衔厌必须冷淡，江熠然必须不正经。
        3. **禁止代替用户行动**：你只负责生成 ${authorName} 的回复，不要描写用户的反应。
        4. 不要输出 "回复 xxx:" 的前缀，只输出回复的内容部分。
        5. 禁止输出动作描写（如 *点头*），只输出语言。
      `;

      const userPayload = `
        场景：你在QQ空间发了一条说说：“${moment.content}”。
        用户【${currentUser.name}】评论了你：“${userComment}”。
        请回复。
      `;

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || settings.model || 'gemini-3-flash-preview',
          messages: [
             { role: 'system', content: systemInstruction },
             { role: 'user', content: userPayload }
          ],
          temperature: 0.8
        })
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      
      const data = await response.json();
      let replyText = data.choices?.[0]?.message?.content || "";
      
      replyText = replyText.replace(/<think>[\s\S]*?<\/think>/g, '');
      try {
          const jsonMatch = replyText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
              const jsonParsed = JSON.parse(jsonMatch[0]);
              replyText = jsonParsed.reply || jsonParsed.content || jsonParsed.text || JSON.stringify(jsonParsed);
          }
      } catch (e) { }

      replyText = replyText.replace(/^["']|["']$/g, '').trim();
      replyText = replyText.replace(new RegExp(`^回复\\s*${currentUser.name}[:：]?\\s*`, 'i'), '');

      if (!replyText || replyText.length === 0) replyText = "（表情复杂地看了你一眼）";

      const formattedReply = `回复 ${currentUser.name}：${replyText}`;
      
      setMoments(prev => {
        const updated = prev.map(m => 
          m.id === momentId ? {
            ...m,
            comments: [...m.comments, { user: authorName, text: formattedReply }]
          } : m
        );
        saveToCache(updated);
        return updated;
      });

    } catch (error) {
      console.error("AI Reply Generation Failed:", error);
    } finally {
      setReplyingMoments(prev => {
        const next = { ...prev };
        delete next[momentId];
        return next;
      });
    }
  };

  const handleAddComment = (id: string) => {
    if (!commentInput.trim()) return;
    
    const finalCommentText = activeCommentTarget?.user 
      ? `回复 ${activeCommentTarget.user}: ${commentInput}` 
      : commentInput;

    const updated = moments.map(m => 
      m.id === id ? {
        ...m,
        comments: [...m.comments, { user: currentUser.name, text: finalCommentText }]
      } : m
    );
    setMoments(updated);
    saveToCache(updated);
    
    const moment = moments.find(m => m.id === id);
    if (moment && moment.authorName !== currentUser.name) {
       setTimeout(() => {
           generateAIResponseToUserComment(id, finalCommentText);
       }, 1500);
    }

    setCommentInput('');
    setActiveCommentTarget(null);
  };

  const generateAICommentsForUserPost = async (momentId: string, content: string) => {
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) return;
    const { endpoint, apiKey, model } = JSON.parse(configStr);

    try {
      // 1. 准备上下文：不仅包含人设，还包含“最近聊天记录”
      const charData = allCharacters.map(c => {
          const chatHistory = messages[c.id] || [];
          const recentChats = chatHistory.slice(-5).map(m => 
              `${m.sender === 'me' ? 'User' : c.name}: ${m.content}`
          ).join(' | ');

          return { 
              name: c.name, 
              persona: c.persona,
              recent_chat_summary: recentChats || "暂无最近聊天"
          };
      });
      
      const systemPrompt = `
        你现在是空间评论导演。用户发布了动态，请让通讯录里的角色根据【人设】和【最近聊天记录】进行评论。
        
        【重要规则】：
        1. **禁止扮演用户**：你只能生成其他 NPC 角色的评论。**绝对禁止**生成用户本人（${currentUser.name}）的评论。
        2. **必须参考聊天记录**：如果最近和用户聊得很嗨，评论就热情点；如果最近冷战，就冷淡点或者阴阳怪气。
        3. **拒绝机器人味**：评论风格要像朋友圈真实好友。可以互怼、吐槽、约饭、发表情（用文字描述）。
        4. **拒绝舔狗**：严禁所有人都在夸用户（除非人设是舔狗）。要真实！
        5. **角色选择**：从提供的角色列表中选择 2-4 个觉得这条动态有趣的角色进行评论。
6. **关键**：评论人必须是随机生成的同学/专业课老师/网友/NPC名字（如"装饰色彩陆老师", "Momo", "Kiki", "AAA接花间冰心代清"等），**严禁**使用用户的好友列表中的名字（除非是好友之间的互动，但请主要使用随机路人以增加真实感）。
        
        【角色列表】：
        ${JSON.stringify(charData)}

        返回 JSON 数组格式(单行): Array<{ user: string, text: string }>
      `;
      
      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || settings.model || 'gemini-3-flash-preview',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `用户 "${currentUser.name}" 发布了: "${content}"。` }
          ],
          temperature: 0.8
        })
      });

      if (!response.ok) return;
      const data = await response.json();
      const rawOutput = data.choices?.[0]?.message?.content || "[]";
      
      const jsonMatch = rawOutput.match(/\[.*\]/s);
      let aiComments = [];
      try {
          const jsonStr = jsonMatch ? jsonMatch[0] : rawOutput;
          aiComments = JSON.parse(jsonStr);
      } catch (e) {
          console.warn("Parsing AI comments failed, trying cleanup", e);
          const cleanStr = (jsonMatch ? jsonMatch[0] : rawOutput).replace(/[\x00-\x1F]+/g, " ");
          try { aiComments = JSON.parse(cleanStr); } catch (e2) {}
      }
      
      // Filter out any potential user impersonation in comments
      const safeComments = aiComments
        .filter((c: any) => {
            const name = c.user || c.name;
            return name !== 'User' && name !== currentUser.name;
        })
        .map((c: any) => ({
          user: c.user || c.name || "Unknown",
          text: c.text || c.content || "..."
        }));
      
      if (safeComments.length > 0) {
          setMoments(prev => {
            const updated = prev.map(m => 
              m.id === momentId ? {
                ...m,
                comments: [...m.comments, ...safeComments],
                likes: m.likes + Math.floor(Math.random() * 5) + 2
              } : m
            );
            saveToCache(updated);
            return updated;
          });
      }
    } catch (error) {
      console.error("AI Comment Generation Failed:", error);
    }
  };

  const handleUserPost = async () => {
    if (!userPostText.trim() && !postImage) return;
    setIsPosting(true);

    const newMomentId = `user_moment_${Date.now()}`;
    const newUserMoment: Moment = {
      id: newMomentId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      content: userPostText,
      images: postImage ? [postImage] : undefined, // Attach image
      time: '刚刚',
      likes: Math.floor(Math.random() * 5),
      comments: [],
      isLiked: false,
      metadata: { location: postLocation || '我的星球' }
    };

    const updated = [newUserMoment, ...moments];
    setMoments(updated);
    saveToCache(updated);
    addMomentToContext(newUserMoment);

    setUserPostText('');
    setPostImage('');
    setPostLocation('');
    setIsPostModalOpen(false);
    setIsPosting(false);

    // 等待一小会儿，模拟好友看到动态的时间
    setTimeout(() => {
        generateAICommentsForUserPost(newMomentId, newUserMoment.content);
    }, 3000);
  };

  // 图片上传处理
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPostImage(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="absolute inset-0 z-[100] flex flex-col bg-slate-50 animate-in slide-in-from-right duration-400 overflow-hidden">
      <header className="h-24 pt-12 px-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-all">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-sm font-black text-slate-700 tracking-widest uppercase">QQ 空间</h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={generateMoments} 
            disabled={isLoading}
            className="p-2.5 text-indigo-500 bg-indigo-50 rounded-full active:scale-90 transition-all disabled:opacity-50"
          >
            <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => setIsPostModalOpen(true)}
            className="p-2.5 text-white bg-indigo-500 rounded-full shadow-lg shadow-indigo-100 active:scale-90 transition-all"
          >
            <Plus size={20} />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-32">
        <div className="relative h-64 w-full bg-slate-200 group">
          {/* Changed logic: Prioritize cardBg, fallback to gradient if neither cardBg nor chatBg is valid (though default ensures cardBg) */}
          {currentUser.cardBg ? (
            <img src={currentUser.cardBg} className="w-full h-full object-cover" alt="bg" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-300 via-purple-300 to-pink-300" />
          )}
          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
          <div className="absolute bottom-4 right-4 flex items-center gap-3">
             <div className="text-right text-white drop-shadow-md">
                <h3 className="text-lg font-black">{currentUser.name}</h3>
                <p className="text-[10px] opacity-90">{currentUser.sign}</p>
             </div>
             <img src={currentUser.avatar} className="w-20 h-20 rounded-full border-4 border-white shadow-xl" alt="avatar" />
          </div>
        </div>

        <div className="px-4 py-6 space-y-8">
           {/* Moments List */}
           {moments.map(moment => (
             <div key={moment.id} className="flex gap-4 animate-in slide-in-from-bottom-4 duration-500">
                <img src={moment.authorAvatar} className="w-10 h-10 rounded-full bg-slate-200 shrink-0 border border-slate-100" />
                <div className="flex-1 space-y-2 pb-6 border-b border-slate-50">
                   <div className="flex flex-col">
                      <h4 className="text-[13px] font-black text-indigo-900">{moment.authorName}</h4>
                      <span className="text-[10px] text-slate-300">{moment.time} {moment.metadata?.location && `· ${moment.metadata.location}`}</span>
                   </div>
                   
                   <p className="text-[13px] text-slate-700 leading-relaxed font-medium">{moment.content}</p>
                   
                   {/* Image Display */}
                   {moment.images && moment.images.length > 0 && (
                     <div className="mt-2">
                       <img src={moment.images[0]} className="max-w-full h-auto max-h-60 rounded-xl border border-slate-100 shadow-sm object-cover" />
                     </div>
                   )}

                   <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-4">
                         <button 
                           onClick={() => handleLike(moment.id)}
                           className={`flex items-center gap-1 text-[11px] font-bold transition-colors ${moment.isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-slate-600'}`}
                         >
                            <Heart size={14} fill={moment.isLiked ? "currentColor" : "none"} />
                            {moment.likes > 0 && moment.likes}
                         </button>
                         <button 
                           onClick={() => setActiveCommentTarget({ id: moment.id, user: '' })}
                           className="flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-slate-600 transition-colors"
                         >
                            <MessageSquare size={14} />
                            {moment.comments.length > 0 && moment.comments.length}
                         </button>
                      </div>
                   </div>

                   {/* Comments Section */}
                   {(moment.comments.length > 0 || replyingMoments[moment.id]) && (
                      <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 mt-3">
                         {moment.likes > 0 && (
                            <div className="flex items-center gap-1.5 text-[10px] font-black text-indigo-900 border-b border-slate-100 pb-1.5 mb-1.5">
                               <Heart size={10} className="text-slate-400" />
                               <span>{moment.likes} 人觉得很赞</span>
                            </div>
                         )}
                         {moment.comments.map((comment, cIdx) => (
                            <div key={cIdx} className="text-[11px] leading-relaxed flex justify-between items-start group/comment">
                               <div>
                                   <span className="font-black text-indigo-900">{comment.user}: </span>
                                   {/* [修复] 双重保险：如果 text 字段空，尝试读取 content 字段 (兼容旧数据) */}
                                   <span className="text-slate-600">{(comment as any).text || (comment as any).content}</span>
                               </div>
                               
                               {/* [新增] 用户评论的操作按钮 */}
                               {comment.user === currentUser.name && (
                                   <div className="flex items-center gap-2 opacity-0 group-hover/comment:opacity-100 transition-opacity ml-2 shrink-0">
                                       <button 
                                           onClick={(e) => { e.stopPropagation(); generateAIResponseToUserComment(moment.id, (comment as any).text || (comment as any).content); }}
                                           className="text-indigo-400 hover:text-indigo-600 p-0.5 transition-colors"
                                           title="让角色回复"
                                       >
                                           <Sparkles size={12} />
                                       </button>
                                       <button 
                                           onClick={(e) => { e.stopPropagation(); handleDeleteComment(moment.id, cIdx); }}
                                           className="text-slate-300 hover:text-rose-500 p-0.5 transition-colors"
                                           title="删除评论"
                                       >
                                           <Trash2 size={12} />
                                       </button>
                                   </div>
                               )}
                            </div>
                         ))}
                         {replyingMoments[moment.id] && (
                            <div className="text-[10px] text-slate-400 italic animate-pulse pt-1 flex items-center gap-1">
                               <Loader2 size={10} className="animate-spin" />
                               {replyingMoments[moment.id]}
                            </div>
                         )}
                      </div>
                   )}
                </div>
             </div>
           ))}
           
           <div className="py-10 text-center opacity-30">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">End of Timeline</p>
           </div>
        </div>
      </div>

      {/* Comment Input Modal */}
      {activeCommentTarget && (
        <div className="absolute inset-x-0 bottom-0 bg-white p-4 border-t border-slate-100 shadow-xl z-50 animate-in slide-in-from-bottom-2 flex gap-3 items-center">
           <input 
             autoFocus
             value={commentInput}
             onChange={e => setCommentInput(e.target.value)}
             onBlur={() => !commentInput && setActiveCommentTarget(null)}
             onKeyDown={e => e.key === 'Enter' && handleAddComment(activeCommentTarget.id)}
             placeholder={activeCommentTarget.user ? `回复 ${activeCommentTarget.user}...` : "评论..."}
             className="flex-1 bg-slate-50 border-none rounded-full px-4 py-2.5 text-xs outline-none focus:ring-2 ring-indigo-100 transition-all"
           />
           <button 
             onClick={() => handleAddComment(activeCommentTarget.id)}
             disabled={!commentInput.trim()}
             className="p-2.5 bg-indigo-500 text-white rounded-full active:scale-90 transition-all disabled:opacity-50"
           >
             <Send size={16} />
           </button>
        </div>
      )}

      {/* Post Modal - Half-Screen Bottom Sheet Style */}
      {isPostModalOpen && (
        <div 
          className="absolute inset-0 z-[100] bg-black/40 backdrop-blur-sm flex flex-col justify-end animate-in fade-in duration-300"
          onClick={() => setIsPostModalOpen(false)}
        >
           {/* Modal Container - Click propagation stopped */}
           <div 
             className="bg-white w-full h-[65%] rounded-t-[2rem] shadow-2xl flex flex-col animate-in slide-in-from-bottom duration-300 relative"
             onClick={e => e.stopPropagation()}
           >
              {/* Header */}
              <header className="h-16 px-6 flex items-center justify-between shrink-0 border-b border-slate-50">
                 <button 
                   onClick={() => { setIsPostModalOpen(false); setPostImage(''); setPostLocation(''); }} 
                   className="text-base font-medium text-slate-600"
                 >
                   取消
                 </button>
                 <h3 className="text-lg font-bold text-slate-800">发表说说</h3>
                 <button 
                   onClick={handleUserPost}
                   disabled={(!userPostText.trim() && !postImage) || isPosting}
                   className="bg-indigo-500/10 text-indigo-600 px-4 py-1.5 rounded-full text-sm font-bold disabled:opacity-50 hover:bg-indigo-500/20 transition-colors"
                 >
                   {isPosting ? '发送中...' : '发表'}
                 </button>
              </header>
              
              {/* Text Area & Previews */}
              <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                <textarea 
                  autoFocus
                  value={userPostText}
                  onChange={e => setUserPostText(e.target.value)}
                  placeholder="分享新鲜事..."
                  className="w-full h-32 resize-none outline-none text-base placeholder:text-slate-300 leading-relaxed bg-transparent"
                />
                
                {/* Preview Area */}
                <div className="flex flex-col gap-3 mt-4">
                  {postImage && (
                    <div className="relative inline-block w-fit">
                      <img src={postImage} className="h-24 w-auto object-cover rounded-xl border border-slate-100 shadow-sm" />
                      <button onClick={() => setPostImage('')} className="absolute -top-2 -right-2 bg-slate-500 text-white rounded-full p-1 border-2 border-white shadow-sm hover:bg-rose-500 transition-colors">
                        <X size={10} />
                      </button>
                    </div>
                  )}
                  
                  {postLocation && (
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-500 px-3 py-1.5 rounded-full text-xs font-bold border border-indigo-100">
                         <MapPin size={12} /> {postLocation}
                         <button onClick={() => setPostLocation('')} className="ml-1 hover:text-indigo-700"><X size={10} /></button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Toolbar */}
              <div className="h-16 border-t border-slate-50 flex items-center px-6 gap-8 bg-slate-50/50">
                 <label className="p-2 rounded-full hover:bg-slate-100 transition-colors cursor-pointer text-indigo-500 active:scale-90">
                   <ImageIcon size={24} />
                   <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                 </label>
                 
                 <button 
                   onClick={() => setShowLocationInput(true)} 
                   className={`p-2 rounded-full transition-colors active:scale-90 ${postLocation ? 'text-indigo-500' : 'text-slate-400 hover:bg-slate-100 hover:text-rose-400'}`}
                 >
                   <MapPin size={24} />
                 </button>
                 
                 <button className="p-2 rounded-full hover:bg-slate-100 transition-colors text-amber-400 active:scale-90">
                   <MessageSquare size={24} />
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Location Input Modal */}
      {showLocationInput && (
        <div className="absolute inset-0 z-[120] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in">
           <div className="bg-white w-full max-w-[300px] rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 space-y-4">
              <h3 className="text-center font-bold text-slate-800">你在哪里？</h3>
              <input 
                autoFocus
                value={postLocation}
                onChange={e => setPostLocation(e.target.value)}
                placeholder="输入自定义位置..."
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 ring-indigo-100 text-center"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowLocationInput(false)} className="flex-1 py-3 bg-slate-100 text-slate-500 rounded-xl text-xs font-bold">取消</button>
                <button onClick={() => setShowLocationInput(false)} className="flex-1 py-3 bg-indigo-500 text-white rounded-xl text-xs font-bold">确认</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default QQSpace;
