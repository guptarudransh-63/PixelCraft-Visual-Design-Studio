import { fabric } from 'fabric';

const SNAP_THRESHOLD = 8;
const GUIDELINE_COLOR = '#ef4444'; // Red snapping line
const GUIDELINE_WIDTH = 1;

let verticalLine = null;
let horizontalLine = null;

export const initGuidelines = (canvas) => {
  if (!canvas) return;

  const clearGuidelines = () => {
    if (verticalLine) {
      canvas.remove(verticalLine);
      verticalLine = null;
    }
    if (horizontalLine) {
      canvas.remove(horizontalLine);
      horizontalLine = null;
    }
    canvas.requestRenderAll();
  };

  canvas.on('object:moving', (e) => {
    const obj = e.target;
    if (!obj) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;

    const objCenter = obj.getCenterPoint();
    let snappedX = false;
    let snappedY = false;

    // Check Center X snap
    if (Math.abs(objCenter.x - centerX) < SNAP_THRESHOLD) {
      obj.setPositionByOrigin(new fabric.Point(centerX, objCenter.y), 'center', 'center');
      snappedX = true;

      if (!verticalLine) {
        verticalLine = new fabric.Line([centerX, 0, centerX, canvasHeight], {
          stroke: GUIDELINE_COLOR,
          strokeWidth: GUIDELINE_WIDTH,
          selectable: false,
          evented: false,
          strokeDashArray: [4, 4],
        });
        canvas.add(verticalLine);
      }
    } else if (verticalLine) {
      canvas.remove(verticalLine);
      verticalLine = null;
    }

    // Check Center Y snap
    if (Math.abs(objCenter.y - centerY) < SNAP_THRESHOLD) {
      obj.setPositionByOrigin(new fabric.Point(objCenter.x, centerY), 'center', 'center');
      snappedY = true;

      if (!horizontalLine) {
        horizontalLine = new fabric.Line([0, centerY, canvasWidth, centerY], {
          stroke: GUIDELINE_COLOR,
          strokeWidth: GUIDELINE_WIDTH,
          selectable: false,
          evented: false,
          strokeDashArray: [4, 4],
        });
        canvas.add(horizontalLine);
      }
    } else if (horizontalLine) {
      canvas.remove(horizontalLine);
      horizontalLine = null;
    }

    obj.setCoords();
  });

  canvas.on('mouse:up', clearGuidelines);
  canvas.on('selection:cleared', clearGuidelines);
};
