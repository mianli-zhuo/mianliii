
import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, Search, Tag, Star, CreditCard, 
  ChevronLeft, Plus, Minus, CheckCircle2, Loader2,
  Package, ShoppingCart, X, MessageCircle, AlertCircle,
  Smartphone, Shirt, Coffee, Home, Lock, Eye, EyeOff, Check,
  RefreshCw, Search as SearchIcon, Share2, Send, Headset
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { UserItem, CartItem, AppID, Contact } from '../types';

interface ShopProduct {
  id: string;
  name: string;
  desc: string;
  price: number;
  rating: number;
  sales: number;
  category: string;
  comments: { user: string; text: string }[];
}

interface ChatMessage {
  role: 'user' | 'agent';
  content: string;
}

// Updated Categories: Removed Digital, kept 3
const CATEGORIES = [
  { id: 'fashion', name: '潮流服饰', icon: <Shirt size={18} />, color: 'text-pink-500 bg-pink-50' },
  { id: 'food', name: '零食百货', icon: <Coffee size={18} />, color: 'text-amber-500 bg-amber-50' },
  { id: 'home', name: '家居生活', icon: <Home size={18} />, color: 'text-emerald-500 bg-emerald-50' },
];

// --- Customer Service Chat Modal ---
const ServiceChatModal: React.FC<{ 
  product: ShopProduct; 
  onClose: () => void; 
}> = ({ product, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { settings } = useSettings();

  // Initial Greeting
  useEffect(() => {
    // Simulated delay for greeting
    const timer = setTimeout(() => {
      setMessages([{
        role: 'agent',
        content: `您好！我是【${product.name}】的专属客服。这款商品现在非常热销哦，有什么我可以帮您的吗？😊`
      }]);
    }, 500);
    return () => clearTimeout(timer);
  }, [product]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);

    try {
      const configStr = localStorage.getItem('nova_ai_config');
      if (!configStr) throw new Error("API Not Configured");
      const { endpoint, apiKey, model } = JSON.parse(configStr);

      const systemPrompt = `
        你现在是淘宝/京东商城的金牌客服。
        正在咨询的商品信息如下：
        【名称】：${product.name}
        【价格】：¥${product.price}
        【描述】：${product.desc}
        
        你的任务：
        1. 热情、专业、有耐心地回答用户问题。
        2. 极力推荐这款商品，强调它的优点（如性价比高、质量好、设计独特）。
        3. 如果用户询问用法，根据商品名称和描述编造合理的使用方式。
        4. 语气要像真人客服（使用“亲”、“哦”、“呢”等语气词，可以用emoji）。
        5. 回复简短一些，不要长篇大论。
      `;

      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role === 'agent' ? 'assistant' : 'user', content: m.content })),
        { role: 'user', content: userMsg }
      ];

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || settings.model,
          messages: apiMessages,
          temperature: 0.7
        })
      });

      if (!response.ok) throw new Error("API Request Failed");
      
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "亲，我这边信号不太好，请稍后再试呢~";
      
      setMessages(prev => [...prev, { role: 'agent', content: reply }]);

    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'agent', content: "亲，人工客服正如火如荼赶来，请稍等片刻~ (API连接失败)" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[8000] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-6 animate-in fade-in">
      <div className="bg-white w-full max-w-[360px] h-[80vh] sm:h-[600px] rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10">
        {/* Header */}
        <header className="h-16 px-6 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 border border-indigo-100">
              <Headset size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800">官方客服</h3>
              <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"/> 在线中
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </header>

        {/* Chat Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 custom-scrollbar">
          {/* Product Snapshot Card in Chat */}
          <div className="bg-white p-3 rounded-2xl border border-slate-100 flex items-center gap-3 shadow-sm mx-4 mb-4">
             <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-300 font-black text-xs shrink-0">商品</div>
             <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-700 truncate">{product.name}</h4>
                <p className="text-xs font-black text-rose-500">¥{product.price}</p>
             </div>
             <button className="text-[10px] text-indigo-500 font-bold border border-indigo-100 px-2 py-1 rounded-lg">发送链接</button>
          </div>

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-xs font-medium leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-indigo-500 text-white rounded-tr-sm shadow-md shadow-indigo-100' 
                  : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm shadow-sm'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-100 flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100 flex items-center gap-2">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="想咨询什么..."
            className="flex-1 bg-slate-50 border-none rounded-full px-4 py-3 text-xs font-medium outline-none focus:ring-2 ring-indigo-100 transition-all text-slate-700"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="p-3 bg-indigo-500 text-white rounded-full shadow-lg active:scale-90 transition-all disabled:opacity-50 disabled:grayscale"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

const ShopApp: React.FC = () => {
  const { walletBalance, addTransaction, addInventoryItem, cart, addToCart, removeFromCart, clearCart, paymentPassword, contacts, setAppNavigation } = useCharacters();
  const { settings } = useSettings();
  
  const [view, setView] = useState<'browse' | 'detail' | 'cart'>('browse');
  const [activeTab, setActiveTab] = useState('fashion');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Persistence: Initialize from localStorage
  const [products, setProducts] = useState<ShopProduct[]>(() => {
    const saved = localStorage.getItem('nova_shop_products_cache');
    return saved ? JSON.parse(saved) : [];
  });

  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ShopProduct | null>(null);
  
  // Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentItems, setPaymentItems] = useState<CartItem[]>([]);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  // Share Modal State
  const [showShareModal, setShowShareModal] = useState(false);
  
  // Customer Service Chat State
  const [showServiceChat, setShowServiceChat] = useState(false);
  
  // Payment Result State
  const [paymentResult, setPaymentResult] = useState<'none' | 'success' | 'fail'>('none');

  // Persistence: Save products on change
  useEffect(() => {
    localStorage.setItem('nova_shop_products_cache', JSON.stringify(products));
  }, [products]);

  // --- AI Product Generation ---
  const fetchProducts = async (category: string, query: string = '') => {
    setLoading(true);
    
    try {
      const configStr = localStorage.getItem('nova_ai_config');
      if (!configStr) {
        throw new Error("API Config Missing");
      }
      const { endpoint, apiKey, model } = JSON.parse(configStr);
      
      let systemContext = "";
      if (query) {
        systemContext = `用户正在搜索关键词：【${query}】。请忽略原有分类，完全根据搜索词生成相关的商品。`;
      } else {
        const catName = CATEGORIES.find(c => c.id === category)?.name || category;
        systemContext = `当前分类：【${catName}】。请生成该分类下的推荐商品。`;
      }

      const prompt = `
        ${systemContext}
        请生成 6 个真实的商品数据。
        
        【要求】：
        1. 价格必须符合真实世界物价（人民币）。
        2. 不需要图片链接。
        3. 描述要吸引人，像淘宝/京东的商品简介。
        4. 为每个商品生成 2 条简短的用户评论。
        5. 返回 JSON 数组格式。

        Format:
        Array<{
          name: string,
          desc: string,
          price: number,
          rating: number (3.5-5.0),
          sales: number,
          comments: Array<{ user: string, text: string }>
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
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7
        })
      });

      if (!response.ok) throw new Error("API Request Failed");

      const data = await response.json();
      const raw = data.choices?.[0]?.message?.content || "[]";
      
      const jsonMatch = raw.match(/\[.*\]/s);
      const items = JSON.parse(jsonMatch ? jsonMatch[0] : raw);

      const formatted: ShopProduct[] = items.map((item: any, i: number) => ({
        id: `prod_${Date.now()}_${i}`,
        name: item.name,
        desc: item.desc,
        price: item.price,
        rating: item.rating,
        sales: item.sales,
        category: query ? 'search' : category, // If searching, mark category as generic or search
        comments: item.comments || []
      }));

      setProducts(formatted);
    } catch (e) {
      console.error(e);
      setProducts(getMockProducts(category, query));
    } finally {
      setLoading(false);
    }
  };

  // Initial load only if empty
  useEffect(() => {
    if (products.length === 0) {
      fetchProducts(activeTab);
    }
  }, []);

  // When tab changes, fetch new products ONLY if not searching
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setSearchQuery(''); // Clear search on tab change
    fetchProducts(tabId, '');
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    fetchProducts(activeTab, searchQuery);
  };

  const handleAddToCart = (product: ShopProduct) => {
    const item: CartItem = {
      id: product.id,
      name: product.name,
      desc: product.desc,
      price: product.price,
      count: 1,
      category: product.category
    };
    addToCart(item);
    alert('已加入购物车');
  };

  const handleShare = (contact: Contact) => {
    if (!selectedProduct) return;
    
    // Navigate to QQ App with product context
    setAppNavigation({
      targetAppId: AppID.QQ,
      data: {
        type: 'share_product',
        product: selectedProduct,
        contactId: contact.id
      }
    });
    setShowShareModal(false);
  };

  const initiatePurchase = (items: CartItem[]) => {
    const total = items.reduce((sum, item) => sum + item.price * item.count, 0);
    setPaymentAmount(total);
    setPaymentItems(items);
    setPasswordInput('');
    setPaymentResult('none');
    setShowPaymentModal(true);
  };

  const confirmPayment = () => {
    setIsProcessingPayment(true);
    
    setTimeout(() => {
      // Check Password
      if (passwordInput !== paymentPassword) {
        setIsProcessingPayment(false);
        setPaymentResult('fail');
        return;
      }
      
      // Check Balance
      if (walletBalance < paymentAmount) {
        setIsProcessingPayment(false);
        setPaymentResult('fail'); 
        return;
      }

      // Success
      addTransaction(-paymentAmount, `购物消费 (${paymentItems.length}件商品)`, 'shopping');
      
      paymentItems.forEach(item => {
        for(let i=0; i<item.count; i++) {
          const newItem: UserItem = {
            id: `item_${Date.now()}_${i}`,
            name: item.name,
            description: item.desc,
            price: item.price,
            image: '', 
            date: new Date().toLocaleString('zh-CN'),
            category: item.category
          };
          addInventoryItem(newItem);
        }
      });

      if (view === 'cart') {
        clearCart();
      }

      setIsProcessingPayment(false);
      setPaymentResult('success');
    }, 1000);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    if (paymentResult === 'success') {
      setView('browse');
      setSelectedProduct(null);
    }
    setPaymentResult('none');
    setPasswordInput('');
  };

  // Mock Fallback
  const getMockProducts = (cat: string, query: string) => {
    const prefix = query ? `"${query}"` : (CATEGORIES.find(c => c.id === cat)?.name || "商品");
    return Array.from({ length: 6 }).map((_, i) => ({
      id: `mock_${cat}_${i}`,
      name: `${prefix} 模拟商品 ${i+1}`,
      desc: '这是一个临时的模拟商品数据，请配置 AI 以获取真实内容。',
      price: Math.floor(Math.random() * 500) + 20,
      rating: 4.8,
      sales: 100 + i * 50,
      category: cat,
      comments: [{user: '路人A', text: '不错不错'}, {user: '买家B', text: '好评！'}]
    }));
  };

  const CartView = () => {
    const total = cart.reduce((sum, item) => sum + item.price * item.count, 0);
    
    return (
      <div className="flex flex-col h-full bg-[#f8fafc] animate-in slide-in-from-right">
        <header className="h-20 pt-8 px-6 flex items-center gap-4 bg-white border-b border-slate-100 shrink-0">
          <button onClick={() => setView('browse')} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-all">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-lg font-black text-slate-800">我的购物车 ({cart.length})</h2>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar pb-32">
          {cart.length === 0 ? (
            <div className="py-20 text-center opacity-40 flex flex-col items-center gap-4 text-slate-400">
              <ShoppingCart size={48} />
              <p className="text-xs font-black uppercase tracking-widest">购物车空空如也</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div className="flex-1 min-w-0 pr-4">
                  <h4 className="text-sm font-black text-slate-800 truncate">{item.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{item.desc}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-sm font-black text-rose-500">¥{item.price}</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500">x{item.count}</span>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                  <X size={18} />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="absolute bottom-0 inset-x-0 p-6 bg-white border-t border-slate-100 shadow-lg z-20">
            <div className="flex justify-between items-end mb-4">
              <span className="text-xs font-bold text-slate-400">合计:</span>
              <span className="text-2xl font-black text-rose-500">¥{total.toFixed(2)}</span>
            </div>
            <button 
              onClick={() => initiatePurchase(cart)}
              className="w-full py-4 bg-rose-500 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-rose-200 active:scale-95 transition-all"
            >
              立即结算 ({cart.length})
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800 font-sans relative overflow-hidden">
      {/* Main Browse View */}
      {view === 'browse' && (
        <>
          <header className="pt-12 px-6 pb-4 bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-rose-500">
                <ShoppingBag size={24} />
                <h1 className="text-xl font-black italic tracking-tighter">淘淘商城</h1>
              </div>
              <div className="flex gap-2">
                <div className="flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-full">
                  <CreditCard size={12} className="text-slate-400" />
                  <span className="text-[10px] font-black text-slate-600">¥{walletBalance.toLocaleString()}</span>
                </div>
                <button onClick={() => setView('cart')} className="relative p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                  <ShoppingCart size={16} className="text-slate-600" />
                  {cart.length > 0 && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />}
                </button>
              </div>
            </div>
            
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <input 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="输入搜索内容..." 
                  className="w-full bg-slate-100 border-none rounded-2xl py-3 pl-10 pr-4 text-xs font-bold outline-none focus:ring-2 ring-rose-200 transition-all text-slate-700 placeholder:text-slate-400"
                />
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              </div>
              <button onClick={handleSearch} className="p-3 bg-rose-500 text-white rounded-2xl active:scale-95 transition-all shadow-md shadow-rose-200">
                <SearchIcon size={18} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
              {CATEGORIES.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => handleTabChange(cat.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 rounded-2xl transition-all border ${activeTab === cat.id && !searchQuery ? `${cat.color} border-transparent shadow-sm scale-[1.02]` : 'bg-white text-slate-400 border-slate-100'}`}
                >
                  <div className={activeTab === cat.id && !searchQuery ? 'scale-110 transition-transform' : ''}>
                    {cat.icon}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider">{cat.name}</span>
                </button>
              ))}
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar pb-24 relative">
            <div className="flex justify-between items-center mb-4 px-2">
              <h3 className="text-sm font-black text-slate-700">{searchQuery ? `搜索: "${searchQuery}"` : '推荐好物'}</h3>
              <button 
                onClick={() => fetchProducts(activeTab, searchQuery)} 
                disabled={loading}
                className="flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-white px-3 py-1.5 rounded-full border border-slate-100 active:scale-95 transition-all"
              >
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> 换一批
              </button>
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center gap-4 text-slate-300">
                <Loader2 size={32} className="animate-spin text-rose-400" />
                <p className="text-xs font-bold uppercase tracking-widest">进货中...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {products.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedProduct(item)}
                    className="bg-white p-5 rounded-[1.8rem] border border-slate-100 shadow-sm active:scale-[0.99] transition-all cursor-pointer group flex flex-col gap-3 hover:border-rose-100"
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="text-sm font-black text-slate-800 leading-tight pr-4">{item.name}</h3>
                      <span className="text-sm font-black text-rose-500 whitespace-nowrap">¥{item.price}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{item.desc}</p>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-[9px] font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg">
                          <Star size={8} fill="currentColor" /> {item.rating}
                        </span>
                        <span className="text-[9px] text-slate-300 font-bold">{item.sales}+ 人付款</span>
                      </div>
                      <span className="text-[9px] font-bold text-rose-400 uppercase tracking-wider">Detail <ChevronLeft size={10} className="inline rotate-180" /></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Cart View */}
      {view === 'cart' && <CartView />}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="absolute inset-0 z-30 bg-white flex flex-col animate-in slide-in-from-right duration-300">
          <header className="h-24 pt-12 px-6 flex items-center justify-between border-b border-slate-100 shrink-0">
            <button onClick={() => setSelectedProduct(null)} className="p-2 -ml-2 text-slate-400 hover:text-slate-600">
              <ChevronLeft size={24} />
            </button>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowServiceChat(true)}
                className="p-2 text-indigo-500 bg-indigo-50 rounded-full hover:bg-indigo-100 active:scale-95 transition-all shadow-sm"
              >
                <MessageCircle size={20} />
              </button>
              <button 
                onClick={() => setShowShareModal(true)} 
                className="p-2 text-slate-400 bg-slate-50 rounded-full hover:bg-slate-100 active:scale-95 transition-all"
              >
                <Share2 size={20} />
              </button>
            </div>
          </header>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pb-32">
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 leading-tight mb-2">{selectedProduct.name}</h1>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-black text-rose-500 tracking-tight">¥{selectedProduct.price}</span>
                  <span className="text-[10px] bg-rose-50 text-rose-500 px-2 py-1 rounded font-bold">新品特惠</span>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100 space-y-2">
                <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                  <Tag size={12} /> 商品简介
                </h3>
                <p className="text-[13px] text-slate-600 leading-relaxed font-medium">
                  {selectedProduct.desc}
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                  <MessageCircle size={12} /> 用户评价 ({selectedProduct.comments.length})
                </h3>
                <div className="space-y-3">
                  {selectedProduct.comments.map((comment, idx) => (
                    <div key={idx} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold text-slate-400">{comment.user}</span>
                        <div className="flex text-amber-400"><Star size={8} fill="currentColor" /><Star size={8} fill="currentColor" /><Star size={8} fill="currentColor" /><Star size={8} fill="currentColor" /><Star size={8} fill="currentColor" /></div>
                      </div>
                      <p className="text-xs text-slate-700">{comment.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 inset-x-0 p-4 bg-white border-t border-slate-100 flex items-center gap-3 pb-8 z-40 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
            <button 
              onClick={() => {
                setSelectedProduct(null); // Close modal
                setView('cart'); // Navigate to cart
              }} 
              className="flex flex-col items-center gap-0.5 text-slate-400 px-3 min-w-[60px] hover:text-slate-600 transition-colors"
            >
              <div className="relative">
                <ShoppingCart size={20} />
                {cart.length > 0 && <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full" />}
              </div>
              <span className="text-[8px] font-bold">购物车</span>
            </button>
            <button 
              onClick={() => handleAddToCart(selectedProduct)}
              className="flex-1 py-3.5 bg-amber-400 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-amber-100 active:scale-95 transition-all"
            >
              加入购物车
            </button>
            <button 
              onClick={() => {
                const item: CartItem = {
                  id: selectedProduct.id, name: selectedProduct.name, desc: selectedProduct.desc,
                  price: selectedProduct.price, count: 1, category: selectedProduct.category
                };
                initiatePurchase([item]);
              }}
              className="flex-1 py-3.5 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-rose-200 active:scale-95 transition-all"
            >
              立即购买
            </button>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-[7000] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-[340px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 animate-in zoom-in-95">
            <header className="flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <Share2 size={18} className="text-indigo-500" /> 分享给...
              </h3>
              <button onClick={() => setShowShareModal(false)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-600"><X size={18}/></button>
            </header>
            
            <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
              {contacts.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">暂无联系人</div>
              ) : (
                contacts.map(contact => (
                  <button 
                    key={contact.id}
                    onClick={() => handleShare(contact)}
                    className="w-full flex items-center gap-4 p-3 hover:bg-slate-50 rounded-2xl transition-all active:scale-95 text-left border border-transparent hover:border-slate-100"
                  >
                    <img src={contact.avatar} className="w-10 h-10 rounded-full border border-slate-100" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-800 truncate">{contact.name}</h4>
                      <p className="text-[10px] text-slate-400 truncate italic">{contact.sign}</p>
                    </div>
                    <Send size={16} className="text-slate-300" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Password Payment Modal & Feedback */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[6000] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-[340px] rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl space-y-6 animate-in slide-in-from-bottom-10">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-800">
                  {paymentResult === 'none' ? '安全支付' : paymentResult === 'success' ? '支付成功' : '支付失败'}
                </h3>
                <p className="text-xs text-slate-400 font-bold">
                  {paymentResult === 'none' ? '请输入6位支付密码' : paymentResult === 'success' ? '商品已送达' : '请检查密码或余额'}
                </p>
              </div>
              {paymentResult === 'none' && (
                <button onClick={closePaymentModal} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-600"><X size={18} /></button>
              )}
            </div>

            {/* Content Body Based on State */}
            {paymentResult === 'none' ? (
              <>
                <div className="text-center py-4 border-b border-slate-50">
                  <span className="text-3xl font-black text-slate-900">¥{paymentAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-center gap-3 my-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={`w-10 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-black transition-all ${passwordInput.length === i ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 bg-slate-50'} ${passwordInput.length > i ? 'text-indigo-600 border-indigo-200' : 'text-transparent'}`}>
                      {passwordInput[i] ? '•' : ''}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'del'].map((key) => {
                    if (key === '') return <div key="empty" />;
                    const isDel = key === 'del';
                    return (
                      <button 
                        key={key}
                        onClick={() => {
                          if (isDel) setPasswordInput(prev => prev.slice(0, -1));
                          else if (passwordInput.length < 6) setPasswordInput(prev => prev + key);
                        }}
                        className={`py-4 rounded-2xl font-black text-lg shadow-sm active:scale-95 transition-all ${isDel ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
                      >
                        {isDel ? <X size={20} className="mx-auto" /> : key}
                      </button>
                    );
                  })}
                </div>

                <button 
                  onClick={confirmPayment}
                  disabled={passwordInput.length !== 6 || isProcessingPayment}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:grayscale"
                >
                  {isProcessingPayment ? <Loader2 className="animate-spin" /> : '确认支付'}
                </button>
              </>
            ) : (
              // Success / Fail Feedback
              <div className="py-6 flex flex-col items-center gap-6 animate-in zoom-in-95">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg ${paymentResult === 'success' ? 'bg-emerald-100 text-emerald-500' : 'bg-rose-100 text-rose-500'}`}>
                  {paymentResult === 'success' ? <CheckCircle2 size={48} /> : <AlertCircle size={48} />}
                </div>
                <div className="text-center space-y-2">
                  <h4 className="text-xl font-black text-slate-800">
                    {paymentResult === 'success' ? '购买成功' : '验证失败'}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium px-8">
                    {paymentResult === 'success' ? '商品已存入记忆库，余额已扣除。' : '密码错误或余额不足，请重试。'}
                  </p>
                </div>
                <button 
                  onClick={paymentResult === 'success' ? closePaymentModal : () => setPaymentResult('none')}
                  className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all ${paymentResult === 'success' ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-slate-100 text-slate-500'}`}
                >
                  {paymentResult === 'success' ? '完成' : '重试'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {showServiceChat && selectedProduct && (
        <ServiceChatModal 
          product={selectedProduct} 
          onClose={() => setShowServiceChat(false)} 
        />
      )}
    </div>
  );
};

export default ShopApp;
