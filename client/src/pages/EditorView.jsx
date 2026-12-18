import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useEditorStore } from '../store/editorStore';
import { TopToolbar } from '../components/editor/TopToolbar';
import { LeftSidebar } from '../components/editor/LeftSidebar';
import { CanvasEngine } from '../components/editor/CanvasEngine';
import { PropertiesPanel } from '../components/editor/PropertiesPanel';
import { PagesBar } from '../components/editor/PagesBar';
import { ExportModal } from '../components/editor/ExportModal';
import { ResizeModal } from '../components/editor/ResizeModal';
import { Loader2 } from 'lucide-react';

export const EditorView = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const {
    project,
    setProject,
    saveStatus,
    setSaveStatus,
    canvasInstance,
    saveCurrentPageCanvas,
    activePageIndex,
  } = useEditorStore();

  const [isLoading, setIsLoading] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showResizeModal, setShowResizeModal] = useState(false);

  const saveTimerRef = useRef(null);

  // Load project on mount or when projectId changes
  useEffect(() => {
    const loadProject = async () => {
      setIsLoading(true);
      try {
        if (projectId === 'new') {
          // Create new default project
          const res = await api.createProject({
            title: 'Untitled Design',
            width: 1080,
            height: 1080,
            category: 'instagram-post',
          });
          if (res.success && res.project) {
            navigate(`/editor/${res.project._id}`, { replace: true });
            return;
          }
        }

        const res = await api.getProject(projectId);
        if (res.success && res.project) {
          setProject(res.project);
        }
      } catch (err) {
        console.error('Failed to load project:', err);
        alert('Could not open design. Redirecting to dashboard.');
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    loadProject();
  }, [projectId]);

  // Save function
  const performSave = useCallback(async () => {
    const currentProj = useEditorStore.getState().project;
    const canvas = useEditorStore.getState().canvasInstance;
    const pageIdx = useEditorStore.getState().activePageIndex;

    if (!currentProj || !currentProj._id) return;

    setSaveStatus('saving');

    try {
      // Capture latest canvas JSON before sending
      let updatedPages = [...currentProj.pages];
      let thumbnailDataUrl = currentProj.thumbnail;

      if (canvas && updatedPages[pageIdx]) {
        const canvasJSON = canvas.toJSON(['id', 'name', 'selectable', 'evented']);
        updatedPages[pageIdx] = {
          ...updatedPages[pageIdx],
          canvasJSON,
        };

        // Generate small thumbnail for dashboard
        thumbnailDataUrl = canvas.toDataURL({
          format: 'jpeg',
          multiplier: 0.25,
          quality: 0.7,
        });
      }

      const res = await api.updateProject(currentProj._id, {
        title: currentProj.title,
        width: currentProj.width,
        height: currentProj.height,
        pages: updatedPages,
        thumbnail: thumbnailDataUrl,
      });

      if (res.success) {
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      console.error('Save failed:', err);
      setSaveStatus('error');
    }
  }, [setSaveStatus]);

  // Debounced Auto-Save
  useEffect(() => {
    if (saveStatus !== 'unsaved') return;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      performSave();
    }, 1500);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [saveStatus, performSave]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center space-y-4 text-white">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-400">Opening your design canvas...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-100 text-slate-800">
      {/* Top Navbar Toolbar */}
      <TopToolbar
        onExportClick={() => setShowExportModal(true)}
        onResizeClick={() => setShowResizeModal(true)}
        onSaveClick={performSave}
      />

      {/* Main Studio Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar */}
        <LeftSidebar />

        {/* Center Workspace Canvas */}
        <main className="flex-1 overflow-auto flex items-center justify-center p-8 bg-slate-200/70 relative">
          <CanvasEngine />
        </main>

        {/* Right Properties Panel */}
        <PropertiesPanel />
      </div>

      {/* Bottom Multi-Page Filmstrip */}
      <PagesBar />

      {/* Modals */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
      <ResizeModal
        isOpen={showResizeModal}
        onClose={() => setShowResizeModal(false)}
      />
    </div>
  );
};
