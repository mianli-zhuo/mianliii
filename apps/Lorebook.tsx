
import React, { useState } from 'react';
import { LORE_DATA } from '../constants';
import { LoreEntry } from '../types';
import { BookOpenText, Search, ChevronRight, Bookmark, ArrowLeft } from 'lucide-react';

const LorebookApp: React.FC = () => {
  const [selectedEntry, setSelectedEntry] = useState<LoreEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = LORE_DATA.filter(entry => 
    entry.title.includes(searchQuery) || entry.category.includes(searchQuery)
  );

  if (selectedEntry) {
    return (
      <div className="flex flex-col h-full bg-[#050505] text-gray-400 font-serif p-10 pt-20 overflow-y-auto custom-scrollbar">
        <button onClick={() => setSelectedEntry(null)} className="self-start mb-12 text-gray-700 hover:text-white flex items-center gap-3 text-[8px] font-bold uppercase tracking-[0.5em] transition-colors"><ArrowLeft size={14} /> Return_To_Archives</button>
        <article className="space-y-10 pb-32">
          <div className="flex items-center gap-4 text-[9px] font-bold text-gray-700 tracking-[0.4em] uppercase"><span>Entry // {selectedEntry.category}</span><div className="w-1.5 h-1.5 accent-ice animate-ice-glow" /></div>
          <h1 className="text-4xl font-light text-white tracking-widest uppercase leading-tight">{selectedEntry.title}</h1>
          <p className="text-gray-500 leading-relaxed text-sm italic">{selectedEntry.content}</p>
        </article>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#050505] text-gray-400 font-serif">
      <header className="h-40 pt-20 px-10 flex flex-col justify-end pb-8 border-b border-white/5">
        <h1 className="text-3xl font-light tracking-[0.6em] uppercase text-white">MANUSCRIPT</h1>
      </header>
      <div className="px-10 py-6">
        <div className="relative border-b border-white/5 pb-2">
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="FILTER_RECORDS..." className="w-full bg-transparent text-[8px] font-bold uppercase outline-none text-white tracking-[0.4em] placeholder:text-gray-900" />
          <Search size={12} className="absolute right-0 top-1 text-gray-800" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-10 py-6 space-y-4 custom-scrollbar pb-32">
        {filteredData.map(entry => (
          <div key={entry.id} onClick={() => setSelectedEntry(entry)} className="border border-white/10 p-8 flex items-center justify-between hover:bg-white/5 transition-all cursor-pointer">
            <div className="space-y-3">
              <span className="text-[8px] font-bold text-gray-700 uppercase tracking-[0.4em]">{entry.category}</span>
              <h3 className="text-base font-light tracking-widest text-white uppercase">{entry.title}</h3>
            </div>
            <ChevronRight className="text-gray-800" size={16} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default LorebookApp;
