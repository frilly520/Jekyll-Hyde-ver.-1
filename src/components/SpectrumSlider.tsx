import React from 'react';
import { X, Sliders, Flame, Heart } from 'lucide-react';
import { Persona } from '../types';

interface SpectrumSliderProps {
  isOpen: boolean;
  onClose: () => void;
  spectrumValue: number;
  onChangeSpectrum: (value: number) => void;
  onApplySpectrum: () => void;
  activePersona: Persona;
}

export const SpectrumSlider: React.FC<SpectrumSliderProps> = ({
  isOpen,
  onClose,
  spectrumValue,
  onChangeSpectrum,
  onApplySpectrum,
  activePersona,
}) => {
  if (!isOpen) return null;

  const jekyllPercent = 100 - spectrumValue;
  const hydePercent = spectrumValue;

  const presets = [
    { label: '100% Jekyll', val: 0 },
    { label: '75% J / 25% H', val: 25 },
    { label: '50% / 50% Balance', val: 50 },
    { label: '25% J / 75% H', val: 75 },
    { label: '100% Hyde', val: 100 },
  ];

  return (
    <div className="relative z-20 w-full max-w-3xl mx-auto px-4 py-3 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="bg-[#0D0D10] border border-[#2B2B35] rounded-2xl p-4 sm:p-5 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#202026] mb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#A81928]" />
            <span className="text-xs font-mono font-bold tracking-wider text-white uppercase">
              Personality Spectrum Calibration
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-[#727280] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic ratio visualizer */}
        <div className="flex items-center justify-between font-mono text-xs mb-3">
          <div className="flex items-center gap-1.5 text-[#8E1624] font-bold">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Dr. Jekyll: {jekyllPercent}%</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#A81928] font-bold">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>Mr. Hyde: {hydePercent}%</span>
          </div>
        </div>

        {/* Range Slider Track */}
        <div className="relative mb-4">
          <input
            id="spectrum-range-slider"
            type="range"
            min="0"
            max="100"
            step="5"
            value={spectrumValue}
            onChange={(e) => onChangeSpectrum(Number(e.target.value))}
            className="w-full h-2.5 bg-[#181820] rounded-lg appearance-none cursor-pointer accent-[#A81928]"
            style={{
              background: `linear-gradient(to right, #8E1624 0%, #8E1624 ${jekyllPercent}%, #A81928 ${jekyllPercent}%, #A81928 100%)`
            }}
          />
        </div>

        {/* Quick Presets */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
          {presets.map((preset) => (
            <button
              key={preset.val}
              onClick={() => onChangeSpectrum(preset.val)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-mono tracking-tight transition-all cursor-pointer ${
                spectrumValue === preset.val
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-[#181820] text-[#8E8E98] hover:text-white hover:bg-[#22222C]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Apply & Status */}
        <div className="flex items-center justify-between pt-2 border-t border-[#1C1C22]">
          <span className="text-[11px] font-mono text-[#787884]">
            {activePersona === 'spectrum' ? 'Mode Active: Custom Spectrum Blend' : 'Click activate to use blended persona'}
          </span>
          <button
            id="apply-spectrum-button"
            onClick={onApplySpectrum}
            className="px-4 py-1.5 rounded-xl bg-[#8E1624] text-white text-xs font-mono font-bold hover:bg-[#A81928] transition-colors cursor-pointer"
          >
            Activate Spectrum Blend
          </button>
        </div>
      </div>
    </div>
  );
};
