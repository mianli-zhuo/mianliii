
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, 
  RotateCcw, 
  Trash2, 
  Search, 
  ChevronRight, 
  Mail, 
  Inbox, 
  Send, 
  Star, 
  AlertCircle,
  Clock,
  User,
  ShieldCheck,
  Palette,
  MoreHorizontal,
  CornerUpLeft,
  CheckCircle2,
  Loader2,
  Lock
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface Email {
  id: string;
  sender: string;
  senderEmail: string;
  senderAvatar: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  isRead: boolean;
  category: 'school' | 'agent' | 'personal';
  isStarred?: boolean;
  userReply?: string; 
  replyTime?: string;
}

const MessagesApp: React.FC = () => {
  const { settings } = useSettings();
  const [emails, setEmails] = useState<Email[]>(() => {
    const saved = localStorage.getItem('prism_emails_v5');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFolder, setActiveFolder] = useState<'inbox' | 'starred'>('inbox');
  const [replyMode, setReplyMode] = useState(false);
  const [replyText, setReplyText] = useState('');

  // 持久化存储
  useEffect(() => {
    localStorage.setItem('prism_emails_v5', JSON.stringify(emails));
  }, [emails]);

  // AI 邮件生成核心逻辑
  const handleRefresh = async () => {
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) {
      alert('请先在设置页面配置 AI API 接口和令牌');
      return;
    }

    const { endpoint, apiKey, model, temperature } = JSON.parse(configStr);
    setIsRefreshing(true);

    try {
      const systemPrompt = `
        你现在是 Nova OS 的智能邮件网关。请为用户生成 5 封全新的模拟邮件。
        
        【核心逻辑：认知屏障 (Identity Protocol)】
        用户拥有双重身份，邮件内容必须严格遵守：
        1. 校园/社交类邮件 (school/personal)：发件人为 A大教务处、林小鱼、同学等。必须称呼用户为“云眠”。内容关于作业、八卦、艺术。
        2. 特工/秘密类邮件 (agent)：发件人为 S.A.B. 监测中心、特管局、战术补给仓等。必须称呼用户为“骨离”。内容关于异能、监测、任务。
        3. 核心角色邮件：
           - 季衔厌：语气冷酷、命令式、带点疯。
           - 江熠然：语气温柔、松弛、暧昧。
        
        【格式要求】
        返回严格的 JSON 数组格式：
        Array<{
          sender: string,
          senderAvatar: string (可以是 emoji 或指定的头像链接),
          subject: string,
          body: string,
          category: "school" | "agent" | "personal"
        }>
      `;

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || settings.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: "生成 5 封反映我双重生活的最新邮件。确保身份称呼准确无误。" }
          ],
          temperature: temperature ?? 0.8
        })
      });

      if (!response.ok) throw new Error('API 连接失败');
      
      const data = await response.json();
      const rawJson = data.choices[0].message.content;
      const jsonMatch = rawJson.match(/\[.*\]/s);
      const aiEmails = JSON.parse(jsonMatch ? jsonMatch[0] : rawJson);

      const formattedEmails: Email[] = aiEmails.map((mail: any, i: number) => ({
        id: `ai_mail_${Date.now()}_${i}`,
        sender: mail.sender,
        senderEmail: `${mail.category}_node@prism.net`,
        senderAvatar: mail.senderAvatar || '✉️',
        subject: mail.subject,
        preview: mail.body.slice(0, 50) + '...',
        body: mail.body,
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        isRead: false,
        category: mail.category,
        isStarred: false
      }));

      setEmails(prev => {
        const starred = prev.filter(e => e.isStarred);
        // 刷新时：移除所有非星标邮件，仅保留新生成的 + 之前的星标邮件
        return [...formattedEmails, ...starred];
      });

    } catch (e) {
      console.error(e);
      alert('邮件同步失败：无法解析相位信号。请检查 API 配置。');
    } finally {
      setIsRefreshing(false);
    }
  };

  const deleteEmail = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEmails(prev => prev.filter(m => m.id !== id));
    if (selectedEmail?.id === id) setSelectedEmail(null);
  };

  const toggleStar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEmails(prev => prev.map(m => m.id === id ? { ...m, isStarred: !m.isStarred } : m));
    if (selectedEmail?.id === id) {
      setSelectedEmail(prev => prev ? { ...prev, isStarred: !prev.isStarred } : null);
    }
  };

  const handleSendReply = () => {
    if (!replyText.trim() || !selectedEmail) return;
    const now = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    const updatedEmail = { ...selectedEmail, userReply: replyText, replyTime: now };
    setEmails(prev => prev.map(m => m.id === selectedEmail.id ? updatedEmail : m));
    setSelectedEmail(updatedEmail);
    setReplyText('');
    setReplyMode(false);
  };

  const filteredEmails = useMemo(() => {
    if (activeFolder === 'starred') return emails.filter(e => e.isStarred);
    return emails;
  }, [emails, activeFolder]);

  return (
    <div className="flex flex-col h-full bg-[#f2f2f7] overflow-hidden font-sans select-none">
      {/* 列表视图 */}
      <div className={`flex flex-col h-full transition-transform duration-500 ease-out ${selectedEmail ? '-translate-x-full' : 'translate-x-0'}`}>
        <header className="pt-16 px-6 pb-4 bg-[#f2f2f7]/80 backdrop-blur-xl sticky top-0 z-20">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">收件箱</h1>
            <button 
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={`p-2.5 bg-white rounded-full shadow-sm text-indigo-500 active:scale-90 transition-all ${isRefreshing ? 'animate-spin' : ''}`}
            >
              <RotateCcw size={18} />
            </button>
          </div>
          
          <div className="flex bg-slate-200/50 p-1 rounded-xl mb-4">
            <button onClick={() => setActiveFolder('inbox')} className={`flex-1 py-1.5 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all ${activeFolder === 'inbox' ? 'bg-white text-indigo-500 shadow-sm' : 'text-slate-400'}`}>全部</button>
            <button onClick={() => setActiveFolder('starred')} className={`flex-1 py-1.5 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all ${activeFolder === 'starred' ? 'bg-white text-indigo-500 shadow-sm' : 'text-slate-400'}`}>星标收藏 ({emails.filter(e => e.isStarred).length})</button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-2 custom-scrollbar">
          {isRefreshing && emails.length === 0 ? (
            <div className="flex flex-col items-center pt-20 gap-4 opacity-40">
              <Loader2 size={32} className="animate-spin text-indigo-500" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">Intercepting Waves...</p>
            </div>
          ) : filteredEmails.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-20 text-slate-300 gap-4 opacity-50">
              <Inbox size={48} strokeWidth={1} />
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Records Found</p>
            </div>
          ) : (
            filteredEmails.map(mail => (
              <div 
                key={mail.id} 
                onClick={() => { setSelectedEmail(mail); setEmails(prev => prev.map(m => m.id === mail.id ? {...m, isRead: true} : m)); }}
                className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex gap-4 active:scale-[0.98] transition-all group relative overflow-hidden"
              >
                <div className="flex-shrink-0 relative">
                  {mail.senderAvatar.startsWith('http') ? (
                    <img src={mail.senderAvatar} className="w-12 h-12 rounded-2xl object-cover shadow-sm" alt="av" />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center text-xl shadow-sm">{mail.senderAvatar}</div>
                  )}
                  {!mail.isRead && <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm" />}
                  {mail.userReply && <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white shadow-sm flex items-center justify-center"><CornerUpLeft size={10} className="text-white" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-0.5">
                    <h3 className="text-sm font-bold text-slate-800 truncate pr-4">{mail.sender}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold text-slate-300">{mail.time}</span>
                      <ChevronRight size={14} className="text-slate-200" />
                    </div>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-700 truncate mb-1">{mail.subject}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-1 italic">{mail.preview}</p>
                </div>
                <div className="absolute right-0 top-0 bottom-0 flex flex-col items-center justify-center gap-4 pr-3 translate-x-12 group-hover:translate-x-0 transition-transform bg-white/90 backdrop-blur px-2 border-l border-slate-50 shadow-2xl">
                   <button onClick={(e) => toggleStar(mail.id, e)} className={`${mail.isStarred ? 'text-amber-400' : 'text-slate-200'} active:scale-125 transition-all`}>
                      <Star size={16} fill={mail.isStarred ? 'currentColor' : 'none'} />
                   </button>
                   <button onClick={(e) => deleteEmail(mail.id, e)} className="text-slate-200 hover:text-rose-500 active:scale-125 transition-all">
                      <Trash2 size={16} />
                   </button>
                </div>
                {mail.category === 'agent' && <div className="absolute top-2 left-2"><Lock size={8} className="text-indigo-300" /></div>}
              </div>
            ))
          )}
        </div>
      </div>

      {/* 详情视图 */}
      <div className={`absolute inset-0 z-30 bg-white transition-transform duration-500 ease-out flex flex-col ${selectedEmail ? 'translate-x-0' : 'translate-x-full'}`}>
        {selectedEmail && (
          <>
            <header className="h-32 pt-16 px-6 flex items-center justify-between border-b border-slate-50 shrink-0">
              <button onClick={() => { setSelectedEmail(null); setReplyMode(false); }} className="flex items-center gap-1 text-indigo-500 font-bold active:scale-95 transition-all">
                <ChevronLeft size={24} /><span className="text-sm">Mail</span>
              </button>
              <div className="flex gap-4">
                 <button onClick={(e) => toggleStar(selectedEmail.id, e)} className={selectedEmail.isStarred ? 'text-amber-400' : 'text-slate-300'}><Star size={20} fill={selectedEmail.isStarred ? 'currentColor' : 'none'} /></button>
                 <button className="text-slate-300"><MoreHorizontal size={20} /></button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-8 border-b border-slate-50 space-y-6">
                <h1 className="text-2xl font-black text-slate-900 leading-tight tracking-tight">{selectedEmail.subject}</h1>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-xl shadow-inner border border-slate-100 overflow-hidden">
                    {selectedEmail.senderAvatar.startsWith('http') ? <img src={selectedEmail.senderAvatar} className="w-full h-full object-cover" /> : selectedEmail.senderAvatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-bold text-slate-800">{selectedEmail.sender}</p>
                      <span className="text-[10px] text-slate-300 font-bold">{selectedEmail.time}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium italic">{selectedEmail.senderEmail}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                   <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${selectedEmail.category === 'agent' ? 'bg-indigo-50 text-indigo-500' : 'bg-slate-50 text-slate-400'}`}>
                      {selectedEmail.category === 'agent' ? 'S.A.B. ENCRYPTED' : 'STANDARD'}
                   </span>
                </div>
              </div>

              <div className="p-8 pb-12 space-y-8">
                <div className="text-slate-600 leading-[1.8] text-[15px] whitespace-pre-wrap font-medium bg-slate-50/50 p-6 rounded-[2rem]">
                  {selectedEmail.body}
                </div>

                {selectedEmail.userReply && (
                  <div className="animate-in slide-in-from-right-4 duration-500">
                    <div className="flex justify-end items-center gap-2 mb-2">
                       <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">My Response // {selectedEmail.replyTime}</span>
                       <CheckCircle2 size={12} className="text-emerald-500" />
                    </div>
                    <div className="bg-indigo-500 text-white p-6 rounded-[2rem] rounded-tr-none shadow-xl shadow-indigo-100 text-[15px] leading-relaxed font-medium">
                      {selectedEmail.userReply}
                    </div>
                  </div>
                )}
                <div className="pt-8 text-center opacity-10 font-black text-[10px] tracking-[0.5em] uppercase">End of Log</div>
              </div>
            </div>

            <div className={`transition-all duration-300 border-t border-slate-50 bg-white/95 backdrop-blur-xl ${replyMode ? 'h-64' : 'h-24'} p-4 flex flex-col gap-4`}>
              {!replyMode ? (
                <div className="flex gap-4 items-center h-full px-4">
                  <button onClick={() => setReplyMode(true)} className="flex-1 py-4 bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"><CornerUpLeft size={14} /> 回复</button>
                  <button onClick={(e) => deleteEmail(selectedEmail.id, e)} className="p-4 bg-slate-50 text-slate-400 rounded-2xl active:scale-95 transition-all"><Trash2 size={18} /></button>
                </div>
              ) : (
                <div className="flex flex-col h-full gap-4 animate-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-center px-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Drafting: {selectedEmail.sender}</span>
                    <button onClick={() => setReplyMode(false)} className="text-[10px] font-black text-rose-500 uppercase">Discard</button>
                  </div>
                  <textarea autoFocus value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="键入您的回复..." className="flex-1 bg-slate-50 border-none rounded-2xl p-4 text-sm outline-none resize-none font-medium" />
                  <button onClick={handleSendReply} disabled={!replyText.trim()} className="py-4 bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] active:scale-95 disabled:opacity-30"><Send size={14} className="inline mr-2" /> 发送</button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 0px; }`}</style>
    </div>
  );
};

export default MessagesApp;
