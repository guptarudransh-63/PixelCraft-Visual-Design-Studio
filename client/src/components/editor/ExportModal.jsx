import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { useEditorStore } from '../../store/editorStore';
import {
  exportCanvasToRaster,
  exportCanvasToSVG,
  exportProjectToPDF,
} from '../../utils/exportUtils';
import {
  Download,
  Image as ImageIcon,
  FileText,
  FileCode,
  Check,
  Sparkles,
  Loader2,
} from 'lucide-react';

const FORMATS = [
  { id: 'png', name: 'PNG', desc: 'High quality raster image with transparency support', icon: ImageIcon },
  { id: 'jpeg', name: 'JPEG', desc: 'Compact file size ideal for social media and sharing', icon: ImageIcon },
  { id: 'webp', name: 'WebP', desc: 'Modern web image format with excellent compression', icon: ImageIcon },
  { id: 'svg', name: 'SVG', desc: 'Lossless vector graphics format preserving paths and text', icon: FileCode },
  { id: 'pdf', name: 'PDF', desc: 'Multi-page document format for print and presentations', icon: FileText },
];

export const ExportModal = ({ isOpen, onClose }) => {
  const { canvasInstance, project } = useEditorStore();

  const [format, setFormat] = useState('png');
  const [multiplier, setMultiplier] = useState(1);
  const [quality, setQuality] = useState(0.95);
  const [transparent, setTransparent] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleExport = async () => {
    if (!canvasInstance) return;

    setIsExporting(true);
    const filename = (project?.title || 'design').replace(/[^a-zA-Z0-9_-]/g, '_');

    try {
      if (format === 'svg') {
        exportCanvasToSVG(canvasInstance, filename);
      } else if (format === 'pdf') {
        await exportProjectToPDF(project, filename);
      } else {
        exportCanvasToRaster(canvasInstance, {
          format,
          multiplier: Number(multiplier),
          quality: Number(quality),
          transparent,
          filename,
        });
      }

      // Celebratory confetti burst!
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });

      onClose();
    } catch (err) {
      alert(`Export error: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Export Your Design</h3>
              <p className="text-xs text-slate-500">Choose file type and resolution settings</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        {/* Format Selector Grid */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
            File Format
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {FORMATS.map((fmt) => {
              const Icon = fmt.icon;
              const isSelected = format === fmt.id;
              return (
                <button
                  key={fmt.id}
                  onClick={() => setFormat(fmt.id)}
                  className={`p-3 rounded-2xl border text-left flex items-start space-x-3 transition-all ${
                    isSelected
                      ? 'bg-brand-50 border-brand-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-900">{fmt.name}</span>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{fmt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resolution / Multiplier (for PNG/JPEG/WebP) */}
        {(format === 'png' || format === 'jpeg' || format === 'webp') && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Resolution Scale
              </label>
              <span className="text-xs font-semibold text-brand-600">
                {Math.round(project.width * multiplier)} × {Math.round(project.height * multiplier)} px
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setMultiplier(1)}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  multiplier === 1 ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                1× (Standard)
              </button>
              <button
                onClick={() => setMultiplier(2)}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  multiplier === 2 ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                2× (Retina HD)
              </button>
              <button
                onClick={() => setMultiplier(3)}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                  multiplier === 3 ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                3× (Print Ultra)
              </button>
            </div>

            {format === 'png' && (
              <label className="flex items-center space-x-2.5 pt-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={transparent}
                  onChange={(e) => setTransparent(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Transparent background (removes background fill)
                </span>
              </label>
            )}
          </div>
        )}

        {/* PDF Multi-page notice */}
        {format === 'pdf' && (
          <div className="p-3 bg-brand-50 rounded-2xl border border-brand-200 text-xs text-brand-800">
            Exporting as PDF will automatically assemble all <strong>{project.pages?.length || 1} pages</strong> in your project into a high-resolution multi-page presentation document.
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="px-6 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md shadow-brand-500/25 active:scale-95 transition-all inline-flex items-center space-x-2"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download {format.toUpperCase()}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
