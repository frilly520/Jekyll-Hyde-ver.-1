import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { TrashPolkaBackground } from './components/TrashPolkaBackground';
import { ChatMessageItem } from './components/ChatMessageItem';
import { CapsuleInput } from './components/CapsuleInput';
import { DilemmaModal } from './components/DilemmaModal';
import { SpectrumSlider } from './components/SpectrumSlider';
import { InfoModal } from './components/InfoModal';
import { ChatMessage, Persona } from './types';
import { Sparkles } from 'lucide-react';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'init-1',
    sender: 'user',
    text: 'I had a really bad day at work. I just feel completely drained.',
    timestamp: Date.now() - 1000 * 60 * 3,
  },
  {
    id: 'init-2',
    sender: 'jekyll',
    text: "I’m sorry you had to go through that. You’ve been carrying a lot lately. Would you like to talk about what happened?",
    timestamp: Date.now() - 1000 * 60 * 2,
  },
  {
    id: 'init-3',
    sender: 'hyde',
    text: "Bad day? Or another masterpiece of corporate bullshit?\nEither way, screw them. You don't owe that place your life.",
    timestamp: Date.now() - 1000 * 60 * 1,
  },
];

export default function App() {
  const [persona, setPersona] = useState<Persona>('jekyll');
  const [spectrumValue, setSpectrumValue] = useState<number>(50);
  const [isSpectrumOpen, setIsSpectrumOpen] = useState<boolean>(false);
  const [isDilemmaModalOpen, setIsDilemmaModalOpen] = useState<boolean>(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('jekyll_hyde_chat');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    return INITIAL_MESSAGES;
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [screenShake, setScreenShake] = useState<boolean>(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('jekyll_hyde_chat', JSON.stringify(messages));
    } catch (e) {}
  }, [messages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const triggerScreenShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 380);
  };

  const handlePersonaChange = (newPersona: Persona) => {
    setPersona(newPersona);
  };

  const handleSendMessage = async (text: string, customPersona?: Persona) => {
    const activeMode = customPersona || persona;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text,
      timestamp: Date.now(),
      personaAtSend: activeMode,
    };

    const updatedHistory = [...messages, userMessage];
    setMessages(updatedHistory);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          persona: activeMode,
          history: updatedHistory,
          spectrumValue: activeMode === 'spectrum' ? spectrumValue : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();

      let aiMessage: ChatMessage;

      if (data.persona === 'split' && data.splitResponses) {
        aiMessage = {
          id: `msg-${Date.now()}-split`,
          sender: 'split',
          text: '',
          splitResponses: data.splitResponses,
          timestamp: Date.now(),
          personaAtSend: 'split',
        };
      } else if (data.persona === 'spectrum') {
        aiMessage = {
          id: `msg-${Date.now()}-spectrum`,
          sender: 'spectrum',
          text: data.text || '...',
          spectrumRatio: spectrumValue,
          timestamp: Date.now(),
          personaAtSend: 'spectrum',
        };
      } else {
        aiMessage = {
          id: `msg-${Date.now()}-${data.persona}`,
          sender: data.persona as 'jekyll' | 'hyde',
          text: data.text || '...',
          timestamp: Date.now(),
          personaAtSend: data.persona,
        };
      }

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: any) {
      console.error('Failed to communicate with AI:', error);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: persona === 'hyde' ? 'hyde' : 'jekyll',
        text:
          persona === 'hyde'
            ? `Damn it, the connection broke down. Verify your Gemini API key or try hitting me again.`
            : `I apologize, but our shared consciousness experienced a momentary disturbance. Please verify your connection or try again.`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskOtherPersona = (prevText: string, targetPersona: Persona) => {
    handleSendMessage(`What is your perspective on this, ${targetPersona === 'hyde' ? 'Hyde' : 'Jekyll'}?`, targetPersona);
  };

  const handleClearMemory = () => {
    if (window.confirm('Purge shared memory? Both Jekyll and Hyde will start with a clean slate.')) {
      setMessages([]);
      localStorage.removeItem('jekyll_hyde_chat');
    }
  };

  return (
    <div
      className={`min-h-screen bg-[#09090A] text-[#F2F2F2] flex flex-col justify-between relative overflow-x-hidden ${
        screenShake ? 'animate-hyde-shake' : ''
      }`}
    >
      {/* Distressed Trash Polka SVG Layers */}
      <TrashPolkaBackground activePersona={persona} />

      {/* Header with Exact Distressed Logo and Mechanical Switch */}
      <Header
        currentPersona={persona}
        onChangePersona={handlePersonaChange}
        triggerScreenShake={triggerScreenShake}
        memoryCount={messages.length}
        onClearMemory={handleClearMemory}
        onOpenInfo={() => setIsInfoModalOpen(true)}
        onToggleSpectrum={() => setIsSpectrumOpen(!isSpectrumOpen)}
        isSpectrumOpen={isSpectrumOpen}
        onOpenDilemmaModal={() => setIsDilemmaModalOpen(true)}
      />

      {/* Spectrum Calibration Slider (if opened) */}
      <SpectrumSlider
        isOpen={isSpectrumOpen}
        onClose={() => setIsSpectrumOpen(false)}
        spectrumValue={spectrumValue}
        onChangeSpectrum={setSpectrumValue}
        onApplySpectrum={() => {
          setPersona('spectrum');
          setIsSpectrumOpen(false);
        }}
        activePersona={persona}
      />

      {/* Main Chat Flow */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col justify-between overflow-hidden">
        
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto pr-1 pb-4 min-h-[420px]">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-[#282832] rounded-3xl bg-[#0B0B0E]/60 backdrop-blur-sm max-w-lg mx-auto my-12">
              <div className="w-12 h-12 rounded-full bg-[#181820] border border-[#8E1624]/40 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6 text-[#A81928]" />
              </div>
              <h3 className="font-heading font-black text-lg text-white uppercase tracking-wider mb-2">
                Shared Consciousness Ready
              </h3>
              <p className="text-xs font-mono text-[#8C8C98] leading-relaxed mb-4">
                Toggle the switch above to choose between Dr. Jekyll's calm analysis or Mr. Hyde's sarcastic tough love. Both remember everything you say.
              </p>
              <button
                onClick={() => setIsDilemmaModalOpen(true)}
                className="px-4 py-2 rounded-full bg-[#8E1624] hover:bg-[#A81928] text-white font-mono text-xs font-bold transition-all shadow-lg hover:shadow-[0_0_12px_rgba(168,25,40,0.5)] cursor-pointer"
              >
                Choose a Dilemma Scenario →
              </button>
            </div>
          ) : (
            messages.map((msg) => (
              <ChatMessageItem
                key={msg.id}
                message={msg}
                onAskOtherPersona={handleAskOtherPersona}
              />
            ))
          )}

          {/* AI Thinking Indicator */}
          {isLoading && (
            <div className="flex justify-start mb-6 animate-pulse">
              <div className="px-5 py-3 rounded-2xl bg-[#121216] border border-[#2B2B36] flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full ${persona === 'hyde' ? 'bg-[#A81928]' : 'bg-[#8E1624]'} animate-ping`} />
                <span className="font-mono text-xs text-[#A0A0B0]">
                  {persona === 'hyde'
                    ? 'Mr. Hyde is preparing an unfiltered response...'
                    : persona === 'split'
                    ? 'Consulting both Dr. Jekyll & Mr. Hyde simultaneously...'
                    : 'Dr. Jekyll is analyzing with care and reason...'}
                </span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* The Capsule Toggle Input Box at the bottom */}
        <CapsuleInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          activePersona={persona}
          onOpenDilemmaModal={() => setIsDilemmaModalOpen(true)}
          onClearChat={handleClearMemory}
          onSwitchPersona={handlePersonaChange}
        />
      </main>

      {/* Dilemmas Modal */}
      <DilemmaModal
        isOpen={isDilemmaModalOpen}
        onClose={() => setIsDilemmaModalOpen(false)}
        onSelectPrompt={(prompt) => handleSendMessage(prompt)}
      />

      {/* Info & Architecture Modal */}
      <InfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </div>
  );
}
