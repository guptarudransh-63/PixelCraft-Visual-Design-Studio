import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export const useEditorStore = create((set, get) => ({
  project: null,
  activePageIndex: 0,
  activeTool: 'select',
  selectedObjects: [],
  activeObject: null,
  zoom: 1,
  pan: { x: 0, y: 0 },
  showGrid: false,
  showRulers: false,
  snapToGuides: true,
  isDrawing: false,
  brushColor: '#1e1e1e',
  brushWidth: 6,
  saveStatus: 'saved', // 'saved' | 'saving' | 'unsaved' | 'error'
  canvasInstance: null,

  setProject: (project) => {
    set({
      project,
      activePageIndex: 0,
      selectedObjects: [],
      activeObject: null,
      saveStatus: 'saved',
    });
  },

  updateProjectMeta: (fields) => {
    set((state) => ({
      project: state.project ? { ...state.project, ...fields } : null,
      saveStatus: 'unsaved',
    }));
  },

  setCanvasInstance: (canvas) => {
    set({ canvasInstance: canvas });
  },

  setActiveTool: (tool) => {
    const { canvasInstance } = get();
    if (canvasInstance) {
      if (tool === 'draw') {
        canvasInstance.isDrawingMode = true;
        canvasInstance.freeDrawingBrush.width = get().brushWidth;
        canvasInstance.freeDrawingBrush.color = get().brushColor;
      } else {
        canvasInstance.isDrawingMode = false;
      }
    }
    set({ activeTool: tool, isDrawing: tool === 'draw' });
  },

  setBrushColor: (color) => {
    const { canvasInstance } = get();
    if (canvasInstance && canvasInstance.freeDrawingBrush) {
      canvasInstance.freeDrawingBrush.color = color;
    }
    set({ brushColor: color });
  },

  setBrushWidth: (width) => {
    const { canvasInstance } = get();
    if (canvasInstance && canvasInstance.freeDrawingBrush) {
      canvasInstance.freeDrawingBrush.width = width;
    }
    set({ brushWidth: width });
  },

  setSelectedObjects: (objects = [], activeObj = null) => {
    set({
      selectedObjects: objects,
      activeObject: activeObj,
    });
  },

  setZoom: (zoom) => {
    set({ zoom: Math.min(Math.max(zoom, 0.1), 3.0) });
  },

  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleRulers: () => set((s) => ({ showRulers: !s.showRulers })),
  toggleSnap: () => set((s) => ({ snapToGuides: !s.snapToGuides })),
  setSaveStatus: (status) => set({ saveStatus: status }),

  // Multi-page management
  setActivePageIndex: (index) => {
    const { project } = get();
    if (project && index >= 0 && index < project.pages.length) {
      set({ activePageIndex: index, selectedObjects: [], activeObject: null });
    }
  },

  addPage: () => {
    const { project } = get();
    if (!project) return;

    const newPage = {
      id: `page-${uuidv4().slice(0, 8)}`,
      name: `Page ${project.pages.length + 1}`,
      background: { type: 'color', value: '#ffffff', opacity: 1 },
      canvasJSON: { version: '5.3.0', objects: [] },
      order: project.pages.length,
    };

    const updatedPages = [...project.pages, newPage];
    set({
      project: { ...project, pages: updatedPages },
      activePageIndex: updatedPages.length - 1,
      saveStatus: 'unsaved',
      selectedObjects: [],
      activeObject: null,
    });
  },

  duplicatePage: (index) => {
    const { project } = get();
    if (!project || index < 0 || index >= project.pages.length) return;

    const targetPage = project.pages[index];
    const clonedPage = {
      ...JSON.parse(JSON.stringify(targetPage)),
      id: `page-${uuidv4().slice(0, 8)}`,
      name: `${targetPage.name} (Copy)`,
      order: index + 1,
    };

    const newPages = [...project.pages];
    newPages.splice(index + 1, 0, clonedPage);

    // Re-index orders
    newPages.forEach((p, idx) => { p.order = idx; });

    set({
      project: { ...project, pages: newPages },
      activePageIndex: index + 1,
      saveStatus: 'unsaved',
      selectedObjects: [],
      activeObject: null,
    });
  },

  deletePage: (index) => {
    const { project, activePageIndex } = get();
    if (!project || project.pages.length <= 1) return; // Must keep at least 1 page

    const newPages = project.pages.filter((_, idx) => idx !== index);
    newPages.forEach((p, idx) => { p.order = idx; });

    let newIndex = activePageIndex;
    if (activePageIndex >= newPages.length) {
      newIndex = newPages.length - 1;
    } else if (activePageIndex === index && activePageIndex > 0) {
      newIndex = activePageIndex - 1;
    }

    set({
      project: { ...project, pages: newPages },
      activePageIndex: newIndex,
      saveStatus: 'unsaved',
      selectedObjects: [],
      activeObject: null,
    });
  },

  reorderPages: (fromIndex, toIndex) => {
    const { project } = get();
    if (!project || fromIndex === toIndex) return;

    const newPages = [...project.pages];
    const [moved] = newPages.splice(fromIndex, 1);
    newPages.splice(toIndex, 0, moved);
    newPages.forEach((p, idx) => { p.order = idx; });

    set({
      project: { ...project, pages: newPages },
      activePageIndex: toIndex,
      saveStatus: 'unsaved',
    });
  },

  updatePageBackground: (index, background) => {
    const { project, canvasInstance } = get();
    if (!project || index < 0 || index >= project.pages.length) return;

    const updatedPages = [...project.pages];
    updatedPages[index] = {
      ...updatedPages[index],
      background: { ...updatedPages[index].background, ...background },
    };

    if (canvasInstance && index === get().activePageIndex) {
      if (background.type === 'color') {
        canvasInstance.backgroundColor = background.value;
      } else if (background.type === 'transparent') {
        canvasInstance.backgroundColor = '';
      }
      canvasInstance.renderAll();
    }

    set({
      project: { ...project, pages: updatedPages },
      saveStatus: 'unsaved',
    });
  },

  saveCurrentPageCanvas: (canvasJSON) => {
    const { project, activePageIndex } = get();
    if (!project || !project.pages[activePageIndex]) return;

    const updatedPages = [...project.pages];
    updatedPages[activePageIndex] = {
      ...updatedPages[activePageIndex],
      canvasJSON,
    };

    set({
      project: { ...project, pages: updatedPages },
      saveStatus: 'unsaved',
    });
  },
}));
