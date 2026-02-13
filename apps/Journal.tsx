
import React, { useState } from 'react';
import { Plus, Quote, Star } from 'lucide-react';

interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: string;
}

const JournalApp: React.FC = () => {
  const [entries] = useState<JournalEntry[]>([
    { id: '1', date: '2024.03.20 阴', title: '突如其来的大雨', content: '今天雨好大，在图书馆门口躲雨的时候，碰到了那个总是穿着黑衬衫的怪人。他居然递给我一把印着粉色小猪的伞...', mood: '☁️' },
    { id: '2', date: '2024.03.18 晴', title: '落日与橘子汽水', content: '天台的晚霞美得像一幅画。江熠然带了冰镇的橘子汽水，气泡在舌尖炸开的感觉。', mood: '✨' }
  ]);

  return (
    <div className="flex flex-col h-full bg-[#fffcf5] overflow-hidden relative">
      <div className="h-32 px-8 pt-12 flex flex-col justify-end pb-4 bg-white/40 border-b border-pink-100 shrink-0 z-10">
        <div className="flex justify-between items-center">
          <div><h1 className="text-3xl font-bold text-pink-500 tracking-wider font-[Noto Sans SC]">心情手账</h1><p className="text-[10px] text-pink-300 font-bold uppercase tracking-widest mt-0.5">My Healing Journal</p></div>
          <button className="w-12 h-12 bg-pink-500 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-transform"><Plus size={28} /></button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 space-y-6 pt-6 pb-24 custom-scrollbar z-10">
        <div className="bg-pink-50/50 p-4 rounded-3xl border border-pink-100/50 flex items-start gap-3 mb-2">
            <Quote className="text-pink-200 shrink-0" size={20} />
            <p className="text-xs text-pink-400 font-medium italic leading-relaxed font-['Ma Shan Zheng']">“生活中的每一个瞬间，都值得被温柔记录。”</p>
        </div>
        {entries.map((entry) => (
          <div key={entry.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-pink-50 relative active:scale-[0.98] transition-all cursor-pointer">
            <div className="flex justify-between items-start mb-4">
              <div><span className="text-[10px] font-black text-pink-200 uppercase">{entry.date}</span><h3 className="text-base font-bold text-gray-700 mt-1">{entry.title}</h3></div>
              <div className="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center text-xl">{entry.mood}</div>
            </div>
            <p className="text-[13px] text-gray-500 leading-relaxed line-clamp-3 font-['Ma Shan Zheng'] opacity-80">{entry.content}</p>
          </div>
        ))}
        <div className="py-10 text-center space-y-3 opacity-40">
          <Star size={24} className="text-pink-300 inline-block animate-bounce" />
          <p className="text-[10px] text-pink-300 font-bold uppercase tracking-[0.2em]">期待你的下一篇故事</p>
        </div>
      </div>
    </div>
  );
};

export default JournalApp;
