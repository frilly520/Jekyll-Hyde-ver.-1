import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, ArrowRightLeft } from 'lucide-react';
import { ChatMessage, Persona } from '../types';

interface ChatMessageItemProps {
  message: ChatMessage;
  onAskOtherPersona?: (text: string, targetPersona: Persona) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onAskOtherPersona,
}) => {
  const [copied, setCopied] = useState(false);
  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. USER MESSAGE (Exact replica from Image 2: Right side, dark background, chamfered red border with notch on right)
  if (message.sender === 'user') {
    return (
      <div className="flex justify-end mb-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="relative max-w-[88%] sm:max-w-[75%] md:max-w-[62%]">
          
          {/* Main User Card with Red Border */}
          <div className="relative bg-[#09090C] border border-[#A81928] rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-[0_0_15px_rgba(168,25,40,0.12)]">
            
            {/* Right-edge pointer notch (matching Image 2) */}
            <div className="absolute right-[-7px] top-5 w-3.5 h-3.5 bg-[#09090C] border-t border-r border-[#A81928] rotate-45 pointer-events-none" />

            {/* Header: "You" in Red, Timestamp in Gray */}
            <div className="flex items-center justify-between gap-4 mb-2 pb-1">
              <span className="text-[#A81928] text-sm sm:text-[15px] font-mono font-bold tracking-wide">
                You
              </span>
              <span className="text-[#7A7A88] text-xs font-mono">{formattedTime}</span>
            </div>

            {/* Message Body */}
            <p className="text-[#F2F2F2] font-mono text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
              {message.text}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. JEKYLL MESSAGE (Exact replica from Image 2: Left side, charcoal container with red vertical accent bar)
  if (message.sender === 'jekyll') {
    return (
      <div className="flex justify-start mb-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="relative max-w-[92%] sm:max-w-[80%] md:max-w-[68%]">
          
          <div className="relative bg-[#101014] border border-[#22222A] rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-lg pl-6 overflow-hidden">
            {/* Bright Solid Red Vertical Accent Bar on the Left (from Image 2) */}
            <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[#A81928] shadow-[0_0_8px_#A81928]" />

            {/* Top Bar: "Jekyll" in Red + Timestamp */}
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[#A81928] font-mono font-bold text-sm sm:text-base tracking-wide">
                  Jekyll
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#7A7A88] text-xs font-mono">{formattedTime}</span>
                <button
                  onClick={() => handleCopy(message.text)}
                  title="Copy response"
                  className="text-[#62626E] hover:text-white transition-colors p-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Message Content */}
            <div className="text-[#E8E8F0] font-mono text-sm sm:text-base leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>

            {/* Prompt for Hyde's roast if desired */}
            {onAskOtherPersona && (
              <div className="mt-3 pt-2.5 border-t border-[#1C1C24] flex items-center justify-between text-xs font-mono">
                <span className="text-[#6E6E78]">Want Hyde's reality check?</span>
                <button
                  onClick={() => onAskOtherPersona(message.text, 'hyde')}
                  className="flex items-center gap-1.5 text-[#A81928] hover:text-white hover:underline cursor-pointer transition-colors"
                >
                  <ArrowRightLeft className="w-3 h-3" />
                  <span>Ask Hyde</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. HYDE MESSAGE (Exact replica from Image 2: Left side, distressed red dashed border & pointer notch)
  if (message.sender === 'hyde') {
    return (
      <div className="flex justify-start mb-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="relative max-w-[92%] sm:max-w-[80%] md:max-w-[68%]">
          
          {/* Distressed Hyde Container with Red Dashed / Grunge Border */}
          <div className="relative bg-[#0B0B0E] border-2 border-[#A81928] border-dashed rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-[0_0_18px_rgba(168,25,40,0.18)] group">
            
            {/* Bottom-left pointer notch (matching Image 2) */}
            <div className="absolute left-[-6px] bottom-4 w-3.5 h-3.5 bg-[#0B0B0E] border-b-2 border-l-2 border-[#A81928] border-dashed rotate-45 pointer-events-none" />

            {/* Top Bar: "Hyde" in Red + Timestamp */}
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[#A81928] font-mono font-bold text-sm sm:text-base tracking-wide">
                  Hyde
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#7A7A88] text-xs font-mono">{formattedTime}</span>
                <button
                  onClick={() => handleCopy(message.text)}
                  title="Copy response"
                  className="text-[#62626E] hover:text-white transition-colors p-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Message Content */}
            <div className="text-[#F2F2F2] font-mono text-sm sm:text-base leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>

            {/* Prompt for Jekyll's calm counsel if desired */}
            {onAskOtherPersona && (
              <div className="mt-3 pt-2.5 border-t border-[#1C1C24] flex items-center justify-between text-xs font-mono">
                <span className="text-[#6E6E78]">Need Jekyll's calm analysis?</span>
                <button
                  onClick={() => onAskOtherPersona(message.text, 'jekyll')}
                  className="flex items-center gap-1.5 text-[#8E1624] hover:text-white hover:underline cursor-pointer transition-colors"
                >
                  <ArrowRightLeft className="w-3 h-3" />
                  <span>Ask Jekyll</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. SPLIT MODE MESSAGE (Both Dr. Jekyll and Mr. Hyde responding together)
  if (message.sender === 'split' && message.splitResponses) {
    return (
      <div className="flex flex-col gap-3 mb-6 w-full animate-in fade-in slide-in-from-bottom-3 duration-300">
        <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#A0A0AA] px-1">
          <span className="w-2 h-2 rounded-full bg-[#A81928]" />
          <span className="uppercase font-bold text-white">Dual Consciousness Assessment</span>
          <span className="text-[#62626E]">// {formattedTime}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Column: Dr. Jekyll */}
          <div className="relative bg-[#101014] border border-[#22222A] rounded-xl p-4 sm:p-5 shadow-lg pl-6 overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[#A81928] shadow-[0_0_6px_#A81928]" />
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#A81928] font-mono font-bold text-sm tracking-wide">
                Jekyll
              </span>
              <span className="text-[10px] font-mono text-[#82828E] bg-[#1A1A20] px-1.5 py-0.5 rounded">
                Rational Reflection
              </span>
            </div>
            <div className="text-[#E8E8F0] font-mono text-sm leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{message.splitResponses.jekyll}</ReactMarkdown>
            </div>
          </div>

          {/* Right Column: Mr. Hyde */}
          <div className="relative bg-[#0B0B0E] border-2 border-[#A81928] border-dashed rounded-xl p-4 sm:p-5 shadow-[0_0_14px_rgba(168,25,40,0.15)]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#A81928] font-mono font-bold text-sm tracking-wide">
                Hyde
              </span>
              <span className="text-[10px] font-mono text-[#A81928] bg-[#200407] px-1.5 py-0.5 rounded font-bold">
                Cynical Reality Check
              </span>
            </div>
            <div className="text-[#F2F2F2] font-mono text-sm leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{message.splitResponses.hyde}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. SPECTRUM BLENDED MESSAGE
  if (message.sender === 'spectrum' || message.personaAtSend === 'spectrum') {
    const hydeRatio = message.spectrumRatio ?? 50;
    const jekyllRatio = 100 - hydeRatio;
    return (
      <div className="flex justify-start mb-6 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="max-w-[92%] sm:max-w-[80%] md:max-w-[68%]">
          <div className="relative bg-[#101014] border border-[#A81928] rounded-xl p-4 sm:p-5 shadow-lg overflow-hidden">
            <div 
              className="absolute top-0 left-0 right-0 h-1"
              style={{
                background: `linear-gradient(to right, #8E1624 ${jekyllRatio}%, #A81928 ${jekyllRatio}%)`
              }}
            />
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <span className="text-white font-mono font-bold text-xs tracking-wider">
                Blended Mind ({jekyllRatio}% Jekyll / {hydeRatio}% Hyde)
              </span>
              <span className="text-[#7A7A88] text-xs font-mono">{formattedTime}</span>
            </div>
            <div className="text-[#F2F2F2] font-mono text-sm leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback
  return (
    <div className="p-4 rounded-xl bg-[#16161A] text-white font-mono text-sm mb-4">
      {message.text}
    </div>
  );
};
