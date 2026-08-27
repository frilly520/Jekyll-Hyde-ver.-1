import React, { useState, useRef, useEffect } from 'react';
import { Plus, Send, Compass, HeartHandshake, RotateCcw } from 'lucide-react';
import { Persona } from '../types';
import { sound } from '../utils/audio';

interface CapsuleInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  activePersona: Persona;
  onOpenDilemmaModal: () => void;
  onClearChat: () => void;
  onSwitchPersona: (persona: Persona) => void;
}

export const CapsuleInput: React.FC<CapsuleInputProps> = ({
  onSendMessage,
  isLoading,
  activePersona,
  onOpenDilemmaModal,
  onClearChat,
  onSwitchPersona,
}) => {
  const [text, setText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSend = () => {
    if (!text.trim() || isLoading) return;
    sound.playSend();
    onSendMessage(text.trim());
    setText('');
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 pb-6 select-none z-20">
      
      {/* Quick Action Popup Menu (from + button) */}
      {showMenu && (
        <div
          ref={menuRef}
          className="absolute bottom-20 left-6 z-50 w-72 bg-[#0E0E12] border border-[#2A2A35] rounded-2xl shadow-2xl p-3 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <div className="text-[10px] font-mono tracking-widest text-[#8A8A94] uppercase px-3 py-1 border-b border-[#1E1E24] mb-2 flex justify-between items-center">
            <span>Dilemmas & Controls</span>
            <span className="text-[#A81928]">● SHARED MIND</span>
          </div>

          <div className="space-y-1">
            <button
              id="menu-browse-dilemmas"
              onClick={() => {
                setShowMenu(false);
                onOpenDilemmaModal();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-mono text-left rounded-xl text-white hover:bg-[#1C1C22] hover:text-[#A81928] transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#8E1624]" />
              <span>Browse Real-Life Dilemmas</span>
            </button>

            <button
              id="menu-split-mode"
              onClick={() => {
                setShowMenu(false);
                onSwitchPersona(activePersona === 'split' ? 'jekyll' : 'split');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-mono text-left rounded-xl text-white hover:bg-[#1C1C22] transition-colors cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 text-[#A81928]" />
              <span>{activePersona === 'split' ? 'Exit Split Mode (Dual)' : 'Activate Split Mode (Both Speak)'}</span>
            </button>

            <button
              id="menu-clear-memory"
              onClick={() => {
                setShowMenu(false);
                onClearChat();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-mono text-left rounded-xl text-[#A0A0AA] hover:bg-[#251014] hover:text-[#A81928] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#888890]" />
              <span>Purge Shared Memory</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Input Dock (Exact layout matching Image 2 bottom bar) */}
      <div className="flex items-center gap-2 sm:gap-3 w-full">
        
        {/* Left: Plus Button (Dark rounded square from Image 2) */}
        <button
          id="capsule-plus-button"
          type="button"
          onClick={() => setShowMenu(!showMenu)}
          title="Open Dilemma Scenarios & Controls"
          className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#121216] border border-[#25252E] flex items-center justify-center text-white/80 hover:text-white hover:border-[#A81928]/60 hover:bg-[#1A1A22] transition-all duration-200 cursor-pointer shadow-lg active:scale-95"
        >
          <Plus className={`w-5 h-5 transition-transform duration-200 ${showMenu ? 'rotate-45 text-[#A81928]' : ''}`} />
        </button>

        {/* Center: Message Input Box (Dark container matching Image 2) */}
        <div className="flex-1 relative flex items-center bg-[#0C0C10] border border-[#202028] rounded-xl px-4 py-2 shadow-inner focus-within:border-[#A81928]/70 transition-colors">
          <textarea
            id="capsule-message-input"
            ref={inputRef}
            rows={1}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder-[#5A5A66] focus:outline-none resize-none font-mono py-1 max-h-28 overflow-y-auto leading-relaxed"
          />
        </div>

        {/* Right: Send Button with Slanted Paper Airplane / Arrow Icon (from Image 2) */}
        <button
          id="capsule-send-button"
          type="button"
          onClick={handleSend}
          disabled={!text.trim() || isLoading}
          title="Send to Shared Consciousness (Enter)"
          className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 shadow-lg cursor-pointer ${
            text.trim() && !isLoading
              ? 'bg-[#181820] text-white border border-[#A81928] hover:bg-[#A81928] hover:scale-105 active:scale-95 shadow-[0_0_12px_rgba(168,25,40,0.4)]'
              : 'bg-[#121216] text-white/40 border border-[#22222A] cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="w-5 h-5 stroke-[2] -rotate-12 translate-x-[-1px] translate-y-[1px]" />
          )}
        </button>
      </div>

    </div>
  );
};
