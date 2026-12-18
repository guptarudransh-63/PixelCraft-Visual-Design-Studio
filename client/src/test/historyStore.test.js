import { describe, it, expect, beforeEach } from 'vitest';
import { useHistoryStore } from '../store/historyStore';

describe('HistoryStore Undo/Redo Engine', () => {
  beforeEach(() => {
    useHistoryStore.getState().clearHistory();
  });

  it('should initialize with empty history and canUndo=false', () => {
    const { past, future, canUndo, canRedo } = useHistoryStore.getState();
    expect(past.length).toBe(0);
    expect(future.length).toBe(0);
    expect(canUndo).toBe(false);
    expect(canRedo).toBe(false);
  });

  it('should push state and enable undo', () => {
    const { pushState } = useHistoryStore.getState();
    pushState({ objects: [{ type: 'rect' }] });

    const state = useHistoryStore.getState();
    expect(state.past.length).toBe(1);
    expect(state.canUndo).toBe(true);
    expect(state.canRedo).toBe(false);
  });

  it('should undo to previous state and populate future for redo', () => {
    const { pushState, undo } = useHistoryStore.getState();
    const state0 = { step: 0 };
    const state1 = { step: 1 };
    const current = { step: 2 };

    pushState(state0);
    pushState(state1);

    const restored = undo(current);
    expect(restored).toEqual(state1);

    const storeState = useHistoryStore.getState();
    expect(storeState.past.length).toBe(1);
    expect(storeState.future.length).toBe(1);
    expect(storeState.future[0]).toEqual(current);
    expect(storeState.canUndo).toBe(true);
    expect(storeState.canRedo).toBe(true);
  });

  it('should redo undone state and restore forward', () => {
    const { pushState, undo, redo } = useHistoryStore.getState();
    pushState({ step: 0 });
    pushState({ step: 1 });

    const undoneState = undo({ step: 2 });
    expect(undoneState).toEqual({ step: 1 });

    const redoneState = redo({ step: 1 });
    expect(redoneState).toEqual({ step: 2 });

    const storeState = useHistoryStore.getState();
    expect(storeState.future.length).toBe(0);
    expect(storeState.canRedo).toBe(false);
    expect(storeState.canUndo).toBe(true);
  });

  it('should clear redo branch if new state pushed after undo', () => {
    const { pushState, undo } = useHistoryStore.getState();
    pushState({ step: 0 });
    pushState({ step: 1 });

    undo({ step: 2 });
    expect(useHistoryStore.getState().canRedo).toBe(true);

    // New edit after undo
    pushState({ step: 'new_branch' });
    expect(useHistoryStore.getState().canRedo).toBe(false);
    expect(useHistoryStore.getState().future.length).toBe(0);
  });
});
