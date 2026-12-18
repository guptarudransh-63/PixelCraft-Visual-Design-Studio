import React, { useState, useEffect } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { api } from '../../api/client';
import {
  createShape,
  createText,
  addImageToCanvas,
} from '../../utils/canvasUtils';
import {
  LayoutTemplate,
  Shapes,
  Type,
  Upload,
  Paintbrush,
  Image as ImageIcon,
  Layers as LayersIcon,
  Search,
  Plus,
  Trash2,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Copy,
  Sparkles,
  Square,
  Circle,
  Triangle,
  Star,
  Minus,
  MoveRight,
  Palette,
} from 'lucide-react';

const TABS = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'elements', label: 'Elements', icon: Shapes },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'uploads', label: 'Uploads', icon: Upload },
  { id: 'draw', label: 'Draw', icon: Paintbrush },
  { id: 'background', label: 'Background', icon: Palette },
  { id: 'layers', label: 'Layers', icon: LayersIcon },
];

const BG_COLORS = [
  '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1',
  '#0f172a', '#1e293b', '#334155', '#475569',
  '#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4',
  '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'
];

export const LeftSidebar = () => {
  const [activeTab, setActiveTab] = useState('templates');
  const [templates, setTemplates] = useState([]);
  const [templateSearch, setTemplateSearch] = useState('');
  const [userAssets, setUserAssets] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [canvasObjects, setCanvasObjects] = useState([]);

  const {
    canvasInstance,
    activeTool,
    setActiveTool,
    brushColor,
    setBrushColor,
    brushWidth,
    setBrushWidth,
    project,
    activePageIndex,
    updatePageBackground,
  } = useEditorStore();

  // Load templates and assets on mount
  useEffect(() => {
    api.getTemplates().then((res) => {
      if (res.success) setTemplates(res.templates || []);
    });
    api.getAssets().then((res) => {
      if (res.success) setUserAssets(res.assets || []);
    });
  }, []);

  // Sync canvas objects for Layers panel
  useEffect(() => {
    if (!canvasInstance) return;

    const syncObjects = () => {
      const objs = canvasInstance.getObjects().slice().reverse(); // Top layer first
      setCanvasObjects(objs);
    };

    syncObjects();
    canvasInstance.on('object:added', syncObjects);
    canvasInstance.on('object:removed', syncObjects);
    canvasInstance.on('object:modified', syncObjects);
    canvasInstance.on('selection:created', syncObjects);
    canvasInstance.on('selection:cleared', syncObjects);

    return () => {
      canvasInstance.off('object:added', syncObjects);
      canvasInstance.off('object:removed', syncObjects);
      canvasInstance.off('object:modified', syncObjects);
    };
  }, [canvasInstance, activePageIndex]);

  // Tab switch handler
  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'draw') {
      setActiveTool('draw');
    } else if (activeTool === 'draw') {
      setActiveTool('select');
    }
  };

  // Add Shape handler
  const handleAddShape = (shapeType) => {
    if (!canvasInstance) return;
    const shape = createShape(shapeType, {
      left: canvasInstance.width / 2,
      top: canvasInstance.height / 2,
    });
    canvasInstance.add(shape);
    canvasInstance.setActiveObject(shape);
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  // Add Text handler
  const handleAddText = (preset) => {
    if (!canvasInstance) return;
    const txt = createText(preset, null, {
      left: canvasInstance.width / 2,
      top: canvasInstance.height / 2,
      originX: 'center',
      originY: 'center',
    });
    canvasInstance.add(txt);
    canvasInstance.setActiveObject(txt);
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  // Apply Template handler
  const handleApplyTemplate = (tpl) => {
    if (!canvasInstance || !tpl.pages || tpl.pages.length === 0) return;
    const targetPage = tpl.pages[0];

    // Set background
    if (targetPage.background) {
      updatePageBackground(activePageIndex, targetPage.background);
    }

    // Load objects
    canvasInstance.loadFromJSON(targetPage.canvasJSON || { objects: [] }, () => {
      canvasInstance.renderAll();
      canvasInstance.fire('object:modified');
    });
  };

  // Upload handler
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      const res = await api.uploadAsset(formData);
      if (res.success && res.asset) {
        setUserAssets((prev) => [res.asset, ...prev]);
        // Add immediately to canvas
        await addImageToCanvas(canvasInstance, res.asset.url);
      }
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Layer panel actions
  const handleSelectLayer = (obj) => {
    if (!canvasInstance) return;
    canvasInstance.setActiveObject(obj);
    canvasInstance.renderAll();
  };

  const handleToggleLock = (obj, e) => {
    e.stopPropagation();
    obj.set({
      lockMovementX: !obj.lockMovementX,
      lockMovementY: !obj.lockMovementY,
      lockRotation: !obj.lockRotation,
      lockScalingX: !obj.lockScalingX,
      lockScalingY: !obj.lockScalingY,
    });
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  const handleToggleVisibility = (obj, e) => {
    e.stopPropagation();
    obj.set({ visible: !obj.visible });
    canvasInstance.discardActiveObject();
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  const handleDeleteLayer = (obj, e) => {
    e.stopPropagation();
    canvasInstance.remove(obj);
    canvasInstance.discardActiveObject();
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  const handleMoveLayerUp = (obj, e) => {
    e.stopPropagation();
    obj.bringForward();
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  const handleMoveLayerDown = (obj, e) => {
    e.stopPropagation();
    obj.sendBackwards();
    canvasInstance.renderAll();
    canvasInstance.fire('object:modified');
  };

  return (
    <aside className="w-80 h-full bg-white border-r border-slate-200 flex z-10 select-none shadow-sm">
      {/* Mini Icon Rail on the left */}
      <div className="w-18 bg-slate-900 flex flex-col items-center py-3 space-y-1.5 flex-shrink-0">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`w-14 py-2.5 rounded-xl flex flex-col items-center space-y-1 transition-all text-xs font-semibold ${
                isActive
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Expanded Content Drawer */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
        {/* Templates Tab */}
        {activeTab === 'templates' && (
          <div className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto">
            <h3 className="font-extrabold text-sm text-slate-900">Templates</h3>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search templates..."
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="space-y-3">
              {templates
                .filter((t) => t.title.toLowerCase().includes(templateSearch.toLowerCase()))
                .map((tpl) => (
                  <button
                    key={tpl._id}
                    onClick={() => handleApplyTemplate(tpl)}
                    className="w-full p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl text-left transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">{tpl.category}</span>
                      <span className="text-[10px] text-slate-400">{tpl.width}×{tpl.height}</span>
                    </div>
                    <p className="font-bold text-xs text-slate-800 mt-1 group-hover:text-brand-600 transition-colors">{tpl.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{tpl.description}</p>
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* Elements / Shapes Tab */}
        {activeTab === 'elements' && (
          <div className="flex-1 flex flex-col p-4 space-y-5 overflow-y-auto">
            <div>
              <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-3">Geometric Shapes</h3>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  onClick={() => handleAddShape('rect')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <Square className="w-6 h-6 text-slate-700 group-hover:text-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Rectangle</span>
                </button>
                <button
                  onClick={() => handleAddShape('rounded-rect')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <div className="w-6 h-5 rounded-md border-2 border-slate-700 group-hover:border-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Rounded</span>
                </button>
                <button
                  onClick={() => handleAddShape('circle')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <Circle className="w-6 h-6 text-slate-700 group-hover:text-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Circle</span>
                </button>
                <button
                  onClick={() => handleAddShape('ellipse')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <div className="w-7 h-4 rounded-full border-2 border-slate-700 group-hover:border-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Ellipse</span>
                </button>
                <button
                  onClick={() => handleAddShape('triangle')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <Triangle className="w-6 h-6 text-slate-700 group-hover:text-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Triangle</span>
                </button>
                <button
                  onClick={() => handleAddShape('star')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <Star className="w-6 h-6 text-slate-700 group-hover:text-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Star</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider mb-3">Lines & Connectors</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleAddShape('line')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <Minus className="w-6 h-6 text-slate-700 group-hover:text-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Straight Line</span>
                </button>
                <button
                  onClick={() => handleAddShape('arrow')}
                  className="p-3 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl flex flex-col items-center space-y-1.5 transition-all group"
                >
                  <MoveRight className="w-6 h-6 text-slate-700 group-hover:text-brand-600" />
                  <span className="text-[11px] font-medium text-slate-600">Arrow</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Text Tab */}
        {activeTab === 'text' && (
          <div className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto">
            <h3 className="font-extrabold text-sm text-slate-900">Typography Tools</h3>
            <div className="space-y-2.5">
              <button
                onClick={() => handleAddText('heading')}
                className="w-full py-4 px-4 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl text-left transition-all"
              >
                <p className="text-2xl font-black text-slate-900 font-sans">Add a heading</p>
                <span className="text-[11px] text-slate-400">52px • Montserrat Bold</span>
              </button>

              <button
                onClick={() => handleAddText('subheading')}
                className="w-full py-3.5 px-4 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl text-left transition-all"
              >
                <p className="text-lg font-bold text-slate-800 font-sans">Add a subheading</p>
                <span className="text-[11px] text-slate-400">28px • Inter SemiBold</span>
              </button>

              <button
                onClick={() => handleAddText('body')}
                className="w-full py-3 px-4 bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-xl text-left transition-all"
              >
                <p className="text-sm font-normal text-slate-700 font-sans">Add a little bit of body text</p>
                <span className="text-[11px] text-slate-400">18px • Inter Regular</span>
              </button>
            </div>

            <div className="pt-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">Curated Font Pairings</h4>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    handleAddText('heading');
                    handleAddText('body');
                  }}
                  className="w-full p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-left border border-slate-200 transition-colors"
                >
                  <p className="font-serif text-lg font-bold text-slate-900">Elegance & Modern</p>
                  <p className="text-xs text-slate-500">Playfair Display + Inter</p>
                </button>
                <button
                  onClick={() => {
                    const txt = createText('heading', 'Script Calligraphy', { fontFamily: 'Dancing Script', fontSize: 60 });
                    canvasInstance.add(txt);
                    canvasInstance.renderAll();
                  }}
                  className="w-full p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-left border border-slate-200 transition-colors"
                >
                  <p className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Dancing Script' }}>Script Calligraphy</p>
                  <p className="text-xs text-slate-500">Dancing Script handwritten</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Uploads Tab */}
        {activeTab === 'uploads' && (
          <div className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto">
            <h3 className="font-extrabold text-sm text-slate-900">Upload Media</h3>

            <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-brand-500 rounded-2xl cursor-pointer bg-slate-50 hover:bg-brand-50/50 transition-all">
              <Upload className="w-8 h-8 text-brand-600 mb-2" />
              <span className="text-xs font-bold text-slate-700">Click to upload image</span>
              <span className="text-[11px] text-slate-400 mt-1">PNG, JPG, WebP, SVG up to 10MB</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>

            {isUploading && (
              <div className="py-2 text-center text-xs font-semibold text-brand-600 animate-pulse">
                Uploading image...
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Assets ({userAssets.length})</h4>
              <div className="grid grid-cols-2 gap-2">
                {userAssets.map((asset) => (
                  <div
                    key={asset._id}
                    onClick={() => addImageToCanvas(canvasInstance, asset.url)}
                    className="group relative h-28 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 cursor-pointer hover:shadow-md transition-all"
                  >
                    <img
                      src={asset.url}
                      alt={asset.originalName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white bg-brand-600 px-2 py-1 rounded">Insert</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Draw Tab */}
        {activeTab === 'draw' && (
          <div className="flex-1 flex flex-col p-4 space-y-5 overflow-y-auto">
            <h3 className="font-extrabold text-sm text-slate-900">Freehand Drawing</h3>

            <div className="p-3 bg-brand-50 rounded-xl border border-brand-200 text-xs text-brand-800">
              Drawing mode is active! Draw directly on the canvas with your mouse or stylus.
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Brush Width: {brushWidth}px
              </label>
              <input
                type="range"
                min="1"
                max="40"
                value={brushWidth}
                onChange={(e) => setBrushWidth(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Brush Color
              </label>
              <div className="flex items-center space-x-2 mb-3">
                <input
                  type="color"
                  value={brushColor}
                  onChange={(e) => setBrushColor(e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer border-0"
                />
                <span className="text-xs font-mono font-semibold text-slate-700">{brushColor}</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {BG_COLORS.slice(0, 12).map((col) => (
                  <button
                    key={col}
                    onClick={() => setBrushColor(col)}
                    style={{ backgroundColor: col }}
                    className="w-7 h-7 rounded-lg border border-slate-300 shadow-xs hover:scale-110 transition-transform"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Background Tab */}
        {activeTab === 'background' && (
          <div className="flex-1 flex flex-col p-4 space-y-5 overflow-y-auto">
            <h3 className="font-extrabold text-sm text-slate-900">Canvas Background</h3>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Solid Colors
              </label>
              <div className="grid grid-cols-5 gap-2">
                {BG_COLORS.map((col) => (
                  <button
                    key={col}
                    onClick={() => updatePageBackground(activePageIndex, { type: 'color', value: col })}
                    style={{ backgroundColor: col }}
                    className="w-9 h-9 rounded-xl border border-slate-300 hover:scale-105 shadow-xs transition-transform"
                    title={col}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Custom Color
              </label>
              <input
                type="color"
                onChange={(e) => updatePageBackground(activePageIndex, { type: 'color', value: e.target.value })}
                className="w-full h-10 rounded-xl cursor-pointer border border-slate-300"
              />
            </div>

            <div>
              <button
                onClick={() => updatePageBackground(activePageIndex, { type: 'transparent', value: '' })}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors border border-slate-200"
              >
                Set Transparent Background
              </button>
            </div>
          </div>
        )}

        {/* Layers Tab */}
        {activeTab === 'layers' && (
          <div className="flex-1 flex flex-col p-4 space-y-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-900">Layers ({canvasObjects.length})</h3>
              <span className="text-[10px] text-slate-400">Top to Bottom</span>
            </div>

            {canvasObjects.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No objects on this page yet.</p>
            ) : (
              <div className="space-y-1.5">
                {canvasObjects.map((obj, idx) => {
                  const isSelected = canvasInstance?.getActiveObject() === obj;
                  const isLocked = !!obj.lockMovementX;
                  const isHidden = obj.visible === false;

                  return (
                    <div
                      key={idx}
                      onClick={() => handleSelectLayer(obj)}
                      className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-brand-50 border-brand-300 text-brand-900 font-bold'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate max-w-[140px]">
                        <span className="text-[10px] text-slate-400 w-4">{canvasObjects.length - idx}</span>
                        <span className="truncate">{obj.name || obj.type}</span>
                      </div>

                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => handleToggleVisibility(obj, e)}
                          className="p-1 hover:text-slate-900 text-slate-400"
                          title={isHidden ? 'Show Layer' : 'Hide Layer'}
                        >
                          {isHidden ? <EyeOff className="w-3.5 h-3.5 text-red-400" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={(e) => handleToggleLock(obj, e)}
                          className="p-1 hover:text-slate-900 text-slate-400"
                          title={isLocked ? 'Unlock Layer' : 'Lock Layer'}
                        >
                          {isLocked ? <Lock className="w-3.5 h-3.5 text-amber-500" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={(e) => handleDeleteLayer(obj, e)}
                          className="p-1 hover:text-red-500 text-slate-400"
                          title="Delete Layer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
