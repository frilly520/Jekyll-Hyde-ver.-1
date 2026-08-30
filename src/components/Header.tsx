import React from 'react';
import { Volume2, VolumeX, RotateCcw, Split, Sliders, Settings, List, Music } from 'lucide-react';
import { Persona } from '../types';
import { MechanicalToggle } from './MechanicalToggle';
import { sound } from '../utils/audio';

interface HeaderProps {
  currentPersona: Persona;
  onChangePersona: (persona: Persona) => void;
  triggerScreenShake: () => void;
  memoryCount: number;
  onClearMemory: () => void;
  onToggleSpectrum: () => void;
  isSpectrumOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentPersona,
  onChangePersona,
  triggerScreenShake,
  memoryCount,
  onClearMemory,
  onToggleSpectrum,
  isSpectrumOpen,
}) => {
  const [muted, setMuted] = React.useState(sound.getMuted());
  const [isMusicPlaying, setIsMusicPlaying] = React.useState(sound.isAmbientActive());

  const toggleSound = () => {
    const isNowMuted = sound.toggleMute();
    setMuted(isNowMuted);
    setIsMusicPlaying(sound.isAmbientActive());
  };

  const toggleMusic = () => {
    const active = sound.toggleCreepyAmbient();
    setIsMusicPlaying(active);
    if (active && muted) {
      sound.toggleMute();
      setMuted(false);
    }
  };

  return (
    <header className="relative z-30 w-full bg-transparent px-4 sm:px-8 py-3 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left Branding: Distressed JEKYLL & HYDE Logo */}
        <div className="flex items-center gap-3 select-none">
          <div className="relative group">
            
            {/* Distressed Logo Composition */}
            <div className="relative z-10 flex flex-col pl-2 pt-1">
              {/* Row 1: JEKYLL */}
              <div className="flex items-center">
                <span 
                  className="font-stencil tracking-wider text-2xl sm:text-[30px] font-black text-white leading-none select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                  style={{
                    letterSpacing: '0.06em',
                    textShadow: '2px 2px 0px #000, -1px -1px 0px #000',
                  }}
                >
                  JEKYLL
                </span>
              </div>

              {/* Row 2: & HYDE */}
              <div className="flex items-center gap-1.5 -mt-1 pl-0.5">
                <span 
                  className="font-stencil text-base sm:text-xl font-bold text-white leading-none"
                  style={{ textShadow: '1px 1px 0px #000' }}
                >
                  &amp;
                </span>
                <span 
                  className="font-brush tracking-wider text-2xl sm:text-[28px] font-bold text-[#A81928] uppercase leading-none drop-shadow-[0_0_8px_rgba(168,25,40,0.6)] select-none"
                  style={{
                    transform: 'rotate(-2deg)',
                    display: 'inline-block',
                    letterSpacing: '0.08em',
                  }}
                >
                  HYDE
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Exact Mechanical Toggle Pill */}
        <div className="flex flex-col items-center gap-1.5">
          <MechanicalToggle
            currentPersona={currentPersona}
            onChange={onChangePersona}
            triggerScreenShake={triggerScreenShake}
          />
          
          {/* Quick Sub-Modes (Split Dual / Spectrum) */}
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <button
              onClick={() => onChangePersona(currentPersona === 'split' ? 'jekyll' : 'split')}
              className={`px-2.5 py-0.5 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                currentPersona === 'split'
                  ? 'bg-white text-black font-bold border-white shadow-[0_0_8px_rgba(255,255,255,0.4)]'
                  : 'bg-[#121216]/80 text-[#8E8E98] border-[#25252E] hover:text-white hover:border-white/30'
              }`}
            >
              <Split className="w-3 h-3" />
              <span>Split Mode</span>
            </button>

            <button
              onClick={onToggleSpectrum}
              className={`px-2.5 py-0.5 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                isSpectrumOpen || currentPersona === 'spectrum'
                  ? 'bg-[#8E1624] text-white font-bold border-[#A81928] shadow-[0_0_8px_rgba(142,22,36,0.5)]'
                  : 'bg-[#121216]/80 text-[#8E8E98] border-[#25252E] hover:text-white hover:border-[#8E1624]/40'
              }`}
            >
              <Sliders className="w-3 h-3" />
              <span>Spectrum Calibration</span>
            </button>
          </div>
        </div>

        {/* Right Tools & Controls */}
        <div className="flex items-center gap-2.5 select-none">
          {/* Creepy ambient soundtrack toggle */}
          <button
            onClick={toggleMusic}
            title={isMusicPlaying ? 'Stop creepy ambient soundtrack' : 'Play slow creepy ambient drone soundtrack'}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
              isMusicPlaying
                ? 'bg-[#8E1624]/90 border-[#A81928] text-white shadow-[0_0_12px_rgba(168,25,40,0.6)] animate-pulse'
                : 'bg-[#121216]/80 border-[#22222A] text-white/70 hover:text-white hover:border-[#8E1624]/60'
            }`}
          >
            <Music className={`w-4 h-4 ${isMusicPlaying ? 'text-white' : 'text-gray-400'}`} />
          </button>

          {/* Audio sound effects toggle */}
          <button
            onClick={toggleSound}
            title={muted ? 'Unmute audio effects' : 'Mute audio effects'}
            className="w-9 h-9 rounded-full bg-[#121216]/80 border border-[#22222A] text-white/70 hover:text-white hover:border-[#8E1624]/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Reset / Purge shared memory */}
          <button
            onClick={onClearMemory}
            title="Purge conversation memory"
            className="w-9 h-9 rounded-full bg-[#121216]/80 border border-[#22222A] text-white/70 hover:text-[#A81928] hover:border-[#A81928]/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
