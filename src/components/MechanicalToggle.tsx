import React from 'react';
import { Persona } from '../types';
import { sound } from '../utils/audio';

interface MechanicalToggleProps {
  currentPersona: Persona;
  onChange: (persona: Persona) => void;
  triggerScreenShake: () => void;
}

export const MechanicalToggle: React.FC<MechanicalToggleProps> = ({
  currentPersona,
  onChange,
  triggerScreenShake,
}) => {
  const isJekyll = currentPersona === 'jekyll';
  const isHyde = currentPersona === 'hyde';

  const handleToggleToJekyll = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentPersona !== 'jekyll') {
      sound.playJekyllSwitch();
      onChange('jekyll');
    }
  };

  const handleToggleToHyde = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentPersona !== 'hyde') {
      sound.playHydeSwitch();
      triggerScreenShake();
      onChange('hyde');
    }
  };

  const handlePuckClick = () => {
    if (isJekyll) {
      sound.playHydeSwitch();
      triggerScreenShake();
      onChange('hyde');
    } else {
      sound.playJekyllSwitch();
      onChange('jekyll');
    }
  };

  return (
    <div className="relative inline-flex items-center justify-center select-none py-2 px-6">
      
      {/* 1. TOP-LEFT CONSTRUCTIVIST ARCHITECTURAL GRID (Exact replica from Image 1) */}
      <div className="absolute -left-6 -top-4 w-[58%] h-[135%] pointer-events-none z-0">
        {/* Main top horizontal red guide line */}
        <div className="absolute top-1 -left-2 w-[110%] h-[1.5px] bg-[#9E1422]" />
        {/* Left vertical crosshair red line */}
        <div className="absolute -top-3 left-3 w-[1.5px] h-[125%] bg-[#9E1422]" />
        {/* Secondary inner vertical tick */}
        <div className="absolute top-1 left-16 w-[1px] h-4 bg-[#9E1422]/60" />
        {/* Bottom horizontal accent line */}
        <div className="absolute -bottom-1 -left-4 w-12 h-[2px] bg-[#9E1422]" />
        {/* Bottom solid red rectangle block under left capsule */}
        <div className="absolute -bottom-3 left-14 w-28 sm:w-36 h-5 sm:h-6 bg-[#9E1422] opacity-95" />
      </div>

      {/* 2. EXPLOSIVE BLACK INK SPLATTER & GEOMETRIC SPIKES (Exact replica from Image 1 & 2) */}
      <div className="absolute -right-10 -top-8 w-[65%] h-[150%] pointer-events-none z-0 overflow-visible">
        <svg viewBox="0 0 320 200" className="w-full h-full text-black fill-current overflow-visible">
          {/* Sharp constructivist triangles radiating out */}
          <polygon points="120,45 80,10 140,25" fill="#000000" />
          <polygon points="180,30 220,5 190,45" fill="#000000" />
          <polygon points="240,60 290,20 255,80" fill="#000000" />
          <polygon points="210,130 280,165 225,145" fill="#000000" />
          <polygon points="140,140 160,195 125,160" fill="#000000" />
          <polygon points="100,120 70,170 95,135" fill="#000000" />

          {/* Sharp linear spike lines */}
          <line x1="160" y1="60" x2="250" y2="10" stroke="#000000" strokeWidth="2.5" />
          <line x1="180" y1="70" x2="280" y2="40" stroke="#000000" strokeWidth="2" />
          <line x1="200" y1="100" x2="310" y2="120" stroke="#000000" strokeWidth="3" />
          <line x1="190" y1="120" x2="270" y2="180" stroke="#000000" strokeWidth="2.5" />
          <line x1="130" y1="130" x2="100" y2="190" stroke="#000000" strokeWidth="2" />

          {/* Main heavy splatter mass */}
          <path d="M120,70 C140,30 190,20 210,50 C240,40 270,70 260,110 C280,140 240,175 200,160 C170,185 130,165 135,135 C100,130 105,85 120,70 Z" fill="#000000" />
          
          {/* Satellite ink droplets */}
          <circle cx="210" cy="15" r="7" fill="#000000" />
          <circle cx="265" cy="35" r="5" fill="#000000" />
          <circle cx="295" cy="75" r="6" fill="#000000" />
          <circle cx="280" cy="140" r="8" fill="#000000" />
          <circle cx="250" cy="175" r="5.5" fill="#000000" />
          <circle cx="180" cy="190" r="4.5" fill="#000000" />
          <circle cx="145" cy="15" r="5" fill="#000000" />
          <circle cx="95" cy="30" r="4" fill="#000000" />
          <circle cx="75" cy="95" r="3.5" fill="#000000" />
          <circle cx="310" cy="110" r="3" fill="#000000" />
          <circle cx="230" cy="195" r="3.5" fill="#000000" />
        </svg>
      </div>

      {/* 3. MAIN DUAL-CAPSULE BODY (Exact shape, proportions and colors from Image 1) */}
      <div 
        id="mechanical-capsule-toggle"
        className="relative w-[310px] sm:w-[360px] md:w-[410px] h-[78px] sm:h-[86px] rounded-full cursor-pointer transition-all duration-300 z-10 overflow-hidden flex items-center border-[3.5px] border-black shadow-[0_4px_25px_rgba(0,0,0,0.8)]"
        style={{
          background: 'linear-gradient(to right, #9E1422 50%, #000000 50%)'
        }}
      >
        {/* Outer Grunge / Distressed Border Overlay */}
        <div className="absolute inset-0 rounded-full border border-black/80 pointer-events-none z-20" />

        {/* LEFT HALF: JEKYLL (Crimson Red, White Serif "Jekyll", Distressed Black Inner Ring) */}
        <div 
          onClick={handleToggleToJekyll}
          className="relative w-1/2 h-full rounded-l-full flex items-center justify-start pl-7 sm:pl-9 z-10 group"
          title="Switch to Dr. Henry Jekyll"
        >
          {/* Distressed Inner Black Hairline (from Image 1) */}
          <div className="absolute inset-2 sm:inset-2.5 rounded-l-full border-[1.5px] border-black/85 pointer-events-none" />
          
          {/* Subtle grunge scratch marks inside Jekyll's red chamber */}
          <div className="absolute top-2 left-10 w-16 h-[1px] bg-black/40 pointer-events-none" />
          <div className="absolute bottom-3 left-8 w-20 h-[1px] bg-black/40 pointer-events-none" />

          {/* Typography: "Jekyll" in clean serif font */}
          <span 
            className={`font-jekyll-serif tracking-normal text-3xl sm:text-4xl font-semibold transition-all duration-300 ${
              isJekyll 
                ? 'text-white scale-105 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]' 
                : 'text-white/80 group-hover:text-white group-hover:scale-100 scale-95'
            }`}
            style={{
              fontFamily: "'Cormorant Garamond', 'Cinzel', Georgia, serif",
              letterSpacing: '0.02em',
            }}
          >
            Jekyll
          </span>
        </div>

        {/* RIGHT HALF: HYDE (Black, White Grunge "HydE", Inner Red/Grunge Accents) */}
        <div 
          onClick={handleToggleToHyde}
          className="relative w-1/2 h-full rounded-r-full flex items-center justify-end pr-6 sm:pr-8 z-10 group overflow-hidden"
          title="Switch to Mr. Edward Hyde"
        >
          {/* Inner Distressed Border */}
          <div className="absolute inset-2 sm:inset-2.5 rounded-r-full border-[1.5px] border-[#9E1422]/60 pointer-events-none" />

          {/* Typography: "HydE" in scratchy white brush/marker font */}
          <span 
            className={`font-hyde-brush tracking-wide text-3xl sm:text-4xl font-bold uppercase transition-all duration-300 relative z-20 ${
              isHyde 
                ? 'text-white scale-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' 
                : 'text-white/75 group-hover:text-white group-hover:scale-100 scale-95'
            }`}
            style={{
              fontFamily: "'Sedgwick Ave Display', 'Rock Salt', 'Permanent Marker', cursive",
              transform: 'rotate(-2deg)',
              display: 'inline-block',
            }}
          >
            HydE
          </span>
        </div>

        {/* 4. CENTER MECHANICAL PUCK / SLIDER SWITCH (Exact split disk from Image 1) */}
        <div 
          onClick={handlePuckClick}
          className={`absolute top-1 h-[68px] sm:h-[76px] w-[68px] sm:w-[76px] rounded-full transition-all duration-300 cubic-bezier(0.34, 1.56, 0.64, 1) z-30 cursor-grab active:cursor-grabbing flex items-center justify-center ${
            isJekyll 
              ? 'left-[120px] sm:left-[142px] md:left-[167px] translate-x-[-75px] sm:translate-x-[-90px] md:translate-x-[-105px]' 
              : isHyde 
              ? 'left-[120px] sm:left-[142px] md:left-[167px] translate-x-[75px] sm:translate-x-[90px] md:translate-x-[105px]'
              : 'left-[120px] sm:left-[142px] md:left-[167px]'
          }`}
        >
          {/* Outer Black Disc with Red Rim (Matching Image 1's circular puck) */}
          <div className="w-full h-full rounded-full bg-black border-[3px] border-[#9E1422] shadow-[0_0_15px_rgba(0,0,0,0.9)] flex items-center justify-center overflow-hidden">
            {/* Split Disc Graphic inside the Puck */}
            <div className="relative w-full h-full flex items-center">
              {/* Left puck half */}
              <div className="w-1/2 h-full bg-black border-r border-[#9E1422] flex items-center justify-end pr-1">
                <div className="w-4 h-8 rounded-l-full border-l-2 border-t-2 border-b-2 border-[#9E1422] opacity-80" />
              </div>
              {/* Right puck half */}
              <div className="w-1/2 h-full bg-black flex items-center justify-start pl-1">
                <div className="w-4 h-8 rounded-r-full border-r-2 border-t-2 border-b-2 border-[#9E1422] opacity-80" />
              </div>
              {/* Center Core dot */}
              <div className="absolute inset-0 m-auto w-3 h-3 rounded-full bg-[#9E1422] shadow-[0_0_6px_#9E1422]" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
