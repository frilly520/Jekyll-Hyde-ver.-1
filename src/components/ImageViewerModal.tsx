import React from 'react';
import { X, Download, ZoomIn, Sparkles, Flame, Brain } from 'lucide-react';

interface ImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
  caption?: string;
  onTransform?: (imageUrl: string) => void;
  onAskJekyll?: (imageUrl: string) => void;
  onAskHyde?: (imageUrl: string) => void;
}

export const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  caption,
  onTransform,
  onAskJekyll,
  onAskHyde,
}) => {
  if (!isOpen || !imageUrl) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `jekyll-hyde-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative max-w-4xl w-full bg-[#0E0E12] border-2 border-[#8E1624] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#25252E] bg-[#121216]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#A81928] animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-wider text-white font-bold">
              Visual Artifact Inspection
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              title="Download image"
              className="p-1.5 rounded-lg bg-[#1C1C22] text-white/80 hover:text-white hover:bg-[#252530] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              title="Close viewer"
              className="p-1.5 rounded-lg bg-[#1C1C22] text-white/80 hover:text-white hover:bg-[#8E1624] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Image Display */}
        <div className="relative flex-1 flex items-center justify-center p-4 bg-[#08080A] overflow-hidden">
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff15_1px,transparent_1px),linear-gradient(to_bottom,#ffffff15_1px,transparent_1px)] bg-[size:16px_16px]" />
          
          <img
            src={imageUrl}
            alt="Expanded view"
            referrerPolicy="no-referrer"
            className="max-h-[60vh] sm:max-h-[68vh] max-w-full object-contain rounded-lg border border-[#22222A] shadow-2xl relative z-10"
          />
        </div>

        {/* Footer & Actions */}
        <div className="px-5 py-3.5 border-t border-[#25252E] bg-[#121216] flex flex-col sm:flex-row items-center justify-between gap-3">
          {caption ? (
            <p className="text-xs font-mono text-[#A0A0AA] line-clamp-2 max-w-md">
              {caption}
            </p>
          ) : (
            <span className="text-[11px] font-mono text-[#6E6E78]">
              High-resolution consciousness artifact
            </span>
          )}

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {onAskJekyll && (
              <button
                onClick={() => {
                  onClose();
                  onAskJekyll(imageUrl);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#181822] hover:bg-[#222230] border border-[#2F2F3D] text-xs font-mono text-[#C0C0D0] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Brain className="w-3.5 h-3.5 text-[#8E1624]" />
                <span>Examine with Jekyll</span>
              </button>
            )}

            {onAskHyde && (
              <button
                onClick={() => {
                  onClose();
                  onAskHyde(imageUrl);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#181822] hover:bg-[#2A0F14] border border-[#3A141A] text-xs font-mono text-[#E0B0B8] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-[#A81928]" />
                <span>Roast with Hyde</span>
              </button>
            )}

            {onTransform && (
              <button
                onClick={() => {
                  onClose();
                  onTransform(imageUrl);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#8E1624] hover:bg-[#A81928] text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Trash Polka Transform</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
