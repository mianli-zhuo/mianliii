
import React, { useMemo, useState } from 'react';
import { useCharacters } from '../context/CharacterContext';
import { 
  Wallet, 
  TrendingUp, 
  ArrowDownLeft, 
  ArrowUpRight, 
  CreditCard, 
  Clock, 
  Search,
  ShoppingCart,
  MapPin,
  Swords,
  ShieldCheck,
  Activity,
  Lock,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  ChevronLeft
} from 'lucide-react';

const WalletApp: React.FC = () => {
  const { walletBalance, transactions, paymentPassword, setPaymentPassword } = useCharacters();
  const [view, setView] = useState<'main' | 'security'>('main');
  
  // Security View State
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [firstInput, setFirstInput] = useState('');
  const [secondInput, setSecondInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Categorize transactions for stats (optional visual flair)
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach(t => {
      if (t.amount > 0) income += t.amount;
      else expense += Math.abs(t.amount);
    });
    return { income, expense };
  }, [transactions]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'exploration': return <MapPin size={16} />;
      case 'bounty': return <Swords size={16} />;
      case 'shopping': return <ShoppingCart size={16} />;
      case 'system': return <ShieldCheck size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'exploration': return 'bg-emerald-100 text-emerald-600';
      case 'bounty': return 'bg-rose-100 text-rose-600';
      case 'shopping': return 'bg-orange-100 text-orange-600';
      case 'system': return 'bg-indigo-100 text-indigo-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const handleNextStep = () => {
    if (firstInput.length !== 6 || !/^\d+$/.test(firstInput)) {
      setErrorMsg("请输入6位纯数字密码");
      return;
    }
    setErrorMsg('');
    setStep('confirm');
  };

  const handleConfirm = () => {
    if (secondInput !== firstInput) {
      setErrorMsg("两次输入的密码不一致");
      setSecondInput('');
      return;
    }
    setErrorMsg('');
    setPaymentPassword(firstInput);
    setSaveSuccess(true);
    
    // Auto return after success
    setTimeout(() => {
      setSaveSuccess(false);
      setFirstInput('');
      setSecondInput('');
      setStep('enter');
      setView('main');
    }, 2000);
  };

  const resetSecurity = () => {
    setFirstInput('');
    setSecondInput('');
    setStep('enter');
    setErrorMsg('');
    setView('main');
  };

  if (view === 'security') {
    return (
      <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800 font-sans relative overflow-hidden animate-in slide-in-from-right">
        <header className="pt-12 px-6 pb-4 bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm flex items-center gap-3">
          <button onClick={resetSecurity} className="p-2 bg-slate-50 rounded-full text-slate-500 hover:text-slate-800">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-lg font-black tracking-tight">支付安全设置</h1>
        </header>
        
        {saveSuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 animate-in zoom-in-95">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-2">设置成功</h2>
            <p className="text-sm text-slate-400">您的支付密码已更新</p>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6 text-center">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <Lock size={32} />
              </div>
              
              <div className="space-y-1">
                <h2 className="text-xl font-black text-slate-800">
                  {step === 'enter' ? '设置支付密码' : '确认支付密码'}
                </h2>
                <p className="text-xs text-slate-400 font-medium">
                  {step === 'enter' ? '请输入新的6位数字密码' : '请再次输入以确认'}
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={step === 'enter' ? firstInput : secondInput}
                    onChange={(e) => {
                      const val = e.target.value.slice(0, 6);
                      if (step === 'enter') setFirstInput(val);
                      else setSecondInput(val);
                      setErrorMsg('');
                    }}
                    placeholder="------"
                    className="w-full bg-slate-50 border-none rounded-2xl py-5 px-6 text-center text-3xl font-mono tracking-[0.5em] outline-none focus:ring-2 ring-indigo-100 transition-all text-slate-800 placeholder:text-slate-300"
                    maxLength={6}
                    autoFocus
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 p-2 hover:text-slate-600 w-10 h-10 flex items-center justify-center"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errorMsg && <p className="text-xs text-rose-500 font-bold animate-pulse">{errorMsg}</p>}
              </div>

              {step === 'enter' ? (
                <button 
                  onClick={handleNextStep}
                  disabled={firstInput.length !== 6}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  下一步
                </button>
              ) : (
                <div className="flex gap-3">
                  <button 
                    onClick={() => { setStep('enter'); setSecondInput(''); setErrorMsg(''); }}
                    className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-sm uppercase tracking-widest active:scale-95 transition-all"
                  >
                    返回
                  </button>
                  <button 
                    onClick={handleConfirm}
                    disabled={secondInput.length !== 6}
                    className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                  >
                    确认
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] text-slate-800 font-sans relative overflow-hidden">
      {/* Header / Balance Card */}
      <header className="pt-12 px-6 pb-8 bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-indigo-600">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <h1 className="text-xl font-black tracking-tight">数字钱包</h1>
          </div>
          <button 
            onClick={() => setView('security')}
            className="bg-slate-100 px-3 py-1.5 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1 hover:bg-slate-200 transition-colors"
          >
            <Lock size={10} /> 支付设置
          </button>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-8 text-white shadow-2xl shadow-indigo-200/50">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <p className="text-[10px] font-bold opacity-50 uppercase tracking-[0.2em] mb-1">总资产 (CNY)</p>
            <h2 className="text-4xl font-black tracking-tighter mb-6">¥ {walletBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h2>
            
            <div className="flex gap-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <ArrowDownLeft size={16} />
                </div>
                <div>
                  <p className="text-[9px] opacity-50 font-bold uppercase">总收入</p>
                  <p className="text-xs font-bold">+{stats.income.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400">
                  <ArrowUpRight size={16} />
                </div>
                <div>
                  <p className="text-[9px] opacity-50 font-bold uppercase">总支出</p>
                  <p className="text-xs font-bold">-{stats.expense.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Transactions List */}
      <div className="flex-1 flex flex-col min-h-0 bg-white">
        <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-700">账单明细</h3>
          <div className="flex items-center gap-1 text-slate-400">
            <Clock size={12} />
            <span className="text-[10px] font-bold uppercase tracking-widest">History</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar pb-24">
          {transactions.map((t) => (
            <div key={t.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-md transition-all">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${getCategoryColor(t.category)}`}>
                {getCategoryIcon(t.category)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-800 truncate">{t.description}</h4>
                <p className="text-[10px] text-slate-400 font-medium">{t.date}</p>
              </div>
              <div className={`text-sm font-black font-mono ${t.amount > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()}
              </div>
            </div>
          ))}
          
          {transactions.length === 0 && (
            <div className="py-10 text-center opacity-40 flex flex-col items-center gap-2">
              <TrendingUp size={32} />
              <p className="text-xs font-bold uppercase">暂无交易记录</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletApp;
