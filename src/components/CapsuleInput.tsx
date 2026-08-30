import React, { useState, useRef, useEffect } from 'react';
import { Plus, Send, Compass, HeartHandshake, RotateCcw, Image as ImageIcon, Sparkles, X, Upload } from 'lucide-react';
import { Persona, AttachedImage } from '../types';
import { sound } from '../utils/audio';

interface CapsuleInputProps {
  onSendMessage: (text: string, image?: AttachedImage) => void;
  isLoading: boolean;
  activePersona: Persona;
  onOpenImageGenModal: () => void;
  onClearChat: () => void;
  onSwitchPersona: (persona: Persona) => void;
}

export const CapsuleInput: React.FC<CapsuleInputProps> = ({
  onSendMessage,
  isLoading,
  activePersona,
  onOpenImageGenModal,
  onClearChat,
  onSwitchPersona,
}) => {
  const [text, setText] = useState('');
  const [attachedImage, setAttachedImage] = useState<AttachedImage | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleProcessFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPEG, PNG, WebP, etc.).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      alert('Image size exceeds 15MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setAttachedImage({
        url,
        mimeType: file.type || 'image/jpeg',
        name: file.name,
      });
      sound.playClick();
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          handleProcessFile(file);
          e.preventDefault();
          break;
        }
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  const handleSend = () => {
    if ((!text.trim() && !attachedImage) || isLoading) return;
    sound.playSend();
    onSendMessage(text.trim(), attachedImage || undefined);
    setText('');
    setAttachedImage(null);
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

  const hasContent = text.trim().length > 0 || attachedImage !== null;

  return (
    <div 
      className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 pb-6 select-none z-20"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      
      {/* Hidden File Input for Image Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Drag & Drop Visual Indicator Overlay */}
      {isDragging && (
        <div className="absolute inset-x-4 sm:inset-x-6 top-[-40px] bottom-6 bg-[#160B0E]/90 border-2 border-dashed border-[#A81928] rounded-2xl flex items-center justify-center gap-2 text-white font-mono text-sm z-40 backdrop-blur-sm pointer-events-none">
          <Upload className="w-5 h-5 text-[#A81928] animate-bounce" />
          <span>Drop your photo to examine or roast</span>
        </div>
      )}

      {/* Attached Image Preview Chip */}
      {attachedImage && (
        <div className="mb-2 flex items-center gap-3 bg-[#111116] border border-[#8E1624] rounded-xl p-2 max-w-sm animate-in fade-in slide-in-from-bottom-2 shadow-lg">
          <img
            src={attachedImage.url}
            alt="Attached preview"
            referrerPolicy="no-referrer"
            className="w-12 h-12 object-cover rounded-lg border border-[#3E1A22]"
          />
          <div className="flex-1 min-w-0 font-mono text-xs">
            <p className="text-white truncate font-bold">{attachedImage.name || 'Photo attached'}</p>
            <p className="text-[10px] text-[#A81928]">Ready for vision analysis / roast</p>
          </div>
          <button
            onClick={() => setAttachedImage(null)}
            title="Remove image"
            className="p-1 rounded-md text-[#888896] hover:text-white hover:bg-[#251014] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick Action Popup Menu (from + button) */}
      {showMenu && (
        <div
          ref={menuRef}
          className="absolute bottom-20 left-6 z-50 w-72 bg-[#0E0E12] border border-[#2A2A35] rounded-2xl shadow-2xl p-3 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <div className="text-[10px] font-mono tracking-widest text-[#8A8A94] uppercase px-3 py-1 border-b border-[#1E1E24] mb-2 flex justify-between items-center">
            <span>Actions & Media</span>
          </div>

          <div className="space-y-1">
            <button
              id="menu-upload-photo"
              onClick={() => {
                setShowMenu(false);
                fileInputRef.current?.click();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-mono text-left rounded-xl text-white hover:bg-[#1C1C22] hover:text-[#A81928] transition-colors cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-[#A81928]" />
              <span>Upload Photo (Analyze / Roast)</span>
            </button>

            <button
              id="menu-generate-art"
              onClick={() => {
                setShowMenu(false);
                onOpenImageGenModal();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-mono text-left rounded-xl text-white hover:bg-[#1C1C22] hover:text-[#A81928] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#8E1624]" />
              <span>Generate Photo / Trash Polka Art</span>
            </button>

            <div className="my-1 border-t border-[#1C1C24]" />

            <button
              id="menu-split-mode"
              onClick={() => {
                setShowMenu(false);
                onSwitchPersona(activePersona === 'split' ? 'jekyll' : 'split');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-mono text-left rounded-xl text-white hover:bg-[#1C1C22] transition-colors cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 text-[#A81928]" />
              <span>{activePersona === 'split' ? 'Exit Split Mode' : 'Activate Split Mode (Both Speak)'}</span>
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
              <span>Clear Chat History</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Input Dock */}
      <div className="flex items-center gap-2 sm:gap-3 w-full">
        
        {/* Left: Plus Menu Button */}
        <button
          id="capsule-plus-button"
          type="button"
          onClick={() => setShowMenu(!showMenu)}
          title="Open Visuals & Controls"
          className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#121216] border border-[#25252E] flex items-center justify-center text-white/80 hover:text-white hover:border-[#A81928]/60 hover:bg-[#1A1A22] transition-all duration-200 cursor-pointer shadow-lg active:scale-95"
        >
          <Plus className={`w-5 h-5 transition-transform duration-200 ${showMenu ? 'rotate-45 text-[#A81928]' : ''}`} />
        </button>

        {/* Center: Message Input Box with quick Photo Attachment & Art Generation triggers */}
        <div className="flex-1 relative flex items-center bg-[#0C0C10] border border-[#202028] rounded-xl px-3 sm:px-4 py-2 shadow-inner focus-within:border-[#A81928]/70 transition-colors">
          <textarea
            id="capsule-message-input"
            ref={inputRef}
            rows={1}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder={
              attachedImage
                ? "Add your note or question (or send as-is for reaction)..."
                : "Type your message, or paste an image..."
            }
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder-[#5A5A66] focus:outline-none resize-none font-mono py-1 max-h-28 overflow-y-auto leading-relaxed"
          />

          {/* Quick icon actions inside dock */}
          <div className="flex items-center gap-1 sm:gap-1.5 ml-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach Photo / Image"
              className="p-1.5 rounded-lg text-[#6A6A78] hover:text-white hover:bg-[#1C1C24] transition-colors cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenImageGenModal}
              title="Generate Art / Photo (Trash Polka or Victorian)"
              className="p-1.5 rounded-lg text-[#6A6A78] hover:text-[#A81928] hover:bg-[#1C1C24] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Send Button */}
        <button
          id="capsule-send-button"
          type="button"
          onClick={handleSend}
          disabled={!hasContent || isLoading}
          title="Send to Shared Consciousness (Enter)"
          className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 shadow-lg cursor-pointer ${
            hasContent && !isLoading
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
