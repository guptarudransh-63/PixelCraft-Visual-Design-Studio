import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEditorStore } from '../../store/editorStore';
import { useHistoryStore } from '../../store/historyStore';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Download,
  Cloud,
  CloudAlert,
  Loader2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid,
  Check,
  Sparkles,
  Maximize,
  Save,
} from 'lucide-react';

export const TopToolbar = ({ onExportClick, onResizeClick, onSaveClick }) => {
  const {
    project,
    updateProjectMeta,
    saveStatus,
    zoom,
    setZoom,
    showGrid,
    toggleGrid,
    canvasInstance,
  } = useEditorStore();

  const { canUndo, canRedo, undo, redo, past, future } = useHistoryStore();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(project?.title || 'Untitled Design');

  const handleTitleSubmit = (e) => {
    e.preventDefault();
    if (titleInput.trim()) {
      updateProjectMeta({ title: titleInput.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleUndo = () => {
    if (!canvasInstance || !canUndo) return;
    const currentJSON = canvasInstance.toJSON(['id', 'name', 'selectable', 'evented']);
    const prevJSON = undo(currentJSON);
    if (prevJSON) {
      canvasInstance.loadFromJSON(prevJSON, () => {
        canvasInstance.renderAll();
      });
    }
  };

  const handleRedo = () => {
    if (!canvasInstance || !canRedo) return;
    const currentJSON = canvasInstance.toJSON(['id', 'name', 'selectable', 'evented']);
    const nextJSON = redo(currentJSON);
    if (nextJSON) {
      canvasInstance.loadFromJSON(nextJSON, () => {
        canvasInstance.renderAll();
      });
    }
  };

  const handleZoomIn = () => setZoom(zoom + 0.1);
  const handleZoomOut = () => setZoom(zoom - 0.1);
  const handleFitScreen = () => setZoom(1);

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between z-20 select-none">
      {/* Left section: back + title + save status */}
      <div className="flex items-center space-x-3">
        <Link
          to="/"
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
          title="Back to Home"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        {/* Title editing */}
        {isEditingTitle ? (
          <form onSubmit={handleTitleSubmit} className="flex items-center">
            <input
              type="text"
              autoFocus
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              className="text-sm font-bold text-slate-800 px-2 py-1 border border-brand-500 rounded bg-white focus:outline-none"
            />
          </form>
        ) : (
          <button
            onClick={() => {
              setTitleInput(project?.title || 'Untitled Design');
              setIsEditingTitle(true);
            }}
            className="text-sm font-bold text-slate-800 hover:bg-slate-100 px-2 py-1 rounded transition-colors truncate max-w-[200px] sm:max-w-xs"
            title="Click to rename"
          >
            {project?.title || 'Untitled Design'}
          </button>
        )}

        {/* Save Status Indicator */}
        <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-50 border border-slate-200">
          {saveStatus === 'saving' && (
            <>
              <Loader2 className="w-3.5 h-3.5 text-brand-500 animate-spin" />
              <span className="text-slate-500">Saving...</span>
            </>
          )}
          {saveStatus === 'saved' && (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-slate-600">Saved</span>
            </>
          )}
          {saveStatus === 'unsaved' && (
            <>
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-slate-600">Unsaved changes</span>
            </>
          )}
          {saveStatus === 'error' && (
            <>
              <CloudAlert className="w-3.5 h-3.5 text-red-500" />
              <span className="text-red-500">Save failed</span>
            </>
          )}
        </div>

        {/* Manual Save Button */}
        <button
          onClick={onSaveClick}
          className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors text-xs font-medium inline-flex items-center space-x-1"
          title="Manual Save (Cmd+S)"
        >
          <Save className="w-4 h-4" />
        </button>
      </div>

      {/* Center section: Undo / Redo + Zoom controls */}
      <div className="flex items-center space-x-1">
        <button
          onClick={handleUndo}
          disabled={!canUndo}
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          title="Undo (Ctrl/Cmd + Z)"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={handleRedo}
          disabled={!canRedo}
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          title="Redo (Ctrl/Cmd + Shift + Z)"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-slate-200 mx-1" />

        {/* Zoom controls */}
        <div className="flex items-center space-x-1 bg-slate-100 px-2 py-1 rounded-lg">
          <button
            onClick={handleZoomOut}
            className="p-1 text-slate-600 hover:text-slate-900 rounded"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-bold text-slate-700 w-10 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            className="p-1 text-slate-600 hover:text-slate-900 rounded"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleFitScreen}
            className="p-1 text-slate-400 hover:text-slate-700 rounded ml-1"
            title="Reset to 100%"
          >
            <Maximize className="w-3 h-3" />
          </button>
        </div>

        <button
          onClick={toggleGrid}
          className={`p-2 rounded-lg transition-colors ${
            showGrid ? 'bg-brand-50 text-brand-600 font-bold' : 'text-slate-500 hover:bg-slate-100'
          }`}
          title="Toggle Canvas Grid"
        >
          <Grid className="w-4 h-4" />
        </button>
      </div>

      {/* Right section: Resize + Download */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onResizeClick}
          className="hidden md:inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
          title="Resize canvas dimensions"
        >
          <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
          <span>Resize ({project?.width}×{project?.height})</span>
        </button>

        <button
          onClick={onExportClick}
          className="inline-flex items-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm shadow-brand-500/25 active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
