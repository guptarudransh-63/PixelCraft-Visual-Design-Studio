import React, { useState, useEffect } from 'react';
import { fabric } from 'fabric';
import { useEditorStore } from '../../store/editorStore';
import {
  alignSelection,
  duplicateActiveObject,
  deleteActiveObject,
  bringToFront,
  sendToBack,
  bringForward,
  sendBackward,
} from '../../utils/canvasUtils';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Copy,
  Trash2,
  Lock,
  Unlock,
  Layers,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ChevronsDown,
  FlipHorizontal,
  FlipVertical,
  Sliders,
  AlignHorizontalDistributeCenter,
} from 'lucide-react';

const FONTS = [
  'Montserrat',
  'Inter',
  'Roboto',
  'Poppins',
  'Playfair Display',
  'Oswald',
  'Dancing Script',
  'Merriweather',
];

export const PropertiesPanel = () => {
  const { canvasInstance, activeObject, saveCurrentPageCanvas, setSaveStatus } = useEditorStore();

  // Local state synced with active object
  const [fillColor, setFillColor] = useState('#000000');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const [fontSize, setFontSize] = useState(32);
  const [fontFamily, setFontFamily] = useState('Montserrat');
  const [fontWeight, setFontWeight] = useState('normal');
  const [fontStyle, setFontStyle] = useState('normal');
  const [underline, setUnderline] = useState(false);
  const [textAlign, setTextAlign] = useState('left');
  const [lineHeight, setLineHeight] = useState(1.2);
  const [charSpacing, setCharSpacing] = useState(0);
  const [rx, setRx] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    if (!activeObject) return;

    setFillColor(activeObject.fill || '#000000');
    setStrokeColor(activeObject.stroke || '#000000');
    setStrokeWidth(activeObject.strokeWidth || 0);
    setOpacity(activeObject.opacity !== undefined ? activeObject.opacity : 1);
    setIsLocked(!!activeObject.lockMovementX);

    if (activeObject.type === 'textbox' || activeObject.type === 'i-text') {
      setFontSize(activeObject.fontSize || 32);
      setFontFamily(activeObject.fontFamily || 'Montserrat');
      setFontWeight(activeObject.fontWeight || 'normal');
      setFontStyle(activeObject.fontStyle || 'normal');
      setUnderline(!!activeObject.underline);
      setTextAlign(activeObject.textAlign || 'left');
      setLineHeight(activeObject.lineHeight || 1.2);
      setCharSpacing(activeObject.charSpacing || 0);
    }

    if (activeObject.type === 'rect') {
      setRx(activeObject.rx || 0);
    }
  }, [activeObject]);

  const updateProp = (key, value) => {
    if (!activeObject || !canvasInstance) return;

    activeObject.set(key, value);
    activeObject.setCoords();
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  if (!activeObject) {
    return (
      <aside className="w-64 h-full bg-white border-l border-slate-200 p-4 select-none flex flex-col justify-between text-slate-400 text-xs">
        <div className="space-y-4">
          <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Canvas Info</h3>
          <p className="text-slate-500 leading-relaxed">
            Select any element on the canvas to inspect and customize its typography, colors, borders, and layer positions.
          </p>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-500 space-y-1">
          <p className="font-semibold text-slate-700">Quick Shortcuts:</p>
          <p>• Cmd+Z : Undo</p>
          <p>• Cmd+Shift+Z : Redo</p>
          <p>• Cmd+D : Duplicate</p>
          <p>• Backspace : Delete</p>
        </div>
      </aside>
    );
  }

  const isText = activeObject.type === 'textbox' || activeObject.type === 'i-text';
  const isImage = activeObject.type === 'image';
  const isRect = activeObject.type === 'rect';

  const toggleLock = () => {
    const newLock = !isLocked;
    activeObject.set({
      lockMovementX: newLock,
      lockMovementY: newLock,
      lockRotation: newLock,
      lockScalingX: newLock,
      lockScalingY: newLock,
    });
    setIsLocked(newLock);
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  const handleFlipH = () => {
    activeObject.set('flipX', !activeObject.flipX);
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  const handleFlipV = () => {
    activeObject.set('flipY', !activeObject.flipY);
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  return (
    <aside className="w-68 h-full bg-white border-l border-slate-200 flex flex-col z-10 select-none shadow-sm overflow-y-auto">
      <div className="p-4 space-y-5 flex-1">
        {/* Header / Type */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <span className="text-xs font-black uppercase tracking-wider text-brand-600">
            {activeObject.name || activeObject.type}
          </span>
          <div className="flex items-center space-x-1">
            <button
              onClick={toggleLock}
              className={`p-1.5 rounded-lg border transition-colors ${
                isLocked ? 'bg-amber-50 border-amber-300 text-amber-600' : 'text-slate-400 hover:text-slate-700'
              }`}
              title={isLocked ? 'Unlock Element' : 'Lock Element'}
            >
              {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => duplicateActiveObject(canvasInstance)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Duplicate (Cmd+D)"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => deleteActiveObject(canvasInstance)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Delete (Backspace)"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Text Properties */}
        {isText && (
          <div className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Font Family
              </label>
              <select
                value={fontFamily}
                onChange={(e) => {
                  setFontFamily(e.target.value);
                  updateProp('fontFamily', e.target.value);
                }}
                className="w-full text-xs font-semibold px-2.5 py-2 border border-slate-300 rounded-lg bg-white"
              >
                {FONTS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: f }}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Size
                </label>
                <input
                  type="number"
                  min="8"
                  max="240"
                  value={fontSize}
                  onChange={(e) => {
                    const sz = Number(e.target.value);
                    setFontSize(sz);
                    updateProp('fontSize', sz);
                  }}
                  className="w-full text-xs font-bold px-2 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Color
                </label>
                <div className="flex items-center space-x-1.5">
                  <input
                    type="color"
                    value={fillColor}
                    onChange={(e) => {
                      setFillColor(e.target.value);
                      updateProp('fill', e.target.value);
                    }}
                    className="w-8 h-8 rounded-lg cursor-pointer border-0"
                  />
                  <span className="text-[11px] font-mono text-slate-600 uppercase truncate">
                    {fillColor}
                  </span>
                </div>
              </div>
            </div>

            {/* Style toggles: Bold, Italic, Underline, Align */}
            <div className="flex items-center space-x-1 pt-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => {
                  const val = fontWeight === 'bold' || fontWeight === '800' || fontWeight === '900' ? 'normal' : 'bold';
                  setFontWeight(val);
                  updateProp('fontWeight', val);
                }}
                className={`p-1.5 rounded-lg flex-1 flex justify-center ${
                  fontWeight === 'bold' || fontWeight === '800' || fontWeight === '900'
                    ? 'bg-white shadow-xs text-brand-600 font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const val = fontStyle === 'italic' ? 'normal' : 'italic';
                  setFontStyle(val);
                  updateProp('fontStyle', val);
                }}
                className={`p-1.5 rounded-lg flex-1 flex justify-center ${
                  fontStyle === 'italic'
                    ? 'bg-white shadow-xs text-brand-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const val = !underline;
                  setUnderline(val);
                  updateProp('underline', val);
                }}
                className={`p-1.5 rounded-lg flex-1 flex justify-center ${
                  underline ? 'bg-white shadow-xs text-brand-600' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Underline className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-slate-200 mx-1" />
              <button
                onClick={() => {
                  setTextAlign('left');
                  updateProp('textAlign', 'left');
                }}
                className={`p-1.5 rounded-lg flex-1 flex justify-center ${
                  textAlign === 'left' ? 'bg-white shadow-xs text-brand-600' : 'text-slate-500'
                }`}
              >
                <AlignLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setTextAlign('center');
                  updateProp('textAlign', 'center');
                }}
                className={`p-1.5 rounded-lg flex-1 flex justify-center ${
                  textAlign === 'center' ? 'bg-white shadow-xs text-brand-600' : 'text-slate-500'
                }`}
              >
                <AlignCenter className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setTextAlign('right');
                  updateProp('textAlign', 'right');
                }}
                className={`p-1.5 rounded-lg flex-1 flex justify-center ${
                  textAlign === 'right' ? 'bg-white shadow-xs text-brand-600' : 'text-slate-500'
                }`}
              >
                <AlignRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Shape Fill & Stroke */}
        {!isText && !isImage && (
          <div className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Fill Color
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={fillColor === 'transparent' ? '#ffffff' : fillColor}
                  onChange={(e) => {
                    setFillColor(e.target.value);
                    updateProp('fill', e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg cursor-pointer border-0"
                />
                <button
                  onClick={() => {
                    setFillColor('transparent');
                    updateProp('fill', 'transparent');
                  }}
                  className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600"
                >
                  Transparent
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Stroke
                </label>
                <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => {
                    setStrokeColor(e.target.value);
                    updateProp('stroke', e.target.value);
                  }}
                  className="w-full h-8 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Border Width
                </label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={strokeWidth}
                  onChange={(e) => {
                    const sw = Number(e.target.value);
                    setStrokeWidth(sw);
                    updateProp('strokeWidth', sw);
                  }}
                  className="w-full text-xs font-bold px-2 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            {isRect && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Corner Radius: {rx}px
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={rx}
                  onChange={(e) => {
                    const r = Number(e.target.value);
                    setRx(r);
                    activeObject.set({ rx: r, ry: r });
                    canvasInstance.renderAll();
                    canvasInstance.fire('object:modified');
                  }}
                  className="w-full accent-brand-600"
                />
              </div>
            )}
          </div>
        )}

        {/* Image Controls: Flip & Filters */}
        {isImage && (
          <div className="space-y-3.5">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Transform & Flip
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleFlipH}
                className="py-2 px-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-semibold flex items-center justify-center space-x-1.5 text-slate-700"
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
                <span>Flip Horiz</span>
              </button>
              <button
                onClick={handleFlipV}
                className="py-2 px-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-semibold flex items-center justify-center space-x-1.5 text-slate-700"
              >
                <FlipVertical className="w-3.5 h-3.5" />
                <span>Flip Vert</span>
              </button>
            </div>
          </div>
        )}

        {/* Opacity Slider */}
        <div className="pt-2">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Opacity: {Math.round(opacity * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={opacity}
            onChange={(e) => {
              const op = Number(e.target.value);
              setOpacity(op);
              updateProp('opacity', op);
            }}
            className="w-full accent-brand-600"
          />
        </div>

        {/* Alignment relative to Page */}
        <div className="pt-3 border-t border-slate-100">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            Align to Canvas
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => alignSelection(canvasInstance, 'left')}
              className="py-1 px-2 bg-slate-50 hover:bg-brand-50 border border-slate-200 rounded text-[11px] font-semibold text-slate-700"
            >
              Left
            </button>
            <button
              onClick={() => alignSelection(canvasInstance, 'center')}
              className="py-1 px-2 bg-slate-50 hover:bg-brand-50 border border-slate-200 rounded text-[11px] font-semibold text-slate-700"
            >
              Center
            </button>
            <button
              onClick={() => alignSelection(canvasInstance, 'right')}
              className="py-1 px-2 bg-slate-50 hover:bg-brand-50 border border-slate-200 rounded text-[11px] font-semibold text-slate-700"
            >
              Right
            </button>
            <button
              onClick={() => alignSelection(canvasInstance, 'top')}
              className="py-1 px-2 bg-slate-50 hover:bg-brand-50 border border-slate-200 rounded text-[11px] font-semibold text-slate-700"
            >
              Top
            </button>
            <button
              onClick={() => alignSelection(canvasInstance, 'middle')}
              className="py-1 px-2 bg-slate-50 hover:bg-brand-50 border border-slate-200 rounded text-[11px] font-semibold text-slate-700"
            >
              Middle
            </button>
            <button
              onClick={() => alignSelection(canvasInstance, 'bottom')}
              className="py-1 px-2 bg-slate-50 hover:bg-brand-50 border border-slate-200 rounded text-[11px] font-semibold text-slate-700"
            >
              Bottom
            </button>
          </div>
        </div>

        {/* Layer Stacking Order */}
        <div className="pt-3 border-t border-slate-100">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            Stacking Order
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => bringForward(canvasInstance)}
              className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center space-x-1"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Forward</span>
            </button>
            <button
              onClick={() => sendBackward(canvasInstance)}
              className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center space-x-1"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              <span>Backward</span>
            </button>
            <button
              onClick={() => bringToFront(canvasInstance)}
              className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center space-x-1"
            >
              <ChevronsUp className="w-3.5 h-3.5" />
              <span>To Front</span>
            </button>
            <button
              onClick={() => sendToBack(canvasInstance)}
              className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center space-x-1"
            >
              <ChevronsDown className="w-3.5 h-3.5" />
              <span>To Back</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
