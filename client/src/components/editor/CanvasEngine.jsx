import React, { useEffect, useRef } from 'react';
import { fabric } from 'fabric';
import { useEditorStore } from '../../store/editorStore';
import { useHistoryStore } from '../../store/historyStore';
import { initGuidelines } from '../../utils/guidelines';
import { duplicateActiveObject, deleteActiveObject } from '../../utils/canvasUtils';

let clipboard = null;

export const CanvasEngine = () => {
  const canvasElRef = useRef(null);
  const containerRef = useRef(null);

  const {
    project,
    activePageIndex,
    setCanvasInstance,
    setSelectedObjects,
    saveCurrentPageCanvas,
    zoom,
    setSaveStatus,
    showGrid,
  } = useEditorStore();

  const { pushState, undo, redo, canUndo, canRedo } = useHistoryStore();

  useEffect(() => {
    if (!canvasElRef.current || !project) return;

    const width = project.width || 1080;
    const height = project.height || 1080;

    // Initialize Fabric canvas
    const canvas = new fabric.Canvas(canvasElRef.current, {
      width,
      height,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
      selectionColor: 'rgba(99, 102, 241, 0.15)',
      selectionBorderColor: '#6366f1',
      selectionLineWidth: 1.5,
    });

    // Custom controls styling
    fabric.Object.prototype.set({
      transparentCorners: false,
      cornerColor: '#6366f1',
      cornerStrokeColor: '#ffffff',
      borderColor: '#6366f1',
      cornerSize: 10,
      cornerStyle: 'circle',
      padding: 4,
    });

    setCanvasInstance(canvas);

    // Initialize snapping guidelines
    initGuidelines(canvas);

    // Load active page data
    const activePage = project.pages[activePageIndex];
    if (activePage) {
      // Set background
      if (activePage.background && activePage.background.type === 'color') {
        canvas.backgroundColor = activePage.background.value;
      } else if (activePage.background && activePage.background.type === 'transparent') {
        canvas.backgroundColor = '';
      }

      // Load objects
      if (activePage.canvasJSON) {
        canvas.loadFromJSON(activePage.canvasJSON, () => {
          canvas.renderAll();
          // Initial history snapshot
          const initialJSON = canvas.toJSON(['id', 'name', 'selectable', 'evented']);
          pushState(initialJSON);
        });
      }
    }

    // Selection listeners
    const handleSelection = () => {
      const activeObj = canvas.getActiveObject();
      if (!activeObj) {
        setSelectedObjects([], null);
      } else if (activeObj.type === 'activeSelection') {
        setSelectedObjects(activeObj.getObjects(), activeObj);
      } else {
        setSelectedObjects([activeObj], activeObj);
      }
    };

    canvas.on('selection:created', handleSelection);
    canvas.on('selection:updated', handleSelection);
    canvas.on('selection:cleared', handleSelection);

    // History and mutation capture
    const handleModification = () => {
      const snapshot = canvas.toJSON(['id', 'name', 'selectable', 'evented']);
      pushState(snapshot);
      saveCurrentPageCanvas(snapshot);
      setSaveStatus('unsaved');
    };

    canvas.on('object:modified', handleModification);

    // Keyboard shortcuts
    const handleKeyDown = (e) => {
      // Check if user is typing in an HTML input or textarea
      const targetTag = e.target?.tagName?.toLowerCase();
      if (targetTag === 'input' || targetTag === 'textarea') return;

      // Check if editing text in-place on Fabric canvas
      const activeObj = canvas.getActiveObject();
      if (activeObj && activeObj.isEditing) return;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      // Undo: Cmd+Z (without shift)
      if (cmdOrCtrl && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (canUndo) {
          const currentJSON = canvas.toJSON(['id', 'name', 'selectable', 'evented']);
          const prevJSON = undo(currentJSON);
          if (prevJSON) {
            canvas.loadFromJSON(prevJSON, () => canvas.renderAll());
            saveCurrentPageCanvas(prevJSON);
          }
        }
      }

      // Redo: Cmd+Shift+Z or Ctrl+Y
      if ((cmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'z') || (cmdOrCtrl && e.key.toLowerCase() === 'y')) {
        e.preventDefault();
        if (canRedo) {
          const currentJSON = canvas.toJSON(['id', 'name', 'selectable', 'evented']);
          const nextJSON = redo(currentJSON);
          if (nextJSON) {
            canvas.loadFromJSON(nextJSON, () => canvas.renderAll());
            saveCurrentPageCanvas(nextJSON);
          }
        }
      }

      // Duplicate: Cmd+D
      if (cmdOrCtrl && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateActiveObject(canvas);
      }

      // Copy: Cmd+C
      if (cmdOrCtrl && e.key.toLowerCase() === 'c') {
        if (activeObj) {
          activeObj.clone((cloned) => {
            clipboard = cloned;
          });
        }
      }

      // Paste: Cmd+V
      if (cmdOrCtrl && e.key.toLowerCase() === 'v') {
        if (clipboard) {
          clipboard.clone((clonedObj) => {
            canvas.discardActiveObject();
            clonedObj.set({
              left: clonedObj.left + 24,
              top: clonedObj.top + 24,
              evented: true,
            });
            if (clonedObj.type === 'activeSelection') {
              clonedObj.canvas = canvas;
              clonedObj.forEachObject((obj) => canvas.add(obj));
              clonedObj.setCoords();
            } else {
              canvas.add(clonedObj);
            }
            canvas.setActiveObject(clonedObj);
            canvas.requestRenderAll();
            canvas.fire('object:modified');
          });
        }
      }

      // Delete: Backspace or Delete
      if (e.key === 'Backspace' || e.key === 'Delete') {
        if (activeObj) {
          e.preventDefault();
          deleteActiveObject(canvas);
        }
      }

      // Escape: Deselect
      if (e.key === 'Escape') {
        canvas.discardActiveObject();
        canvas.renderAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      canvas.dispose();
      setCanvasInstance(null);
    };
  }, [project?._id, activePageIndex, project?.width, project?.height]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center p-12 transition-transform duration-100 ease-out ${
        showGrid ? 'canvas-viewport-grid' : ''
      }`}
      style={{
        transform: `scale(${zoom})`,
        transformOrigin: 'center center',
      }}
    >
      <div className="bg-white rounded-lg shadow-artboard border border-slate-200/80 overflow-hidden relative">
        <canvas ref={canvasElRef} id="fabric-canvas" />
      </div>
    </div>
  );
};
