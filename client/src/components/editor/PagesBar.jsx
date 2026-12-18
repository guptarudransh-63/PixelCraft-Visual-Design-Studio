import React from 'react';
import { useEditorStore } from '../../store/editorStore';
import { Plus, Copy, Trash2, ChevronLeft, ChevronRight, File } from 'lucide-react';

export const PagesBar = () => {
  const {
    project,
    activePageIndex,
    setActivePageIndex,
    addPage,
    duplicatePage,
    deletePage,
    canvasInstance,
    saveCurrentPageCanvas,
  } = useEditorStore();

  if (!project || !project.pages) return null;

  const handleSwitchPage = (index) => {
    if (index === activePageIndex) return;
    if (canvasInstance) {
      const currentJSON = canvasInstance.toJSON(['id', 'name', 'selectable', 'evented']);
      saveCurrentPageCanvas(currentJSON);
    }
    setActivePageIndex(index);
  };

  return (
    <footer className="h-16 bg-white border-t border-slate-200 px-4 flex items-center justify-between z-20 select-none shadow-xs">
      <div className="flex items-center space-x-2 overflow-x-auto py-1">
        {project.pages.map((page, idx) => {
          const isActive = idx === activePageIndex;
          return (
            <div
              key={page.id || idx}
              onClick={() => handleSwitchPage(idx)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                isActive
                  ? 'bg-brand-50 border-brand-500 text-brand-700 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div
                className="w-5 h-6 rounded-xs border border-slate-300 shadow-2xs flex items-center justify-center text-[9px]"
                style={{ backgroundColor: page.background?.value || '#ffffff' }}
              >
                {idx + 1}
              </div>
              <span className="truncate max-w-[90px]">{page.name || `Page ${idx + 1}`}</span>

              {isActive && (
                <div className="flex items-center space-x-0.5 ml-1 border-l border-brand-200 pl-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicatePage(idx);
                    }}
                    className="p-1 hover:text-brand-900 rounded"
                    title="Duplicate Page"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  {project.pages.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePage(idx);
                      }}
                      className="p-1 hover:text-red-600 rounded"
                      title="Delete Page"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <button
          onClick={addPage}
          className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 text-slate-600 hover:text-brand-600 hover:border-brand-400 hover:bg-brand-50/50 text-xs font-bold transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Page</span>
        </button>
      </div>

      <div className="text-xs font-semibold text-slate-400 hidden sm:block">
        Page {activePageIndex + 1} of {project.pages.length}
      </div>
    </footer>
  );
};
