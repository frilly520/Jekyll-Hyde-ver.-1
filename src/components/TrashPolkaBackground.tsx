import React from 'react';

export const TrashPolkaBackground: React.FC<{ activePersona: string }> = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      
      {/* Fine subtle background grid */}
      <div className="absolute inset-0 trash-polka-grid opacity-25" />

      {/* 1. TOP-LEFT RED BLOOD SPLATTER BURST (From Image 2) */}
      <div className="absolute -top-12 -left-12 w-80 sm:w-96 h-80 sm:h-96 text-[#A81928] opacity-90">
        <svg viewBox="0 0 300 300" className="w-full h-full fill-current">
          {/* Central heavy droplet splash */}
          <circle cx="90" cy="90" r="55" />
          {/* Spikes & dripping branches */}
          <path d="M90,35 C130,20 180,50 160,100 C210,110 200,180 150,165 C135,210 70,200 65,150 C20,135 25,75 90,35 Z" opacity="0.9" />
          {/* Satellite blood droplets */}
          <circle cx="210" cy="50" r="8" />
          <circle cx="245" cy="85" r="5.5" />
          <circle cx="190" cy="195" r="7" />
          <circle cx="130" cy="245" r="6" />
          <circle cx="45" cy="210" r="9" />
          <circle cx="20" cy="150" r="5" />
          <circle cx="15" cy="80" r="7" />
          <circle cx="70" cy="25" r="4.5" />
          <circle cx="260" cy="140" r="4" />
        </svg>
      </div>

      {/* 2. TOP-RIGHT CORNER RED SPLATTERS & DROPLETS (From Image 2) */}
      <div className="absolute -top-10 -right-10 w-72 sm:w-80 h-72 sm:h-80 text-[#A81928] opacity-80">
        <svg viewBox="0 0 250 250" className="w-full h-full fill-current">
          <circle cx="180" cy="70" r="40" />
          <circle cx="120" cy="40" r="14" />
          <circle cx="80" cy="65" r="8" />
          <circle cx="140" cy="130" r="9" />
          <circle cx="190" cy="160" r="6" />
          <circle cx="225" cy="120" r="7" />
          <circle cx="60" cy="30" r="4.5" />
          <circle cx="105" cy="100" r="5" />
        </svg>
      </div>

      {/* 3. LEFT MARGIN TECHNICAL STENCIL & GLYPHS (Exact replica from Image 2) */}
      <div className="absolute left-4 sm:left-6 top-1/3 -translate-y-12 text-[#A81928] font-mono select-none flex flex-col gap-1">
        {/* Top timestamp line */}
        <div className="flex items-center gap-2 text-[11px] tracking-widest text-[#9E1422]">
          <span className="w-1.5 h-3 bg-[#9E1422] inline-block" />
          <span>11.35.06</span>
        </div>
        {/* Splatter dot on the line */}
        <div className="w-2.5 h-2.5 rounded-full bg-[#A81928] my-4 ml-1 shadow-[0_0_8px_#A81928]" />
      </div>

      {/* 4. LEFT LOWER LATIN GLYPHS (Exact replica from Image 2) */}
      <div className="absolute left-4 sm:left-6 bottom-24 text-left font-mono select-none">
        {/* Numbers 13 and 0 */}
        <div className="text-white text-xs font-bold leading-tight tracking-wider mb-1.5 opacity-90">
          <div>13</div>
          <div className="text-[#888894]">0</div>
        </div>

        {/* VERITAS IN DUALITATE with glyph markers */}
        <div className="flex flex-col gap-0.5 text-[10px] tracking-[0.2em] uppercase font-bold">
          <div className="flex items-center gap-1.5 text-[#A81928]">
            <span className="text-[8px]">❖</span>
            <span>VERITAS</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#A81928]">
            <span className="text-[8px]">❖</span>
            <span>IN</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#A81928]">
            <span className="text-[8px]">❖</span>
            <span>DUALITATE</span>
          </div>
        </div>
      </div>

      {/* 5. BOTTOM-RIGHT CORNER GEOMETRIC ASTROLABE COMPASS & LARGE BLOOD SPLATTER (From Image 2) */}
      <div className="absolute -bottom-20 -right-20 w-96 sm:w-[480px] h-96 sm:h-[480px]">
        {/* White fine line geometric astrolabe / circular compass diagram */}
        <svg viewBox="0 0 400 400" className="w-full h-full stroke-white/20 fill-none">
          {/* Concentric rings */}
          <circle cx="280" cy="280" r="160" strokeWidth="1" strokeDasharray="6 4" />
          <circle cx="280" cy="280" r="125" strokeWidth="1.2" />
          <circle cx="280" cy="280" r="90" strokeWidth="0.8" />
          <circle cx="280" cy="280" r="50" strokeWidth="0.6" strokeDasharray="3 3" />
          {/* Cross lines and angle rays */}
          <line x1="80" y1="280" x2="400" y2="280" strokeWidth="0.8" />
          <line x1="280" y1="80" x2="280" y2="400" strokeWidth="0.8" />
          <line x1="140" y1="140" x2="400" y2="400" strokeWidth="0.6" />
          <line x1="140" y1="400" x2="400" y2="140" strokeWidth="0.6" strokeDasharray="4 4" />
          {/* Outer triangle construct */}
          <polygon points="280,100 400,340 160,340" strokeWidth="0.75" />
        </svg>

        {/* Heavy Red Blood Splatter exploding over the compass */}
        <div className="absolute inset-0 text-[#A81928] fill-current opacity-85">
          <svg viewBox="0 0 400 400" className="w-full h-full">
            {/* Main massive pool */}
            <circle cx="310" cy="310" r="75" />
            <path d="M310,230 C360,200 400,260 380,320 C410,360 370,410 300,390 C250,400 230,340 250,290 C220,250 260,210 310,230 Z" />
            {/* Spray droplets */}
            <circle cx="220" cy="250" r="11" />
            <circle cx="180" cy="280" r="8" />
            <circle cx="210" cy="360" r="9.5" />
            <circle cx="250" cy="200" r="7" />
            <circle cx="340" cy="180" r="8.5" />
            <circle cx="140" cy="310" r="6" />
            <circle cx="160" cy="230" r="5" />
            <circle cx="120" cy="270" r="4.5" />
            <circle cx="280" cy="160" r="5.5" />
          </svg>
        </div>
      </div>

    </div>
  );
};
