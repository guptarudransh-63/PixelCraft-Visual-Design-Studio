import { fabric } from 'fabric';

/**
 * Creates vector shapes on canvas
 */
export const createShape = (type, options = {}) => {
  const defaultOpts = {
    left: 200,
    top: 200,
    fill: '#6366f1',
    stroke: '#4f46e5',
    strokeWidth: 0,
    opacity: 1,
    ...options,
  };

  switch (type) {
    case 'rect':
      return new fabric.Rect({
        ...defaultOpts,
        width: options.width || 200,
        height: options.height || 140,
        rx: options.rx || 0,
        ry: options.ry || 0,
        name: 'Rectangle',
      });

    case 'rounded-rect':
      return new fabric.Rect({
        ...defaultOpts,
        width: options.width || 200,
        height: options.height || 140,
        rx: options.rx || 16,
        ry: options.ry || 16,
        name: 'Rounded Rectangle',
      });

    case 'circle':
      return new fabric.Circle({
        ...defaultOpts,
        radius: options.radius || 80,
        originX: 'center',
        originY: 'center',
        name: 'Circle',
      });

    case 'ellipse':
      return new fabric.Ellipse({
        ...defaultOpts,
        rx: options.rx || 100,
        ry: options.ry || 60,
        originX: 'center',
        originY: 'center',
        name: 'Ellipse',
      });

    case 'triangle':
      return new fabric.Triangle({
        ...defaultOpts,
        width: options.width || 160,
        height: options.height || 160,
        originX: 'center',
        originY: 'center',
        name: 'Triangle',
      });

    case 'star': {
      // 5-point star path
      const points = [
        { x: 100, y: 10 },
        { x: 125, y: 70 },
        { x: 190, y: 75 },
        { x: 140, y: 120 },
        { x: 155, y: 185 },
        { x: 100, y: 150 },
        { x: 45, y: 185 },
        { x: 60, y: 120 },
        { x: 10, y: 75 },
        { x: 75, y: 70 },
      ];
      return new fabric.Polygon(points, {
        ...defaultOpts,
        scaleX: 1,
        scaleY: 1,
        originX: 'center',
        originY: 'center',
        name: 'Star',
      });
    }

    case 'line':
      return new fabric.Line([50, 100, 250, 100], {
        ...defaultOpts,
        stroke: options.stroke || '#1e1e1e',
        strokeWidth: options.strokeWidth || 4,
        name: 'Straight Line',
      });

    case 'arrow': {
      // Line with arrowhead
      const line = new fabric.Line([0, 0, 180, 0], {
        stroke: options.stroke || '#1e1e1e',
        strokeWidth: 4,
        originX: 'center',
        originY: 'center',
      });
      const triangle = new fabric.Triangle({
        width: 20,
        height: 20,
        fill: options.stroke || '#1e1e1e',
        left: 90,
        top: 0,
        angle: 90,
        originX: 'center',
        originY: 'center',
      });
      return new fabric.Group([line, triangle], {
        ...defaultOpts,
        name: 'Arrow',
      });
    }

    default:
      return new fabric.Rect({
        ...defaultOpts,
        width: 150,
        height: 150,
        name: 'Shape',
      });
  }
};

/**
 * Creates editable Textbox on canvas
 */
export const createText = (preset = 'heading', customText, options = {}) => {
  const configs = {
    heading: {
      text: customText || 'Add a heading',
      fontSize: 52,
      fontWeight: '800',
      fontFamily: 'Montserrat',
      fill: '#0f172a',
      width: 500,
    },
    subheading: {
      text: customText || 'Add a subheading',
      fontSize: 28,
      fontWeight: '600',
      fontFamily: 'Inter',
      fill: '#334155',
      width: 450,
    },
    body: {
      text: customText || 'Add a little bit of body text. Click here to edit.',
      fontSize: 18,
      fontWeight: 'normal',
      fontFamily: 'Inter',
      fill: '#475569',
      lineHeight: 1.5,
      width: 400,
    },
  };

  const selectedConfig = configs[preset] || configs.heading;

  return new fabric.Textbox(selectedConfig.text, {
    left: 200,
    top: 200,
    ...selectedConfig,
    ...options,
    editable: true,
    cursorColor: '#6366f1',
    name: 'Text Box',
  });
};

/**
 * Adds an image from URL or asset
 */
export const addImageToCanvas = (canvas, url, options = {}) => {
  return new Promise((resolve, reject) => {
    fabric.Image.fromURL(
      url,
      (img) => {
        if (!img) {
          reject(new Error('Failed to load image'));
          return;
        }

        // Scale image reasonably if too large for canvas
        const maxWidth = canvas.width * 0.7;
        const maxHeight = canvas.height * 0.7;
        if (img.width > maxWidth || img.height > maxHeight) {
          const scale = Math.min(maxWidth / img.width, maxHeight / img.height);
          img.scale(scale);
        }

        img.set({
          left: canvas.width / 2,
          top: canvas.height / 2,
          originX: 'center',
          originY: 'center',
          cornerColor: '#6366f1',
          cornerStrokeColor: '#ffffff',
          cornerSize: 10,
          transparentCorners: false,
          name: options.name || 'Image Layer',
          ...options,
        });

        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
        resolve(img);
      },
      { crossOrigin: 'anonymous' }
    );
  });
};

/**
 * Align active selection relative to canvas artboard
 */
export const alignSelection = (canvas, alignment) => {
  const activeObj = canvas.getActiveObject();
  if (!activeObj) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const objBounds = activeObj.getBoundingRect();

  switch (alignment) {
    case 'left':
      activeObj.set({ left: activeObj.left - objBounds.left });
      break;
    case 'center':
      activeObj.centerH();
      break;
    case 'right':
      activeObj.set({ left: activeObj.left + (canvasWidth - (objBounds.left + objBounds.width)) });
      break;
    case 'top':
      activeObj.set({ top: activeObj.top - objBounds.top });
      break;
    case 'middle':
      activeObj.centerV();
      break;
    case 'bottom':
      activeObj.set({ top: activeObj.top + (canvasHeight - (objBounds.top + objBounds.height)) });
      break;
    default:
      break;
  }

  activeObj.setCoords();
  canvas.renderAll();
  canvas.fire('object:modified');
};

/**
 * Duplicate currently active object
 */
export const duplicateActiveObject = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (!activeObj) return;

  activeObj.clone((cloned) => {
    canvas.discardActiveObject();
    cloned.set({
      left: cloned.left + 24,
      top: cloned.top + 24,
      evented: true,
    });
    if (cloned.type === 'activeSelection') {
      cloned.canvas = canvas;
      cloned.forEachObject((obj) => {
        canvas.add(obj);
      });
      cloned.setCoords();
    } else {
      canvas.add(cloned);
    }
    canvas.setActiveObject(cloned);
    canvas.requestRenderAll();
    canvas.fire('object:modified');
  });
};

/**
 * Delete currently active object
 */
export const deleteActiveObject = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (!activeObj) return;

  if (activeObj.type === 'activeSelection') {
    activeObj.forEachObject((obj) => {
      canvas.remove(obj);
    });
    canvas.discardActiveObject();
  } else {
    canvas.remove(activeObj);
  }
  canvas.requestRenderAll();
  canvas.fire('object:modified');
};

/**
 * Layer order operations
 */
export const bringToFront = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (activeObj) {
    activeObj.bringToFront();
    canvas.renderAll();
    canvas.fire('object:modified');
  }
};

export const sendToBack = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (activeObj) {
    activeObj.sendToBack();
    canvas.renderAll();
    canvas.fire('object:modified');
  }
};

export const bringForward = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (activeObj) {
    activeObj.bringForward();
    canvas.renderAll();
    canvas.fire('object:modified');
  }
};

export const sendBackward = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (activeObj) {
    activeObj.sendBackwards();
    canvas.renderAll();
    canvas.fire('object:modified');
  }
};

/**
 * Group / Ungroup
 */
export const groupSelected = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (!activeObj || activeObj.type !== 'activeSelection') return;

  activeObj.toGroup();
  canvas.requestRenderAll();
  canvas.fire('object:modified');
};

export const ungroupSelected = (canvas) => {
  const activeObj = canvas.getActiveObject();
  if (!activeObj || activeObj.type !== 'group') return;

  activeObj.toActiveSelection();
  canvas.requestRenderAll();
  canvas.fire('object:modified');
};
