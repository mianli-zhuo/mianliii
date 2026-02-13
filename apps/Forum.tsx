
import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Heart, Share2, Search, Plus, 
  MoreHorizontal, ChevronLeft, Send, Sparkles, 
  UserPlus, UserCheck, AlertCircle, Loader2, MapPin, 
  Hash, Flame, Zap, X, MessageCircle, Reply, ThumbsUp,
  Palette, RefreshCw, Settings2, Globe, PenTool
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { AppID, Contact } from '../types';

// --- 类型定义 ---

interface ForumUser {
  id: string;
  name: string;
  avatar: string;
  persona: string;
  sign: string;
  isOfficial?: boolean;
}

interface Comment {
  id: string;
  author: ForumUser;
  content: string;
  time: string;
  likes: number;
  isUser?: boolean;
  isLiked?: boolean;
  replyTo?: string; 
}

interface Post {
  id: string;
  author: ForumUser;
  title: string;
  content: string;
  tags: string[];
  location: string;
  time: string;
  likes: number;
  viewCount: number;
  comments: Comment[];
  isLiked?: boolean;
  category: 'RECOMMEND' | 'CAMPUS' | 'TALES';
}

interface PrivateChatSession {
  target: ForumUser;
  history: Array<{ sender: 'me' | 'other', content: string }>;
  status: 'chatting' | 'pending' | 'accepted' | 'rejected';
  rejectionReason?: string;
}

interface ForumConfig {
  name: string;
  context: string;
}

// --- 组件部分 ---

const ForumApp: React.FC = () => {
  const { contacts, currentUser, addContact, setQQNavigation } = useCharacters();
  const { settings } = useSettings();
  
  // 状态管理
  const [activeCategory, setActiveCategory] = useState<'RECOMMEND' | 'CAMPUS' | 'TALES'>('RECOMMEND');
  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const saved = localStorage.getItem('nova_forum_posts_v6'); // Version bumped
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });
  
  // 论坛配置状态
  const [forumConfig, setForumConfig] = useState<ForumConfig>(() => {
    const saved = localStorage.getItem('nova_forum_config');
    return saved ? JSON.parse(saved) : {
      name: '校园论坛',
      context: '某综合性大学，充满青春气息，学生们热衷于讨论八卦、课程和恋爱。偶有校园怪谈流传。'
    };
  });

  // UI 状态
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [viewingUser, setViewingUser] = useState<ForumUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [inputText, setInputText] = useState('');
  const [replyTarget, setReplyTarget] = useState<Comment | null>(null); 
  
  // 发帖 & 配置相关
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // 编辑配置的临时状态
  const [tempConfig, setTempConfig] = useState<ForumConfig>(forumConfig);

  // 私信相关
  const [privateChat, setPrivateChat] = useState<PrivateChatSession | null>(null);
  const [dmInput, setDmInput] = useState('');
  const [isDmSending, setIsDmSending] = useState(false);
  const [isAddingFriend, setIsAddingFriend] = useState(false);

  const commentsEndRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 持久化
  useEffect(() => {
    localStorage.setItem('nova_forum_posts_v6', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('nova_forum_config', JSON.stringify(forumConfig));
  }, [forumConfig]);

  // 自动滚动
  useEffect(() => {
    if (activePost && commentsEndRef.current) {
      commentsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activePost?.comments.length]);

  useEffect(() => {
    if (privateChat && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [privateChat?.history.length]);

  // --- API 核心 ---

  const fetchAI = async (prompt: string, system: string) => {
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) throw new Error("API未配置");
    const { endpoint, apiKey, model, temperature } = JSON.parse(configStr);

    const response = await fetch(`${endpoint}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: model || settings.model,
        messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
        temperature: temperature ?? 0.85
      })
    });
    const data = await response.json();
    return data.choices[0].message.content;
  };

  // --- 1. 帖子生成逻辑 ---
  const refreshFeed = async () => {
    setIsLoading(true);
    try {
      // 动态 Prompt 构建
      const categoryDesc = {
        'RECOMMEND': '热门/综合板块。包含该世界观下最受关注的八卦、新闻、吐槽。',
        'CAMPUS': '内部/圈子板块。如果是学校则是校内事；如果是公司则是职场吐槽；如果是赛博世界则是黑客/街道情报。',
        'TALES': '异闻/怪谈板块。关于该世界观下的传说、秘密、不可名状的目击记录。'
      };

      const systemPrompt = `
        你是一个沉浸式虚拟社区内容生成引擎。
        
        【当前世界观设定】：${forumConfig.context}
        【当前板块】：${activeCategory} (${categoryDesc[activeCategory]})
        
        【重要规则】：
        1. **内容深度适配世界观**：
           - 如果是“社畜”，内容应涉及加班、KPI、摸鱼、职场八卦。
           - 如果是“魔法都市”，内容应涉及魔药涨价、飞毯违章、禁咒泄漏。
           - 如果是“赛博朋克”，内容应涉及义体改装、黑客入侵、大公司剥削。
        2. **人名真实**：符合该世界观的命名风格（如中文名、代号、英文名等，视设定而定）。
        3. **评论丰富**：每条帖子生成 **6-10 条** 评论，评论要有互动感（互怼、玩梗）。
        4. **格式严格**：返回 JSON 数组。
        
        JSON 格式: 
        Array<{ 
          authorName: string, 
          authorPersona: string (简短人设), 
          title: string, 
          content: string, 
          location: string, 
          tags: string[], 
          comments: Array<{authorName: string, content: string}> 
        }>
      `;

      const res = await fetchAI(`生成 3 条帖子。请多生成一些评论，确保内容极度符合【${forumConfig.name}】的设定。`, systemPrompt);
      const jsonMatch = res.match(/\[.*\]/s);
      if (!jsonMatch) throw new Error("格式解析失败");
      
      const newPostsData = JSON.parse(jsonMatch[0]);
      
      const formattedPosts: Post[] = newPostsData.map((p: any, i: number) => ({
        id: `post_${Date.now()}_${i}`,
        author: {
          id: `npc_forum_${Date.now()}_${i}`,
          name: p.authorName,
          avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(p.authorName)}&backgroundColor=e5e7eb`,
          persona: p.authorPersona || '路人',
          sign: '...',
          isOfficial: false
        },
        title: p.title,
        content: p.content,
        tags: p.tags || [],
        location: p.location || '未知定位',
        time: '刚刚',
        likes: Math.floor(Math.random() * 200) + 20,
        viewCount: Math.floor(Math.random() * 5000) + 500,
        comments: (p.comments || []).map((c: any, ci: number) => ({
          id: `cmt_${Date.now()}_${i}_${ci}`,
          author: { 
            id: `commenter_${i}_${ci}`, 
            name: c.authorName, 
            avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${c.authorName}`,
            persona: '路人',
            sign: '...'
          },
          content: c.content,
          time: '刚刚',
          likes: Math.floor(Math.random() * 20)
        })),
        category: activeCategory
      }));

      // 将新帖子放在最前
      setPosts(prev => [...formattedPosts, ...prev]);
    } catch (e) {
      console.error(e);
      alert("信号连接不稳定 (API Error)");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveConfig = () => {
    if (!tempConfig.name.trim() || !tempConfig.context.trim()) return;
    setForumConfig(tempConfig);
    setPosts([]); // 清空旧帖子以适应新设定
    setIsConfigOpen(false);
    // 可选：保存后自动刷新
    setTimeout(() => {
        // 这里不自动调用 refreshFeed 避免过于突兀，让用户手动点击生成
    }, 500);
  };

  // --- 2. 用户发帖与互动 ---
  const handleCreatePost = async () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    setIsPosting(true);

    const newPost: Post = {
      id: `user_post_${Date.now()}`,
      author: { 
        id: currentUser.id, 
        name: currentUser.name, 
        avatar: currentUser.avatar, 
        persona: currentUser.persona, 
        sign: currentUser.sign, 
        isOfficial: true
      },
      title: newPostTitle,
      content: newPostContent,
      tags: ['新人报道'],
      location: '我的定位',
      time: '刚刚',
      likes: 0,
      viewCount: 1,
      comments: [],
      category: activeCategory
    };

    setPosts(prev => [newPost, ...prev]);
    setNewPostTitle('');
    setNewPostContent('');
    setIsPostModalOpen(false);
    setIsPosting(false);

    // 触发 AI 评论互动
    setTimeout(() => generateAICommentsForUser(newPost), 2000);
  };

  const generateAICommentsForUser = async (post: Post) => {
    try {
      const prompt = `用户在【${forumConfig.name}】发帖标题：“${post.title}” 内容：“${post.content}”。请生成 5 条来自不同路人NPC的评论，风格要符合世界观【${forumConfig.context}】。返回 JSON: Array<{name, content}>`;
      const res = await fetchAI(prompt, "你是一个社交媒体模拟器。");
      const commentsData = JSON.parse(res.match(/\[.*\]/s)?.[0] || '[]');
      
      const newComments: Comment[] = commentsData.map((c: any, i: number) => ({
        id: `ai_cmt_${Date.now()}_${i}`,
        author: {
          id: `npc_auto_${Date.now()}_${i}`,
          name: c.name,
          avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${c.name}`,
          persona: '热心网友',
          sign: '...'
        },
        content: c.content,
        time: '刚刚',
        likes: Math.floor(Math.random() * 10)
      }));

      setPosts(prev => prev.map(p => p.id === post.id ? { ...p, comments: [...p.comments, ...newComments], likes: p.likes + Math.floor(Math.random()*20)+5 } : p));
    } catch (e) { console.error("Auto comment failed", e); }
  };

  const handleUserComment = async () => {
    if (!inputText.trim() || !activePost) return;
    setIsCommenting(true);
    
    const content = replyTarget ? `回复 @${replyTarget.author.name} : ${inputText}` : inputText;

    const newComment: Comment = {
      id: `u_cmt_${Date.now()}`,
      author: {
        id: currentUser.id,
        name: currentUser.name,
        avatar: currentUser.avatar,
        persona: currentUser.persona,
        sign: currentUser.sign,
        isOfficial: true
      },
      content: content,
      time: '刚刚',
      likes: 0,
      isUser: true,
      replyTo: replyTarget?.author.name
    };

    const updatedPost = { ...activePost, comments: [...activePost.comments, newComment] };
    setActivePost(updatedPost);
    setPosts(prev => prev.map(p => p.id === activePost.id ? updatedPost : p));
    
    const userText = inputText;
    const targetName = replyTarget ? replyTarget.author.name : activePost.author.name;
    
    setInputText('');
    setReplyTarget(null); 
    
    // AI 回复用户评论
    try {
        const context = `
          世界观：${forumConfig.context}
          帖子标题：${activePost.title}
          帖子内容：${activePost.content}
          楼主：${activePost.author.name}
          用户评论：${userText}
          回复对象：${targetName}
        `;
        const systemPrompt = `
          用户在论坛评论了。
          如果是回复楼主，请扮演楼主(${activePost.author.name})回复。
          如果是回复层主，请扮演层主(${targetName})回复。
          如果被回复的对象是路人，就扮演该路人。
          回复要简短、口语化，符合人设。
          返回 JSON: { "replyAuthor": "角色名", "replyContent": "内容" }
        `;
        const res = await fetchAI(context, systemPrompt);
        const data = JSON.parse(res.match(/\{[\s\S]*\}/)?.[0] || '{}');
        
        if (data.replyContent) {
            const replyComment: Comment = {
                id: `ai_reply_${Date.now()}`,
                author: {
                    id: `npc_r_${Date.now()}`,
                    name: data.replyAuthor || targetName,
                    avatar: `https://api.dicebear.com/7.x/notionists/svg?seed=${data.replyAuthor || targetName}`,
                    persona: '路人',
                    sign: '...'
                },
                content: `回复 @${currentUser.name} : ${data.replyContent}`,
                time: '刚刚',
                likes: 1
            };
            
            setTimeout(() => {
                const finalPost = { ...updatedPost, comments: [...updatedPost.comments, replyComment] };
                setActivePost(finalPost);
                setPosts(prev => prev.map(p => p.id === activePost.id ? finalPost : p));
            }, 1500);
        }
    } catch (e) { console.error(e); } finally { setIsCommenting(false); }
  };

  const toggleLike = (e: React.MouseEvent, post: Post) => {
    e.stopPropagation();
    const isLiked = !post.isLiked;
    const updatedPost = { 
      ...post, 
      isLiked, 
      likes: isLiked ? post.likes + 1 : post.likes - 1 
    };
    
    if (activePost?.id === post.id) setActivePost(updatedPost);
    setPosts(prev => prev.map(p => p.id === post.id ? updatedPost : p));
  };

  const toggleCommentLike = (comment: Comment) => {
    if (!activePost) return;
    const isLiked = !comment.isLiked;
    const updatedComment = { 
      ...comment, 
      isLiked, 
      likes: isLiked ? comment.likes + 1 : comment.likes - 1 
    };
    
    const updatedPost = {
      ...activePost,
      comments: activePost.comments.map(c => c.id === comment.id ? updatedComment : c)
    };

    setActivePost(updatedPost);
    setPosts(prev => prev.map(p => p.id === activePost.id ? updatedPost : p));
  };

  const handleReplyTo = (comment: Comment) => {
    setReplyTarget(comment);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // --- 3. 私信与加好友逻辑 ---
  
  const openPrivateChat = (user: ForumUser) => {
    setPrivateChat({
      target: user,
      history: [], 
      status: 'chatting'
    });
    setViewingUser(null); 
  };

  const sendDM = async () => {
    if (!dmInput.trim() || !privateChat) return;
    setIsDmSending(true);
    
    const userMsg = { sender: 'me' as const, content: dmInput };
    const updatedHistory = [...privateChat.history, userMsg];
    setPrivateChat(prev => prev ? { ...prev, history: updatedHistory } : null);
    const currentInput = dmInput;
    setDmInput('');

    try {
      const sysPrompt = `你现在扮演 ${privateChat.target.name}。${privateChat.target.persona}。
      世界观背景：${forumConfig.context}。
      用户（${currentUser.name}）正在给你发论坛私信。
      请根据人设回复，字数控制在 30 字以内。`;
      
      const aiReplyText = await fetchAI(`用户说：${currentInput}`, sysPrompt);
      const aiMsg = { sender: 'other' as const, content: aiReplyText };
      
      setPrivateChat(prev => prev ? { ...prev, history: [...updatedHistory, aiMsg] } : null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDmSending(false);
    }
  };

  const handleFriendRequest = async () => {
    if (!privateChat) return;
    setIsAddingFriend(true);

    try {
      const chatContext = privateChat.history.map(m => `${m.sender === 'me' ? '我' : 'TA'}: ${m.content}`).join('\n');
      
      const decisionPrompt = `
        基于以下聊天记录，判断角色【${privateChat.target.name}】是否愿意添加用户为好友？
        聊天记录：
        ${chatContext}

        规则：
        1. 如果聊得投机或用户表现友善，通过。
        2. 如果聊天太短、尴尬或被冒犯，拒绝。
        
        如果同意，请根据以下【核心原则】和【世界观：${forumConfig.context}】生成详细人物档案 JSON。
        
        ## 核心原则（必须严格执行）：
        1. **拒绝功能化**：角色有自己的生活。
        2. **过去优先**：设计创伤/遗憾/秘密。
        3. **欲望驱动**：无法满足的渴望。
        4. **矛盾体**：相反特质。

        返回 JSON 格式：
        {
          "accepted": boolean,
          "rejectionReason": "string (如果不通过)",
          "profile": {
             "name": "${privateChat.target.name}",
             "ageAppearance": "string",
             "firstImpression": "string",
             "backstory": "string (叙事段落)",
             "currentStruggle": "string",
             "behaviorPattern": "string (描述)",
             "voiceSample": "string (示例对话)",
             "hiddenArc": "string (秘密)",
             "personaSummary": "string (用于系统 Prompt 的简短总结)",
             "sign": "string (个性签名)"
          }
        }
      `;

      const res = await fetchAI(chatContext, decisionPrompt);
      const jsonMatch = res.match(/\{[\s\S]*\}/);
      const result = JSON.parse(jsonMatch ? jsonMatch[0] : "{}");

      if (result.accepted) {
        // 添加好友
        const newContact: Contact = {
          id: privateChat.target.id,
          name: result.profile.name,
          avatar: privateChat.target.avatar,
          defaultAvatar: privateChat.target.avatar,
          sign: result.profile.sign || "新朋友",
          persona: `【核心档案】${result.profile.ageAppearance}。${result.profile.firstImpression}\n【破碎的过去】${result.profile.backstory}\n【当下的困境】${result.profile.currentStruggle}\n【隐藏剧本】${result.profile.hiddenArc}`,
          systemPrompt: `你扮演${result.profile.name}。${result.profile.personaSummary}。行为逻辑：${result.profile.behaviorPattern}。对话风格参考：${result.profile.voiceSample}。`,
          replyStyle: 'normal',
          isFriend: true,
          bubbleStyle: 'default',
          chatBg: 'classic',
          memoryList: []
        };
        addContact(newContact);
        setPrivateChat(prev => prev ? { ...prev, status: 'accepted' } : null);
      } else {
        setPrivateChat(prev => prev ? { ...prev, status: 'rejected', rejectionReason: result.rejectionReason || "对方觉得你们还不熟。" } : null);
      }

    } catch (e) {
      console.error(e);
      alert('请求超时，对方暂时没有回应。');
    } finally {
      setIsAddingFriend(false);
    }
  };

  const jumpToQQ = (targetId: string) => {
    setPrivateChat(null);
    setQQNavigation({ view: 'chat', activeChatId: targetId });
  };

  // --- 辅助逻辑 ---
  const filteredPosts = posts.filter(p => p.category === activeCategory);

  // --- 渲染部分 ---

  const renderConfigModal = () => (
    <div className="fixed inset-0 z-[8000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-[340px] rounded-[2.5rem] p-8 shadow-2xl space-y-6">
        <header className="flex justify-between items-center">
          <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Globe size={20} className="text-indigo-500" /> 世界观重构
          </h3>
          <button onClick={() => setIsConfigOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full"><X size={20}/></button>
        </header>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">APP 名称 (Name)</label>
            <input 
              value={tempConfig.name}
              onChange={e => setTempConfig({...tempConfig, name: e.target.value})}
              placeholder="例如：赛博网络、魔法公告板..."
              className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 ring-indigo-100 transition-all"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
              <PenTool size={10} /> 核心设定 (World Context)
            </label>
            <textarea 
              value={tempConfig.context}
              onChange={e => setTempConfig({...tempConfig, context: e.target.value})}
              rows={5}
              placeholder="描述这个论坛背后的世界。例如：'一座终年下雨的赛博朋克城市，巨型企业垄断了一切...' 或者 '一所只有魔法师才能进入的精英学院...'"
              className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 outline-none resize-none focus:ring-2 ring-indigo-100 transition-all leading-relaxed"
            />
          </div>
        </div>

        <button 
          onClick={handleSaveConfig}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all"
        >
          保存并重置板块
        </button>
        <p className="text-[10px] text-slate-400 text-center px-4">
          注意：修改设定将清空当前所有帖子，并基于新世界观重新生成内容。
        </p>
      </div>
    </div>
  );

  const renderPrivateChatModal = () => {
    if (!privateChat) return null;
    return (
      <div className="fixed inset-0 z-[7000] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
        <div className="bg-white w-full max-w-[360px] h-[600px] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden relative border border-slate-100">
          {/* Header */}
          <div className="h-20 pt-6 px-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <img src={privateChat.target.avatar} className="w-10 h-10 rounded-full border border-slate-200" />
              <div>
                <h3 className="font-bold text-slate-800 text-sm">{privateChat.target.name}</h3>
                <p className="text-[10px] text-slate-400">私信中</p>
              </div>
            </div>
            <button onClick={() => setPrivateChat(null)} className="p-2 bg-slate-200 rounded-full text-slate-500 hover:bg-rose-50 hover:text-rose-500"><X size={18}/></button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f8fafc]">
            {privateChat.history.length === 0 && (
              <div className="text-center py-10 text-slate-400 text-xs">
                <p>打个招呼吧，试着了解 TA 的故事。</p>
              </div>
            )}
            {privateChat.history.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs font-medium leading-relaxed ${msg.sender === 'me' ? 'bg-indigo-500 text-white rounded-tr-sm' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm shadow-sm'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            
            {/* Status Messages */}
            {privateChat.status === 'accepted' && (
              <div className="my-4 mx-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-center space-y-2 animate-in zoom-in">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto"><UserCheck size={20}/></div>
                <p className="text-xs font-bold text-emerald-700">你们已成为好友</p>
                <button onClick={() => jumpToQQ(privateChat.target.id)} className="text-[10px] text-emerald-600 underline">点击跳转 QQ 聊天</button>
              </div>
            )}
            {privateChat.status === 'rejected' && (
              <div className="my-4 mx-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-center space-y-1 animate-in zoom-in">
                <p className="text-xs font-bold text-rose-700">好友申请被拒绝</p>
                <p className="text-[10px] text-rose-500">{privateChat.rejectionReason}</p>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Footer */}
          {privateChat.status === 'chatting' && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-3">
              {privateChat.history.filter(m => m.sender === 'other').length > 0 && (
                <button 
                  onClick={handleFriendRequest} 
                  disabled={isAddingFriend}
                  className="w-full py-2 bg-slate-50 text-slate-500 rounded-xl text-xs font-bold border border-slate-200 hover:bg-indigo-50 hover:text-indigo-500 hover:border-indigo-100 transition-all flex items-center justify-center gap-2"
                >
                  {isAddingFriend ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                  申请添加好友
                </button>
              )}
              <div className="flex gap-2 items-center">
                <input 
                  value={dmInput}
                  onChange={e => setDmInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendDM()}
                  placeholder="发送私信..."
                  className="flex-1 bg-slate-100 border-none rounded-full px-4 py-2.5 text-xs outline-none focus:ring-2 ring-indigo-100 text-slate-800"
                />
                <button 
                  onClick={sendDM} 
                  disabled={isDmSending || !dmInput.trim()}
                  className="w-9 h-9 bg-indigo-600 text-white rounded-full flex items-center justify-center active:scale-90 transition-all disabled:opacity-50"
                >
                  {isDmSending ? <Loader2 size={14} className="animate-spin"/> : <Send size={14}/>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderUserModal = () => {
    if (!viewingUser) return null;
    const isAlreadyFriend = contacts.some(c => c.name === viewingUser.name);
    const isMe = viewingUser.id === currentUser.id;

    return (
      <div className="fixed inset-0 z-[6000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in">
        <div className="bg-white border border-slate-200 w-full max-w-[320px] rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
          <button onClick={() => setViewingUser(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={20}/></button>
          
          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
              <img src={viewingUser.avatar} className="w-full h-full rounded-full object-cover border-4 border-white" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-slate-800 flex items-center justify-center gap-2">
                {viewingUser.name}
                {isAlreadyFriend && <UserCheck size={16} className="text-emerald-500" />}
              </h3>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2 px-4 italic">"{viewingUser.sign}"</p>
            </div>
            
            <div className="w-full h-[1px] bg-slate-100 my-4" />

            {!isMe && (
              <div className="w-full space-y-3">
                {isAlreadyFriend ? (
                  <button className="w-full py-3.5 bg-emerald-50 text-emerald-600 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-default border border-emerald-100">
                    <UserCheck size={18} /> 已是好友
                  </button>
                ) : (
                  <>
                    <button 
                      onClick={() => openPrivateChat(viewingUser)}
                      className="w-full py-3.5 bg-indigo-600 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 active:scale-95 shadow-lg transition-all shadow-indigo-100"
                    >
                      <MessageCircle size={18} /> 发送私信
                    </button>
                    <p className="text-[10px] text-slate-400 text-center">深入交流后可申请添加好友</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // --- 发帖 Modal ---
  const renderPostModal = () => (
    <div className="fixed inset-0 z-[5000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-[340px] rounded-[2.5rem] p-6 shadow-2xl relative">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-black text-slate-800">发布新帖</h3>
          <button onClick={() => setIsPostModalOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-400"><X size={18}/></button>
        </div>
        <div className="space-y-4">
          <input 
            value={newPostTitle}
            onChange={e => setNewPostTitle(e.target.value)}
            placeholder="标题..."
            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-indigo-500 transition-colors text-slate-800"
          />
          <textarea 
            value={newPostContent}
            onChange={e => setNewPostContent(e.target.value)}
            placeholder="分享你的故事..."
            rows={5}
            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-medium outline-none resize-none focus:border-indigo-500 transition-colors text-slate-800"
          />
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center gap-1"><MapPin size={12}/> {activeCategory} 版块</span>
          </div>
          <button 
            onClick={handleCreatePost}
            disabled={isPosting || !newPostTitle || !newPostContent}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {isPosting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            立即发布
          </button>
        </div>
      </div>
    </div>
  );

  // --- 详情页 ---
  if (activePost) {
    return (
      <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800 relative animate-in slide-in-from-right duration-300">
        {renderUserModal()}
        {renderPrivateChatModal()}
        {/* Header - White Solid Background */}
        <header className="h-20 pt-8 px-4 flex items-center justify-between bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
          <button onClick={() => setActivePost(null)} className="p-2 text-slate-500 hover:text-slate-800 transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div className="flex items-center gap-3">
            <img src={activePost.author.avatar} className="w-8 h-8 rounded-full cursor-pointer border border-slate-100" onClick={() => setViewingUser(activePost.author)} />
            <span className="text-sm font-bold text-slate-800 truncate max-w-[120px]">{activePost.author.name}</span>
            <button className="px-3 py-1 bg-indigo-50 text-indigo-500 text-[10px] font-bold rounded-full border border-indigo-100">
              楼主
            </button>
          </div>
          <button className="p-2 text-slate-400"><MoreHorizontal size={20} /></button>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
          <div className="p-6 space-y-6 border-b border-slate-100 pb-8">
            <h1 className="text-xl font-bold text-slate-900 leading-relaxed">{activePost.title}</h1>
            <div className="flex flex-wrap gap-2">
              {activePost.tags.map(t => (
                <span key={t} className="text-[10px] text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md font-medium">#{t}</span>
              ))}
            </div>
            <p className="text-sm text-slate-600 leading-7 whitespace-pre-wrap font-sans">{activePost.content}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-4">
              <span className="flex items-center gap-1"><MapPin size={10} /> {activePost.location}</span>
              <span className="flex items-center gap-4">
                <span>浏览 {activePost.viewCount}</span>
                <span>{activePost.time}</span>
              </span>
            </div>
          </div>

          {/* Comments */}
          <div className="p-6 pb-32 bg-slate-50 min-h-screen">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold text-slate-700">全部评论 ({activePost.comments.length})</h3>
            </div>
            <div className="space-y-4">
              {activePost.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3 group bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                  <img 
                    src={comment.author.avatar} 
                    onClick={() => setViewingUser(comment.author)}
                    className="w-9 h-9 rounded-full mt-1 cursor-pointer border border-slate-100 shrink-0" 
                  />
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${comment.author.isOfficial ? 'text-emerald-500' : 'text-slate-600'}`}>
                          {comment.author.name}
                        </span>
                        {comment.author.name === activePost.author.name && (
                          <span className="text-[8px] bg-indigo-500 text-white px-1.5 py-0.5 rounded">楼主</span>
                        )}
                      </div>
                      <button onClick={() => toggleCommentLike(comment)} className="flex items-center gap-1 text-slate-400 text-[10px] hover:text-rose-500 transition-colors">
                        <ThumbsUp size={12} fill={comment.isLiked ? "currentColor" : "none"} className={comment.isLiked ? "text-rose-500" : ""} /> {comment.likes}
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-slate-400">{comment.time}</span>
                      <button 
                        onClick={() => handleReplyTo(comment)} 
                        className="text-[10px] text-slate-500 font-bold flex items-center gap-1 hover:text-indigo-500 transition-colors bg-slate-50 px-2 py-1 rounded-full"
                      >
                        <Reply size={12} /> 回复
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={commentsEndRef} />
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-white border-t border-slate-100 p-3 pb-6 flex items-center gap-3 z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
          <div className="flex-1 bg-slate-100 rounded-full px-4 py-2.5 flex items-center gap-2 border border-transparent focus-within:border-indigo-500/50 transition-colors focus-within:bg-white focus-within:shadow-sm">
            <input 
              ref={inputRef}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleUserComment()}
              placeholder={replyTarget ? `回复 @${replyTarget.author.name}:` : "说点好听的..."} 
              className="bg-transparent border-none outline-none text-xs text-slate-800 placeholder:text-slate-400 flex-1 font-medium"
            />
            {replyTarget && (
              <button onClick={() => setReplyTarget(null)} className="text-slate-400 hover:text-slate-600 bg-slate-200 rounded-full p-0.5">
                <X size={12} />
              </button>
            )}
          </div>
          <button 
            onClick={handleUserComment}
            disabled={!inputText.trim() || isCommenting}
            className={`p-2.5 rounded-full shadow-lg transition-all active:scale-90 ${inputText.trim() ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-300'}`}
          >
            {isCommenting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
          <div className="flex items-center gap-3 px-2 text-slate-400">
            <div className="flex flex-col items-center cursor-pointer hover:text-rose-500 transition-colors" onClick={(e) => activePost && toggleLike(e, activePost)}>
              <Heart size={20} fill={activePost.isLiked ? "#f43f5e" : "none"} className={activePost.isLiked ? "text-rose-500" : ""} />
              <span className="text-[8px]">{activePost.likes}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. 首页信息流
  return (
    <div className="flex flex-col h-full bg-[#f8fafc] font-sans relative overflow-hidden text-slate-800">
      {renderUserModal()}
      {renderPrivateChatModal()}
      {isPostModalOpen && renderPostModal()}
      {isConfigOpen && renderConfigModal()}
      
      {/* Header - Solid & Beautiful - Updated Layout */}
      <header className="pt-12 pb-0 px-6 bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-500 w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <Hash size={20} strokeWidth={3} />
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-wider italic">{forumConfig.name}</h1>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => { setTempConfig(forumConfig); setIsConfigOpen(true); }} 
              className="p-2 bg-slate-100 rounded-full text-indigo-500 hover:bg-indigo-50 transition-all border border-slate-200 flex items-center gap-1.5 active:scale-95"
            >
              <Settings2 size={18} />
            </button>
            <button 
              onClick={refreshFeed} 
              className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-indigo-50 hover:text-indigo-500 active:scale-90 transition-all border border-slate-200"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
            </button>
          </div>
        </div>
        <div className="flex gap-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest pb-2">
          {(['RECOMMEND', 'CAMPUS', 'TALES'] as const).map(tab => (
            <span 
              key={tab}
              onClick={() => setActiveCategory(tab)}
              className={`cursor-pointer transition-colors pb-2 px-1 ${activeCategory === tab ? 'text-indigo-600 border-b-2 border-indigo-600' : 'hover:text-slate-600 border-b-2 border-transparent'}`}
            >
              {tab === 'RECOMMEND' ? '推荐' : tab === 'CAMPUS' ? '内部' : '异闻'}
            </span>
          ))}
        </div>
      </header>

      {/* Feed List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar pb-24">
        {filteredPosts.length === 0 && !isLoading && (
          <div className="py-20 text-center opacity-40 flex flex-col items-center gap-4 text-slate-400">
            <Zap size={48} />
            <p className="text-xs font-black uppercase tracking-widest">该板块暂无内容</p>
            <button onClick={refreshFeed} className="text-indigo-500 underline text-xs">生成内容</button>
          </div>
        )}

        {filteredPosts.map(post => (
          <div 
            key={post.id} 
            onClick={() => setActivePost(post)}
            className="bg-white border border-slate-100 p-5 rounded-[1.5rem] active:scale-[0.99] transition-all cursor-pointer shadow-sm hover:shadow-md hover:border-indigo-100 group"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div 
                  className="relative cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); setViewingUser(post.author); }}
                >
                  <img src={post.author.avatar} className="w-10 h-10 rounded-full object-cover border border-slate-100" />
                  {post.author.isOfficial && <div className="absolute -bottom-1 -right-1 bg-indigo-500 text-[6px] text-white px-1 rounded-sm">ME</div>}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{post.author.name}</h4>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    {post.time} · {post.location}
                  </p>
                </div>
              </div>
              <button className="text-slate-300 hover:text-slate-500"><MoreHorizontal size={16} /></button>
            </div>

            {/* Body */}
            <h3 className="text-base font-bold text-slate-900 mb-2 leading-tight group-hover:text-indigo-600 transition-colors">{post.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-4 font-normal">
              {post.content}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-50">
              <div className="flex gap-2">
                {post.tags.slice(0, 2).map(t => (
                  <span key={t} className="text-[9px] text-indigo-500 bg-indigo-50 px-2 py-1 rounded-md font-medium">#{t}</span>
                ))}
              </div>
              <div className="flex items-center gap-5 text-slate-400 text-xs">
                <span className="flex items-center gap-1.5"><Heart size={14} className={post.isLiked ? "text-rose-500 fill-rose-500" : ""} /> {post.likes}</span>
                <span className="flex items-center gap-1.5"><MessageSquare size={14} /> {post.comments.length}</span>
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex flex-col gap-4 p-4">
             {[1,2].map(i => (
               <div key={i} className="h-40 bg-white rounded-[1.5rem] animate-pulse border border-slate-100" />
             ))}
          </div>
        )}
        
        <div className="h-10" />
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={() => setIsPostModalOpen(true)}
        className="absolute bottom-8 right-6 w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-indigo-200 hover:scale-110 active:scale-95 transition-all z-20 border-4 border-white"
      >
        <Plus size={28} />
      </button>
    </div>
  );
};

export default ForumApp;
