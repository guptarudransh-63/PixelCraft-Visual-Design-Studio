import React, { useState } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { Maximize2, Instagram, Youtube, Presentation, FileText, Check } from 'lucide-react';

const PRESETS = [
  { id: 'instagram-post', name: 'Instagram Post', width: 1080, height: 1080, ratio: '1:1' },
  { id: 'instagram-story', name: 'Instagram Story', width: 1080, height: 1920, ratio: '9:16' },
  { id: 'youtube-thumbnail', name: 'YouTube Thumbnail', width: 1280, height: 720, ratio: '16:9' },
  { id: 'presentation', name: 'Presentation (16:9)', width: 1920, height: 1080, ratio: '16:9' },
  { id: 'poster', name: 'Poster (A4)', width: 1200, height: 1600, ratio: '3:4' },
  { id: 'business-card', name: 'Business Card', width: 1050, height: 600, ratio: '7:4' },
];

export const ResizeModal = ({ isOpen, onClose }) => {
  const { project, updateProjectMeta, canvasInstance } = useEditorStore();

  const [width, setWidth] = useState(project?.width || 1080);
  const [height, setHeight] = useState(project?.height || 1080);

  if (!isOpen || !project) return null;

  const handleApply = (newW, newH) => {
    const w = Number(newW) || project.width;
    const h = Number(newH) || project.height;

    updateProjectMeta({ width: w, height: h });

    if (canvasInstance) {
      canvasInstance.setWidth(w);
      canvasInstance.setHeight(h);
      canvasInstance.renderAll();
      canvasInstance.fire('object:modified');
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
              <Maximize2 className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Resize Canvas</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 font-bold"
          >
            ✕
          </button>
        </div>

        {/* Custom Width & Height Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Width (px)
            </label>
            <input
              type="number"
              min="100"
              max="5000"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Height (px)
            </label>
            <input
              type="number"
              min="100"
              max="5000"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-bold"
            />
          </div>
        </div>

        {/* Presets List */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Standard Presets
          </label>
          <div className="space-y-1.5 max-h-56 overflow-y-auto">
            {PRESETS.map((pst) => (
              <button
                key={pst.id}
                onClick={() => {
                  setWidth(pst.width);
                  setHeight(pst.height);
                  handleApply(pst.width, pst.height);
                }}
                className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50 flex items-center justify-between text-left transition-all"
              >
                <div>
                  <p className="text-xs font-bold text-slate-800">{pst.name}</p>
                  <p className="text-[11px] text-slate-400">{pst.width} × {pst.height} px • {pst.ratio}</p>
                </div>
                <span className="text-xs font-bold text-brand-600">Apply</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={() => handleApply(width, height)}
            className="px-5 py-2 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm"
          >
            Resize
          </button>
        </div>
      </div>
    </div>
  );
};
