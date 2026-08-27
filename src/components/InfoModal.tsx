import React from 'react';
import { X, Brain, Flame, Heart, Cpu } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#0B0B0E] border border-[#8E1624] rounded-3xl p-6 sm:p-7 shadow-[0_0_30px_rgba(142,22,36,0.3)] overflow-hidden max-h-[85vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#222228] mb-5">
          <div className="flex items-center gap-2.5">
            <Brain className="w-5 h-5 text-[#A81928]" />
            <h2 className="text-lg sm:text-xl font-heading font-black text-white uppercase tracking-wider">
              Jekyll &amp; Hyde AI // Dual Mind Architecture
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#18181E] border border-white/10 text-white/60 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 font-mono text-xs sm:text-sm text-[#C4C4D0] leading-relaxed">
          
          <div className="p-4 rounded-2xl bg-[#141418] border border-[#26262E]">
            <h3 className="text-white font-bold text-sm mb-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#8E1624]" />
              The Core Architecture: 1 Shared Memory Database
            </h3>
            <p className="text-[#9696A4] text-xs">
              Jekyll and Hyde are <strong>not two separate bots</strong>. They share the exact same memory log. 
              Hyde knows everything you told Jekyll, and Jekyll knows everything you told Hyde. Only their interpretation and filter change.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Jekyll Column */}
            <div className="p-3.5 rounded-xl bg-[#101014] border-l-2 border-[#8E1624]">
              <div className="flex items-center gap-1.5 text-[#8E1624] font-bold mb-1">
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>Dr. Henry Jekyll</span>
              </div>
              <p className="text-[11px] text-[#A0A0B0] leading-normal">
                Extremely caring, patient, polite, nurturing, and analytical. Validates feelings without blindly agreeing; helps separate verifiable facts from assumptions. Gently apologizes for Hyde's crude outbursts.
              </p>
            </div>

            {/* Hyde Column */}
            <div className="p-3.5 rounded-xl bg-[#0E0E12] border-2 border-[#A81928] border-dashed">
              <div className="flex items-center gap-1.5 text-[#A81928] font-bold mb-1">
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>Mr. Edward Hyde</span>
              </div>
              <p className="text-[11px] text-[#A0A0B0] leading-normal">
                Sarcastic, cynical, profanity-heavy tough love. Demolishes weak excuses and roasts flawed logic, while remaining fiercely loyal and protective. Mocks Jekyll for treating everything like guided meditation.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#141418] border border-[#26262E]">
            <h3 className="text-white font-bold text-sm mb-1.5 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#A81928]" />
              Distressed Trash Polka Design System
            </h3>
            <p className="text-[#9696A4] text-xs">
              Black-dominant (#09090A), deep container (#000000), rich deep crimson (#8E1624), and subdued blood red (#A81928) accents with constructivist geometric grid lines, compass rings, and ink splatter textures.
            </p>
          </div>

        </div>

        {/* Footer button */}
        <div className="mt-5 pt-3 border-t border-[#1E1E24] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#8E1624] hover:bg-[#A81928] text-white font-mono text-xs font-bold rounded-full transition-colors cursor-pointer"
          >
            Close &amp; Resume Conversation
          </button>
        </div>

      </div>
    </div>
  );
};
