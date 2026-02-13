
import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  Key, 
  RefreshCcw, 
  Eye, 
  EyeOff, 
  Cpu, 
  Save, 
  Loader2, 
  CheckCircle2, 
  Terminal, 
  Activity, 
  Server, 
  Book, 
  Image as ImageIcon, 
  Type, 
  Upload, 
  Check, 
  Globe, 
  Palette, 
  BrainCircuit, 
  Trash2, 
  Sun, 
  Droplets, 
  ScanEye, 
  Snowflake, 
  CloudRain, 
  Flower2, 
  Sparkles, 
  X, 
  Database, 
  Download, 
  FileJson, 
  HardDrive,
  LayoutGrid,
  AppWindow
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { AppID } from '../types';
import { APP_CONFIG, DOCK_APPS } from '../constants';

// NO DEFAULT PRESETS - ONLY FROM API
const SettingsApp: React.FC<{ onNavigate: (id: AppID | null) => void }> = ({ onNavigate }) => {
  const { settings, updateSettings } = useSettings();
  const [view, setView] = useState<'main' | 'ai' | 'world' | 'visual' | 'data'>('main');
  
  // AI Config State
  const [showKey, setShowKey] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [aiConfig, setAiConfig] = useState(() => {
    const saved = localStorage.getItem('nova_ai_config');
    return saved ? JSON.parse(saved) : {
      endpoint: 'https://api.openai.com/v1',
      apiKey: '',
      model: settings.model || '',
      temperature: 0.7,
      systemPrompt: '你是一个高效、专业的手机 AI 助手。'
    };
  });

  const [availableModels, setAvailableModels] = useState<string[]>(() => {
    const saved = localStorage.getItem('nova_available_models');
    // Initialize EMPTY or from previous successful fetch
    return saved ? JSON.parse(saved) : [];
  });

  // World Book State
  const [worldBookContent, setWorldBookContent] = useState(settings.worldBook || '');

  // Icon Customization State
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [tempIconUrl, setTempIconUrl] = useState('');

  // Combine all apps for list
  const ALL_APPS = [...APP_CONFIG, ...DOCK_APPS];

  // Toasts
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // AI Logic
  const fetchModels = async () => {
    if (!aiConfig.apiKey) {
      setToast({ msg: '请输入 API Key 以进行连接', type: 'error' });
      return;
    }
    setIsFetching(true);
    try {
      const response = await fetch(`${aiConfig.endpoint}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${aiConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      const data = await response.json();
      if (data && Array.isArray(data.data)) {
        const modelIds = data.data.map((m: any) => m.id);
        const merged = Array.from(new Set(modelIds)); // Only use fetched models
        setAvailableModels(merged as string[]);
        localStorage.setItem('nova_available_models', JSON.stringify(merged));
        setToast({ msg: `同步成功：获取到 ${merged.length} 个模型`, type: 'success' });
        
        // Auto select first if none selected
        if (!aiConfig.model && merged.length > 0) {
           setAiConfig(prev => ({...prev, model: merged[0] as string}));
        }
      }
    } catch (e) {
      console.error(e);
      setToast({ msg: '同步失败，请检查接口和 Key', type: 'error' });
    } finally {
      setIsFetching(false);
    }
  };

  const saveConfig = () => {
    setIsSaving(true);
    setTimeout(() => {
      localStorage.setItem('nova_ai_config', JSON.stringify(aiConfig));
      updateSettings({ model: aiConfig.model });
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 800);
  };

  // World Book Logic
  const saveWorldBook = () => {
    updateSettings({ worldBook: worldBookContent });
    setToast({ msg: '世界书已更新', type: 'success' });
  };

  // Visual Logic
  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        updateSettings({ wallpaper: ev.target?.result as string });
        setToast({ msg: '壁纸已应用', type: 'success' });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetWallpaper = () => {
    updateSettings({ wallpaper: '', wallpaperOpacity: 1, wallpaperBlur: 0 });
    setToast({ msg: '已恢复默认壁纸', type: 'success' });
  };

  // App Icon Logic
  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setTempIconUrl(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveCustomIcon = () => {
    if (selectedAppId && tempIconUrl) {
      const newIcons = { ...settings.customIcons, [selectedAppId]: tempIconUrl };
      updateSettings({ customIcons: newIcons });
      setToast({ msg: '图标已更新', type: 'success' });
      setTempIconUrl('');
      setSelectedAppId(null);
    }
  };

  const resetCustomIcon = () => {
    if (selectedAppId) {
      const newIcons = { ...settings.customIcons };
      delete newIcons[selectedAppId];
      updateSettings({ customIcons: newIcons });
      setToast({ msg: '已恢复默认图标', type: 'success' });
      setTempIconUrl('');
    }
  };

  // Data Management Logic
  const handleExportData = () => {
    const data: Record<string, string | null> = {};
    // Gather all relevant keys. Using prefix matching is safer for future-proofing.
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (
        key.startsWith('nova_') || 
        key.startsWith('qq_') || 
        key.startsWith('prism_') || 
        key.startsWith('holo_')
      )) {
        data[key] = localStorage.getItem(key);
      }
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const date = new Date().toISOString().split('T')[0];
    link.download = `NovaOS_Backup_${date}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToast({ msg: '数据导出成功', type: 'success' });
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (typeof data !== 'object' || data === null) throw new Error('Invalid JSON');

        // Restore keys
        Object.keys(data).forEach(key => {
          if (data[key] !== null) {
            localStorage.setItem(key, data[key]);
          }
        });

        alert('数据导入成功！系统即将重启以应用更改。');
        window.location.reload();
      } catch (err) {
        console.error(err);
        setToast({ msg: '导入失败：文件格式错误', type: 'error' });
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (confirm('警告：此操作将清空所有聊天记录、角色设定、API配置和自定义图片。\n\n系统将重置为初始状态。确定继续吗？')) {
      // Clear specific keys to avoid clearing non-app data on shared domains
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (
          key.startsWith('nova_') || 
          key.startsWith('qq_') || 
          key.startsWith('prism_') || 
          key.startsWith('holo_')
        )) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      alert('数据已清空，系统将重启。');
      window.location.reload();
    }
  };

  // Views
  if (view === 'ai') {
    return (
      <div className="flex flex-col h-full bg-[#FAFAFA] animate-in slide-in-from-right duration-300 overflow-hidden text-slate-700">
        <header className="h-28 pt-12 px-6 flex items-center gap-4 bg-white shrink-0 border-b border-slate-100">
          <button onClick={() => setView('main')} className="p-3 bg-slate-50 text-slate-400 rounded-2xl active:scale-90 transition-all">
            <ChevronLeft size={20} strokeWidth={3} />
          </button>
          <h1 className="text-lg font-black tracking-tight">AI 服务配置</h1>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar pb-32">
          <div className="bg-white rounded-[2.5rem] shadow-sm p-7 space-y-7 border border-slate-100">
            {/* Endpoint */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                <Server size={14} className="text-indigo-400" /> 接口地址
              </label>
              <input 
                value={aiConfig.endpoint}
                onChange={e => setAiConfig({...aiConfig, endpoint: e.target.value})}
                placeholder="https://api.openai.com/v1"
                className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-100 focus:bg-white rounded-2xl p-4 text-sm outline-none transition-all font-mono"
              />
            </div>

            {/* API Key */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                <Key size={14} className="text-slate-400" /> API Key
              </label>
              <div className="relative">
                <input 
                  type={showKey ? "text" : "password"}
                  value={aiConfig.apiKey}
                  onChange={e => setAiConfig({...aiConfig, apiKey: e.target.value})}
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-100 focus:bg-white rounded-2xl p-4 pr-12 text-sm outline-none transition-all font-mono"
                />
                <button onClick={() => setShowKey(!showKey)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                  {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Model */}
            <div className="space-y-4">
              <div className="flex justify-between items-center pl-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Cpu size={14} className="text-purple-400" /> 模型选择
                </label>
                <button onClick={fetchModels} className="text-[9px] font-black text-indigo-500 uppercase tracking-tighter flex items-center gap-1 active:scale-95 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors">
                  <RefreshCcw size={10} className={isFetching ? 'animate-spin' : ''} /> 同步列表
                </button>
              </div>
              
              <div className="space-y-2">
                <div className="relative">
                  <input 
                    readOnly
                    value={aiConfig.model}
                    placeholder="请先点击同步列表..."
                    className="w-full bg-indigo-50/50 border-2 border-transparent rounded-2xl p-4 text-sm font-bold text-indigo-600 outline-none placeholder:text-indigo-300"
                  />
                  {aiConfig.model && <div className="absolute right-4 top-1/2 -translate-y-1/2"><Check size={16} className="text-indigo-500" /></div>}
                </div>
                
                {availableModels.length > 0 ? (
                  <div className="max-h-40 overflow-y-auto custom-scrollbar border border-slate-50 rounded-2xl p-1 bg-slate-50/30">
                    {availableModels.map(m => (
                      <button 
                        key={m}
                        onClick={() => setAiConfig({...aiConfig, model: m})}
                        className={`w-full text-left px-4 py-3 rounded-xl text-[11px] font-bold transition-all flex items-center justify-between ${aiConfig.model === m ? 'bg-white text-indigo-500 shadow-sm border border-indigo-100' : 'text-slate-400 hover:bg-white hover:text-slate-600'}`}
                      >
                        <span className="truncate">{m}</span>
                        {aiConfig.model === m && <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    暂无模型数据，请点击右上角同步
                  </div>
                )}
              </div>
            </div>

            {/* Temperature */}
            <div className="space-y-4 pt-2">
              <div className="flex justify-between items-end pl-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Activity size={14} className="text-orange-400" /> 随机性: {aiConfig.temperature.toFixed(1)}
                </label>
              </div>
              <input 
                type="range" min="0" max="2" step="0.1"
                value={aiConfig.temperature}
                onChange={e => setAiConfig({...aiConfig, temperature: parseFloat(e.target.value)})}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            {/* Save */}
            <div className="pt-2">
              <button 
                onClick={saveConfig}
                disabled={isSaving}
                className={`w-full py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95 flex items-center justify-center gap-3 ${
                  saveSuccess ? 'bg-green-500 text-white' : 'bg-indigo-600 text-white'
                }`}
              >
                {isSaving ? <Loader2 className="animate-spin" /> : saveSuccess ? <><CheckCircle2 size={20} /> 已保存</> : <><Save size={20} /> 保存配置</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'world') {
    return (
      <div className="flex flex-col h-full bg-[#FAFAFA] animate-in slide-in-from-right duration-300">
        <header className="h-28 pt-12 px-6 flex items-center gap-4 bg-white shrink-0 border-b border-slate-100">
          <button onClick={() => setView('main')} className="p-3 bg-slate-50 text-slate-400 rounded-2xl active:scale-90 transition-all">
            <ChevronLeft size={20} strokeWidth={3} />
          </button>
          <h1 className="text-lg font-black tracking-tight">世界书 (World Book)</h1>
        </header>
        
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          <div className="bg-white flex-1 rounded-[2.5rem] shadow-sm border border-slate-100 p-6 flex flex-col space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                <Book size={14} className="text-emerald-500" /> 全局设定 (AI 必读)
              </label>
              <p className="text-[10px] text-slate-400 leading-relaxed pl-1">
                在此处输入世界观、角色行为逻辑、AI 生成规则等。AI 会在所有应用中强制读取并遵守此设定。
              </p>
            </div>
            <textarea 
              value={worldBookContent}
              onChange={(e) => setWorldBookContent(e.target.value)}
              placeholder="例如：\n1. 世界观：赛博朋克 2077...\n2. 角色逻辑：所有 NPC 必须对其职业保持高度专业...\n3. 规则：禁止生成现代俚语..."
              className="flex-1 w-full bg-slate-50 border-2 border-transparent focus:border-emerald-100 focus:bg-white rounded-2xl p-5 text-xs font-medium leading-relaxed outline-none resize-none custom-scrollbar"
            />
            <button 
              onClick={saveWorldBook}
              className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-emerald-100 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Save size={18} /> 保存设定
            </button>
          </div>
        </div>
        {toast && <div className="fixed top-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-6 py-2 rounded-full shadow-lg text-xs font-bold animate-in fade-in slide-in-from-top-2">{toast.msg}</div>}
      </div>
    );
  }

  if (view === 'visual') {
    return (
      <div className="flex flex-col h-full bg-[#FAFAFA] animate-in slide-in-from-right duration-300">
        <header className="h-28 pt-12 px-6 flex items-center gap-4 bg-white shrink-0 border-b border-slate-100">
          <button onClick={() => setView('main')} className="p-3 bg-slate-50 text-slate-400 rounded-2xl active:scale-90 transition-all">
            <ChevronLeft size={20} strokeWidth={3} />
          </button>
          <h1 className="text-lg font-black tracking-tight">视觉定制</h1>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar pb-32">
          {/* Wallpaper Section */}
          <div className="bg-white rounded-[2.5rem] shadow-sm p-6 space-y-6 border border-slate-100">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
              <ImageIcon size={14} className="text-pink-400" /> 手机壁纸
            </label>
            
            <div className="h-48 w-full bg-slate-100 rounded-[2rem] overflow-hidden border-2 border-slate-200 relative group">
              {settings.wallpaper ? (
                <div 
                  className="w-full h-full bg-cover bg-center transition-all duration-300"
                  style={{ 
                    backgroundImage: `url(${settings.wallpaper})`,
                    opacity: settings.wallpaperOpacity,
                    filter: `blur(${settings.wallpaperBlur}px)`
                  }} 
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-pink-50 to-blue-50 flex items-center justify-center text-slate-300 text-xs font-bold uppercase tracking-widest">Default Gradient</div>
              )}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                 <label className="p-3 bg-white text-indigo-500 rounded-full cursor-pointer shadow-lg active:scale-90 transition-transform">
                    <Upload size={20} />
                    <input type="file" className="hidden" accept="image/*" onChange={handleWallpaperUpload} />
                 </label>
                 {settings.wallpaper && (
                   <button onClick={handleResetWallpaper} className="p-3 bg-white text-rose-500 rounded-full shadow-lg active:scale-90 transition-transform">
                      <Trash2 size={20} />
                   </button>
                 )}
              </div>
            </div>

            {/* Wallpaper Controls */}
            {settings.wallpaper && (
              <div className="space-y-5 px-1 animate-in fade-in">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><Sun size={12}/> 透明度</span>
                    <span>{Math.round(settings.wallpaperOpacity * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.05" 
                    value={settings.wallpaperOpacity} 
                    onChange={e => updateSettings({ wallpaperOpacity: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-pink-400"
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><Droplets size={12}/> 模糊度</span>
                    <span>{settings.wallpaperBlur}px</span>
                  </div>
                  <input 
                    type="range" min="0" max="20" step="1" 
                    value={settings.wallpaperBlur} 
                    onChange={e => updateSettings({ wallpaperBlur: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Screen Effects Section */}
          <div className="bg-white rounded-[2.5rem] shadow-sm p-6 space-y-6 border border-slate-100">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
              <Sparkles size={14} className="text-purple-400" /> 屏幕特效
            </label>
            
            <div className="grid grid-cols-5 gap-2">
              {[
                { id: 'none', label: '无', icon: <X size={16}/> },
                { id: 'snow', label: '飘雪', icon: <Snowflake size={16}/> },
                { id: 'rain', label: '雨滴', icon: <CloudRain size={16}/> },
                { id: 'sakura', label: '樱花', icon: <Flower2 size={16}/> },
                { id: 'fireflies', label: '流萤', icon: <Sparkles size={16}/> }
              ].map(opt => (
                <button 
                  key={opt.id}
                  onClick={() => updateSettings({ screenEffect: opt.id as any })}
                  className={`flex flex-col items-center gap-2 p-2.5 rounded-2xl transition-all active:scale-90 ${settings.screenEffect === opt.id ? 'bg-indigo-500 text-white shadow-lg scale-105' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                >
                  <div className="text-xl">{opt.icon}</div>
                  <span className="text-[9px] font-bold">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Font Section */}
          <div className="bg-white rounded-[2.5rem] shadow-sm p-6 space-y-6 border border-slate-100">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
              <Type size={14} className="text-amber-400" /> 系统字体
            </label>
            
            {/* Font Family Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'sans', name: '默认黑体', family: 'sans-serif' },
                { id: 'serif', name: '优雅宋体', family: 'serif' },
                { id: 'mono', name: '机械等宽', family: 'monospace' },
                { id: 'pixel', name: '复古像素', family: 'Courier New' }
              ].map((f) => (
                <button 
                  key={f.id}
                  onClick={() => updateSettings({ font: f.id as any })}
                  className={`p-4 rounded-2xl border-2 text-left transition-all active:scale-95 ${settings.font === f.id ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-100 bg-slate-50 text-slate-500'}`}
                >
                  <div className="text-xs font-bold mb-1">{f.name}</div>
                  <div className="text-[10px] opacity-60" style={{ fontFamily: f.family }}>ABC abc 123</div>
                </button>
              ))}
            </div>

            {/* Global Font Size Slider */}
            <div className="space-y-3 pt-2 border-t border-slate-50">
              <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <span className="flex items-center gap-2"><ScanEye size={12}/> 全局字号</span>
                <span>{settings.fontSize}px</span>
              </div>
              <input 
                type="range" min="12" max="20" step="1" 
                value={settings.fontSize} 
                onChange={e => updateSettings({ fontSize: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
              <p className="text-[9px] text-slate-300 text-center pt-1">调整后将影响所有应用界面的文字大小</p>
            </div>
          </div>

          {/* App Icon Customization Section */}
          <div className="bg-white rounded-[2.5rem] shadow-sm p-6 space-y-6 border border-slate-100">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-2">
              <AppWindow size={14} className="text-cyan-400" /> 应用图标定制
            </label>
            
            <p className="text-[10px] text-slate-400 pl-1 leading-relaxed">
              选择应用并上传自定义图标。支持所有 13 个系统应用。
            </p>

            <div className="grid grid-cols-4 gap-3">
              {ALL_APPS.map(app => {
                const hasCustom = settings.customIcons?.[app.id];
                const isSelected = selectedAppId === app.id;
                
                return (
                  <button 
                    key={app.id}
                    onClick={() => { setSelectedAppId(app.id); setTempIconUrl(''); }}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all relative border-2 ${isSelected ? 'border-indigo-500 bg-indigo-50 shadow-md' : 'border-transparent bg-slate-50 hover:bg-slate-100'}`}
                  >
                    <div className="w-8 h-8 flex items-center justify-center overflow-hidden rounded-lg">
                      {hasCustom ? (
                        <img src={settings.customIcons[app.id]} className="w-full h-full object-cover" />
                      ) : (
                        <app.icon size={20} className={isSelected ? 'text-indigo-500' : 'text-slate-400'} />
                      )}
                    </div>
                    <span className={`text-[8px] font-bold truncate w-full px-1 text-center ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`}>
                      {app.name}
                    </span>
                    {hasCustom && (
                      <div className="absolute top-1 right-1 w-2 h-2 bg-emerald-400 rounded-full ring-2 ring-white" />
                    )}
                  </button>
                )
              })}
            </div>

            {selectedAppId && (
              <div className="p-4 bg-slate-50 rounded-2xl space-y-4 animate-in slide-in-from-top-2 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">当前选择: {ALL_APPS.find(a => a.id === selectedAppId)?.name}</span>
                  {settings.customIcons?.[selectedAppId] && (
                    <button onClick={resetCustomIcon} className="text-[10px] text-rose-500 font-bold hover:underline flex items-center gap-1">
                      <RefreshCcw size={10} /> 恢复默认
                    </button>
                  )}
                </div>

                <div className="flex gap-4 items-center">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shadow-sm">
                    {tempIconUrl ? (
                      <img src={tempIconUrl} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={24} className="text-slate-300" />
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <label className="flex items-center justify-center gap-2 w-full py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors shadow-sm">
                      <Upload size={14} /> 上传新图标
                      <input type="file" accept="image/*" className="hidden" onChange={handleIconUpload} />
                    </label>
                    <button 
                      onClick={saveCustomIcon}
                      disabled={!tempIconUrl}
                      className="w-full py-2.5 bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                    >
                      确认保存
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
        {toast && <div className="fixed top-10 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-2 rounded-full shadow-lg text-xs font-bold animate-in fade-in slide-in-from-top-2">{toast.msg}</div>}
      </div>
    );
  }

  if (view === 'data') {
    return (
      <div className="flex flex-col h-full bg-[#FAFAFA] animate-in slide-in-from-right duration-300">
        <header className="h-28 pt-12 px-6 flex items-center gap-4 bg-white shrink-0 border-b border-slate-100">
          <button onClick={() => setView('main')} className="p-3 bg-slate-50 text-slate-400 rounded-2xl active:scale-90 transition-all">
            <ChevronLeft size={20} strokeWidth={3} />
          </button>
          <h1 className="text-lg font-black tracking-tight">数据管理</h1>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Export Card */}
          <div className="bg-white rounded-[2.5rem] shadow-sm p-6 space-y-4 border border-slate-100">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Download size={16} className="text-emerald-500" /> 数据备份
              </h3>
              <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                将聊天记录、角色设定、API配置、表情包等所有数据打包导出为 JSON 文件。
              </p>
            </div>
            <button 
              onClick={handleExportData}
              className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-100 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-emerald-600"
            >
              <FileJson size={16} /> 导出数据备份
            </button>
          </div>

          {/* Import Card */}
          <div className="bg-white rounded-[2.5rem] shadow-sm p-6 space-y-4 border border-slate-100">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Upload size={16} className="text-indigo-500" /> 数据恢复
              </h3>
              <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                导入备份文件以恢复数据。注意：这将覆盖当前的所有数据。
              </p>
            </div>
            <label className="w-full py-4 bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-100 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer hover:bg-indigo-600">
              <HardDrive size={16} /> 
              <span>选择备份文件导入</span>
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>
          </div>

          {/* Reset Card */}
          <div className="bg-white rounded-[2.5rem] shadow-sm p-6 space-y-4 border border-rose-100">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-rose-500 flex items-center gap-2">
                <Trash2 size={16} /> 重置系统
              </h3>
              <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                清空所有用户数据，将手机恢复至出厂设置。此操作不可逆。
              </p>
            </div>
            <button 
              onClick={handleClearData}
              className="w-full py-4 bg-white text-rose-500 border border-rose-100 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all hover:bg-rose-50"
            >
              清空所有数据
            </button>
          </div>
        </div>
        
        {toast && <div className="fixed top-10 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-2 rounded-full shadow-lg text-xs font-bold animate-in fade-in slide-in-from-top-2">{toast.msg}</div>}
      </div>
    );
  }

  // Main View
  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] text-slate-700 font-sans overflow-hidden">
      <header className="h-44 pt-20 px-10 flex flex-col justify-end pb-8 bg-white border-b border-slate-100 shrink-0 relative">
        <h1 className="text-4xl font-black tracking-tighter text-slate-800 italic">SYSTEM</h1>
        <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-[0.3em] mt-1">Global Configuration</p>
      </header>

      <div className="flex-1 overflow-y-auto py-8 space-y-6 custom-scrollbar px-6">
        {/* 1. World Book */}
        <div onClick={() => setView('world')} className="bg-white rounded-[2.5rem] p-6 flex items-center gap-5 shadow-sm border border-slate-100 cursor-pointer active:scale-[0.98] transition-all group">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
            <Globe size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-black text-slate-800 tracking-tight">世界书</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">World Lore & AI Rules</p>
          </div>
          <div className="p-2 bg-slate-50 rounded-full text-slate-300 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
            <ChevronLeft size={16} className="rotate-180" />
          </div>
        </div>

        {/* 2. Visuals */}
        <div onClick={() => setView('visual')} className="bg-white rounded-[2.5rem] p-6 flex items-center gap-5 shadow-sm border border-slate-100 cursor-pointer active:scale-[0.98] transition-all group">
          <div className="w-14 h-14 bg-pink-50 text-pink-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
            <Palette size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-black text-slate-800 tracking-tight">视觉定制</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Wallpaper, Icons & Fonts</p>
          </div>
          <div className="p-2 bg-slate-50 rounded-full text-slate-300 group-hover:bg-pink-500 group-hover:text-white transition-colors">
            <ChevronLeft size={16} className="rotate-180" />
          </div>
        </div>

        {/* 3. AI Config */}
        <div onClick={() => setView('ai')} className="bg-white rounded-[2.5rem] p-6 flex items-center gap-5 shadow-sm border border-slate-100 cursor-pointer active:scale-[0.98] transition-all group">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
            <BrainCircuit size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-black text-slate-800 tracking-tight">AI 连接</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">API & Model Settings</p>
          </div>
          <div className="p-2 bg-slate-50 rounded-full text-slate-300 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
            <ChevronLeft size={16} className="rotate-180" />
          </div>
        </div>

        {/* 4. Data Management (New) */}
        <div onClick={() => setView('data')} className="bg-white rounded-[2.5rem] p-6 flex items-center gap-5 shadow-sm border border-slate-100 cursor-pointer active:scale-[0.98] transition-all group">
          <div className="w-14 h-14 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
            <Database size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-black text-slate-800 tracking-tight">数据管理</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Backup & Restore</p>
          </div>
          <div className="p-2 bg-slate-50 rounded-full text-slate-300 group-hover:bg-amber-500 group-hover:text-white transition-colors">
            <ChevronLeft size={16} className="rotate-180" />
          </div>
        </div>

        {/* Footer Signature */}
        <div className="text-center pt-8 pb-4 opacity-30">
          <p className="text-[10px] text-slate-400 font-medium tracking-widest">@眠离-Nova OS</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsApp;
