import { describe, it, expect, beforeEach } from 'vitest';
import { useEditorStore } from '../store/editorStore';

describe('EditorStore State Management', () => {
  beforeEach(() => {
    useEditorStore.setState({
      project: {
        _id: 'proj-123',
        title: 'Initial Project',
        width: 1080,
        height: 1080,
        pages: [
          { id: 'page-1', name: 'Page 1', background: { type: 'color', value: '#ffffff' }, order: 0 }
        ],
      },
      activePageIndex: 0,
      zoom: 1,
      saveStatus: 'saved',
    });
  });

  it('should initialize project properly', () => {
    const { project, activePageIndex, zoom } = useEditorStore.getState();
    expect(project.title).toBe('Initial Project');
    expect(activePageIndex).toBe(0);
    expect(zoom).toBe(1);
  });

  it('should update project metadata and set saveStatus to unsaved', () => {
    const { updateProjectMeta } = useEditorStore.getState();
    updateProjectMeta({ title: 'Renamed Project', width: 1280 });

    const state = useEditorStore.getState();
    expect(state.project.title).toBe('Renamed Project');
    expect(state.project.width).toBe(1280);
    expect(state.saveStatus).toBe('unsaved');
  });

  it('should add a page to the project', () => {
    const { addPage } = useEditorStore.getState();
    addPage();

    const state = useEditorStore.getState();
    expect(state.project.pages.length).toBe(2);
    expect(state.activePageIndex).toBe(1);
    expect(state.project.pages[1].name).toBe('Page 2');
  });

  it('should duplicate a page', () => {
    const { duplicatePage } = useEditorStore.getState();
    duplicatePage(0);

    const state = useEditorStore.getState();
    expect(state.project.pages.length).toBe(2);
    expect(state.project.pages[1].name).toContain('(Copy)');
  });

  it('should delete a page but keep at least 1', () => {
    const { addPage, deletePage } = useEditorStore.getState();
    addPage(); // Now 2 pages
    deletePage(1); // Delete 2nd page

    let state = useEditorStore.getState();
    expect(state.project.pages.length).toBe(1);

    // Try deleting only remaining page
    deletePage(0);
    state = useEditorStore.getState();
    expect(state.project.pages.length).toBe(1); // Still 1 page
  });

  it('should clamp zoom levels between 0.1 and 3.0', () => {
    const { setZoom } = useEditorStore.getState();
    setZoom(0.05);
    expect(useEditorStore.getState().zoom).toBe(0.1);

    setZoom(5.0);
    expect(useEditorStore.getState().zoom).toBe(3.0);

    setZoom(1.5);
    expect(useEditorStore.getState().zoom).toBe(1.5);
  });
});
