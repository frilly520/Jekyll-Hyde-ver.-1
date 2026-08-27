import React, { useState } from 'react';
import { X } from 'lucide-react';
import { DilemmaPrompt } from '../types';

interface DilemmaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: string) => void;
}

const PRESET_DILEMMAS: DilemmaPrompt[] = [
  {
    id: '1',
    category: 'Relationships',
    title: 'Silent Weekend',
    prompt: 'My partner ignored my calls and texts all weekend with zero explanation, and now is acting like nothing happened. I feel sick to my stomach.'
  },
  {
    id: '2',
    category: 'Relationships',
    title: 'The Ex Check-In',
    prompt: 'My ex texted me "I miss how we used to talk" at 1:30 AM. Part of me wants to reply, even though they broke my heart twice.'
  },
  {
    id: '3',
    category: 'Career',
    title: 'Corporate Burnout',
    prompt: 'I have been working 60 hours a week for two years. My boss took full credit for my project and promoted their favorite instead. Should I quit tomorrow?'
  },
  {
    id: '4',
    category: 'Bad Habits',
    title: 'Gym & Bed Paralysis',
    prompt: 'I promised myself I would finally hit the gym and stop eating junk food today, but it is 8 PM and I am in bed ordering $40 worth of burgers on DoorDash.'
  },
  {
    id: '5',
    category: 'Money',
    title: 'The Retail Dopamine Hit',
    prompt: 'I have $4,000 in credit card debt, but there is a limited edition designer jacket on sale for $850 and I feel like I deserve a reward for surviving this week.'
  },
  {
    id: '6',
    category: 'Impulses',
    title: 'Unfiltered Reply All',
    prompt: 'A client sent an incredibly rude, condescending email claiming I made a mistake that they clearly caused. I drafted a vicious reply detailing every single error they made. Should I hit send?'
  }
];

export const DilemmaModal: React.FC<DilemmaModalProps> = ({
  isOpen,
  onClose,
  onSelectPrompt,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Relationships', 'Career', 'Bad Habits', 'Money', 'Impulses'];

  const filtered = selectedCategory === 'All'
    ? PRESET_DILEMMAS
    : PRESET_DILEMMAS.filter((d) => d.category === selectedCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#0C0C0E] border border-[#8E1624] rounded-3xl p-6 sm:p-7 shadow-[0_0_30px_rgba(142,22,36,0.3)] overflow-hidden">
        
        {/* Header decoration */}
        <div className="flex items-center justify-between pb-4 border-b border-[#222228] mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-3 h-3 bg-[#A81928] rotate-45" />
            <h2 className="text-lg sm:text-xl font-heading font-black text-white uppercase tracking-wider">
              Life Dilemmas // Shared Mind Prompts
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#18181E] border border-white/10 text-white/60 hover:text-white hover:border-white/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-mono tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#8E1624] text-white font-bold shadow-[0_0_8px_#8E1624]'
                  : 'bg-[#16161C] text-[#8E8E98] hover:text-white hover:bg-[#202028]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dilemmas list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[60vh] overflow-y-auto pr-1">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                onSelectPrompt(item.prompt);
                onClose();
              }}
              className="p-4 rounded-2xl bg-[#141418] border border-[#26262E] hover:border-[#A81928] hover:bg-[#1A1A22] transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono tracking-widest text-[#8E1624] uppercase font-bold">
                    {item.category}
                  </span>
                  <span className="text-[9px] font-mono text-[#55555E] group-hover:text-[#A81928] transition-colors">
                    CLICK TO TEST →
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mb-2 font-mono group-hover:text-[#A81928] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-[#A0A0AB] font-mono leading-relaxed line-clamp-3">
                  "{item.prompt}"
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="mt-4 pt-3 border-t border-[#1C1C22] flex items-center justify-between text-[10px] font-mono text-[#666670]">
          <span>Test how Jekyll reasons vs how Hyde cuts through excuses</span>
          <span className="text-[#A81928]">SHARED CONVERSATION MEMORY</span>
        </div>
      </div>
    </div>
  );
};
