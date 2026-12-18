import { create } from 'zustand';

const MAX_HISTORY = 40;

export const useHistoryStore = create((set, get) => ({
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,
  isOperating: false, // Flag to prevent capturing undo/redo playback as new states

  pushState: (stateSnapshot) => {
    if (get().isOperating) return;

    set((state) => {
      const newPast = [...state.past, stateSnapshot];
      if (newPast.length > MAX_HISTORY) {
        newPast.shift();
      }
      return {
        past: newPast,
        future: [], // New action clears redo stack
        canUndo: true,
        canRedo: false,
      };
    });
  },

  undo: (currentStateSnapshot) => {
    const { past, future } = get();
    if (past.length === 0) return null;

    set({ isOperating: true });

    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);

    set({
      past: newPast,
      future: [currentStateSnapshot, ...future],
      canUndo: newPast.length > 0,
      canRedo: true,
      isOperating: false,
    });

    return previous;
  },

  redo: (currentStateSnapshot) => {
    const { past, future } = get();
    if (future.length === 0) return null;

    set({ isOperating: true });

    const next = future[0];
    const newFuture = future.slice(1);

    set({
      past: [...past, currentStateSnapshot],
      future: newFuture,
      canUndo: true,
      canRedo: newFuture.length > 0,
      isOperating: false,
    });

    return next;
  },

  clearHistory: () => {
    set({
      past: [],
      future: [],
      canUndo: false,
      canRedo: false,
      isOperating: false,
    });
  },
}));
