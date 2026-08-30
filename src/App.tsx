import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { TrashPolkaBackground } from './components/TrashPolkaBackground';
import { ChatMessageItem } from './components/ChatMessageItem';
import { CapsuleInput } from './components/CapsuleInput';
import { SpectrumSlider } from './components/SpectrumSlider';
import { ImageViewerModal } from './components/ImageViewerModal';
import { ImageGenModal } from './components/ImageGenModal';
import { ChatMessage, Persona, AttachedImage } from './types';
import { Sparkles } from 'lucide-react';

export default function App() {
  const [persona, setPersona] = useState<Persona>('jekyll');
  const [spectrumValue, setSpectrumValue] = useState<number>(50);
  const [isSpectrumOpen, setIsSpectrumOpen] = useState<boolean>(false);
  
  // Visual Modals State
  const [isImageGenModalOpen, setIsImageGenModalOpen] = useState<boolean>(false);
  const [imageGenReference, setImageGenReference] = useState<string | null>(null);
  const [viewerImage, setViewerImage] = useState<{ url: string; caption?: string } | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('jekyll_hyde_chat');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Filter out legacy dummy init prompts if present
          return parsed.filter((m: any) => !m.id?.startsWith('init-'));
        }
      }
    } catch (e) {}
    return [];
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

  const handleSendMessage = async (text: string, image?: AttachedImage, customPersona?: Persona) => {
    const activeMode = customPersona || persona;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text,
      image,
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
          image: image
            ? {
                data: image.url,
                mimeType: image.mimeType,
              }
            : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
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

  const handleGenerateArtSuccess = (art: {
    url: string;
    prompt: string;
    style: 'trash-polka' | 'victorian' | 'split' | 'custom';
    aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
    persona: Persona;
    description: string;
  }) => {
    // 1. Add User Prompt card
    const userPromptMsg: ChatMessage = {
      id: `msg-${Date.now()}-user-art`,
      sender: 'user',
      text: `Generate ${art.style} artwork: "${art.prompt}" (${art.aspectRatio})`,
      timestamp: Date.now(),
      personaAtSend: persona,
    };

    // 2. Add AI generated artwork message
    const aiSender = art.persona === 'hyde' || art.style === 'trash-polka' ? 'hyde' : 'jekyll';
    const commentary =
      aiSender === 'hyde'
        ? `Here’s your artifact. Raw, uncompromising, and dripping with ink. Don't stare too long or it might stare back.`
        : `I have synthesized this visual depiction according to your concept. Notice the balance between form and aesthetic tone.`;

    const aiArtMsg: ChatMessage = {
      id: `msg-${Date.now()}-art-${aiSender}`,
      sender: aiSender,
      text: commentary,
      generatedImage: {
        url: art.url,
        prompt: art.prompt,
        style: art.style,
        aspectRatio: art.aspectRatio,
        authorPersona: aiSender,
      },
      timestamp: Date.now() + 10,
      personaAtSend: aiSender,
    };

    setMessages((prev) => [...prev, userPromptMsg, aiArtMsg]);
  };

  const handleAskOtherPersona = (prevText: string, targetPersona: Persona) => {
    handleSendMessage(`What is your perspective on this, ${targetPersona === 'hyde' ? 'Hyde' : 'Jekyll'}?`, undefined, targetPersona);
  };

  const handleClearMemory = () => {
    if (window.confirm('Purge shared memory? Both Jekyll and Hyde will start with a clean slate.')) {
      setMessages([]);
      localStorage.removeItem('jekyll_hyde_chat');
    }
  };

  // Image actions from viewer
  const handleTransformImage = (imageUrl: string) => {
    setImageGenReference(imageUrl);
    setIsImageGenModalOpen(true);
  };

  const handleAskJekyllAboutImage = (imageUrl: string) => {
    handleSendMessage("Dr. Jekyll, please examine this image with your analytical perspective.", {
      url: imageUrl,
      mimeType: "image/jpeg",
    }, 'jekyll');
  };

  const handleAskHydeAboutImage = (imageUrl: string) => {
    handleSendMessage("Mr. Hyde, give me your honest, unfiltered roast of this photo.", {
      url: imageUrl,
      mimeType: "image/jpeg",
    }, 'hyde');
  };

  return (
    <div
      className={`min-h-screen bg-[#09090A] text-[#F2F2F2] flex flex-col justify-between relative overflow-x-hidden ${
        screenShake ? 'animate-hyde-shake' : ''
      }`}
    >
      {/* Distressed Trash Polka SVG Background Layers */}
      <TrashPolkaBackground activePersona={persona} />

      {/* Header with Distressed Logo and Mechanical Switch */}
      <Header
        currentPersona={persona}
        onChangePersona={handlePersonaChange}
        triggerScreenShake={triggerScreenShake}
        memoryCount={messages.length}
        onClearMemory={handleClearMemory}
        onToggleSpectrum={() => setIsSpectrumOpen(!isSpectrumOpen)}
        isSpectrumOpen={isSpectrumOpen}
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
                Ready
              </h3>
              <p className="text-xs font-mono text-[#8C8C98] leading-relaxed mb-4">
                Toggle the switch above to select your perspective. Type any question or attach an image to begin.
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  onClick={() => {
                    setImageGenReference(null);
                    setIsImageGenModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-full bg-[#1A1A22] hover:bg-[#252530] border border-[#2E2E3C] text-white font-mono text-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#A81928]" />
                  <span>Generate Trash Polka Art</span>
                </button>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <ChatMessageItem
                key={msg.id}
                message={msg}
                onAskOtherPersona={handleAskOtherPersona}
                onOpenImageViewer={(url, caption) => setViewerImage({ url, caption })}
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
          onOpenImageGenModal={() => {
            setImageGenReference(null);
            setIsImageGenModalOpen(true);
          }}
          onClearChat={handleClearMemory}
          onSwitchPersona={handlePersonaChange}
        />
      </main>

      {/* Visual Artifact Inspector Modal */}
      <ImageViewerModal
        isOpen={viewerImage !== null}
        onClose={() => setViewerImage(null)}
        imageUrl={viewerImage?.url || null}
        caption={viewerImage?.caption}
        onTransform={handleTransformImage}
        onAskJekyll={handleAskJekyllAboutImage}
        onAskHyde={handleAskHydeAboutImage}
      />

      {/* AI Image & Trash Polka Art Generation Modal */}
      <ImageGenModal
        isOpen={isImageGenModalOpen}
        onClose={() => {
          setIsImageGenModalOpen(false);
          setImageGenReference(null);
        }}
        onGenerateSuccess={handleGenerateArtSuccess}
        initialReferenceImage={imageGenReference}
        activePersona={persona}
      />
    </div>
  );
}
