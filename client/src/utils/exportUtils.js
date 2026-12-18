import { fabric } from 'fabric';
import { jsPDF } from 'jspdf';

/**
 * Download a data URL or Blob as a file in the browser
 */
export const downloadFile = (dataUrl, filename) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Export current Fabric canvas to raster format (PNG, JPEG, WebP)
 */
export const exportCanvasToRaster = (canvas, options = {}) => {
  const {
    format = 'png',
    multiplier = 1,
    quality = 0.95,
    transparent = false,
    filename = 'design',
  } = options;

  // Temporarily deselect any active object to remove handles
  const activeObj = canvas.getActiveObject();
  canvas.discardActiveObject();
  canvas.renderAll();

  // Save current background color
  const originalBg = canvas.backgroundColor;
  if (transparent && format === 'png') {
    canvas.backgroundColor = '';
    canvas.renderAll();
  } else if (!canvas.backgroundColor && format === 'jpeg') {
    canvas.backgroundColor = '#ffffff';
    canvas.renderAll();
  }

  const mimeType = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';

  const dataUrl = canvas.toDataURL({
    format,
    multiplier,
    quality,
    enableRetinaScaling: false,
  });

  // Restore background and selection
  canvas.backgroundColor = originalBg;
  if (activeObj) {
    canvas.setActiveObject(activeObj);
  }
  canvas.renderAll();

  downloadFile(dataUrl, `${filename}.${format}`);
  return dataUrl;
};

/**
 * Export current canvas to SVG
 */
export const exportCanvasToSVG = (canvas, filename = 'design') => {
  const activeObj = canvas.getActiveObject();
  canvas.discardActiveObject();
  canvas.renderAll();

  const svgData = canvas.toSVG();

  if (activeObj) {
    canvas.setActiveObject(activeObj);
    canvas.renderAll();
  }

  const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  downloadFile(blobUrl, `${filename}.svg`);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
  return svgData;
};

/**
 * Export multi-page project to PDF
 */
export const exportProjectToPDF = async (project, filename = 'presentation') => {
  if (!project || !project.pages || project.pages.length === 0) return;

  const width = project.width;
  const height = project.height;

  // Determine orientation
  const orientation = width >= height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'pt',
    format: [width, height],
  });

  // Create hidden offscreen canvas
  const offscreenCanvasEl = document.createElement('canvas');
  offscreenCanvasEl.width = width;
  offscreenCanvasEl.height = height;
  const offscreenCanvas = new fabric.Canvas(offscreenCanvasEl, {
    width,
    height,
  });

  for (let i = 0; i < project.pages.length; i++) {
    const page = project.pages[i];

    if (i > 0) {
      pdf.addPage([width, height], orientation);
    }

    // Set background
    if (page.background && page.background.type === 'color') {
      offscreenCanvas.backgroundColor = page.background.value;
    } else {
      offscreenCanvas.backgroundColor = '#ffffff';
    }

    // Load canvas JSON
    await new Promise((resolve) => {
      offscreenCanvas.loadFromJSON(page.canvasJSON || { objects: [] }, () => {
        offscreenCanvas.renderAll();
        resolve();
      });
    });

    const pageDataUrl = offscreenCanvas.toDataURL({
      format: 'jpeg',
      quality: 0.95,
      multiplier: 1,
    });

    pdf.addImage(pageDataUrl, 'JPEG', 0, 0, width, height);
  }

  pdf.save(`${filename}.pdf`);
  offscreenCanvas.dispose();
};
