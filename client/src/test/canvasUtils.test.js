import { describe, it, expect } from 'vitest';
import { createShape, createText } from '../utils/canvasUtils';

describe('Canvas Object Creation Utilities', () => {
  it('should create rectangle shape with correct options', () => {
    const rect = createShape('rect', { width: 300, height: 200, fill: '#ff0000' });
    expect(rect.type).toBe('rect');
    expect(rect.width).toBe(300);
    expect(rect.height).toBe(200);
    expect(rect.fill).toBe('#ff0000');
    expect(rect.name).toBe('Rectangle');
  });

  it('should create rounded rectangle shape with corner radius', () => {
    const rounded = createShape('rounded-rect', { rx: 20, ry: 20 });
    expect(rounded.type).toBe('rect');
    expect(rounded.rx).toBe(20);
    expect(rounded.ry).toBe(20);
    expect(rounded.name).toBe('Rounded Rectangle');
  });

  it('should create circle shape with specified radius', () => {
    const circle = createShape('circle', { radius: 50, fill: '#00ff00' });
    expect(circle.type).toBe('circle');
    expect(circle.radius).toBe(50);
    expect(circle.fill).toBe('#00ff00');
  });

  it('should create heading text with Montserrat font preset', () => {
    const heading = createText('heading', 'Big Launch Announcement');
    expect(heading.text).toBe('Big Launch Announcement');
    expect(heading.fontSize).toBe(52);
    expect(heading.fontFamily).toBe('Montserrat');
    expect(heading.fontWeight).toBe('800');
  });

  it('should create subheading and body text presets', () => {
    const sub = createText('subheading', 'Subheading text');
    expect(sub.fontSize).toBe(28);

    const body = createText('body', 'Paragraph description text');
    expect(body.fontSize).toBe(18);
    expect(body.lineHeight).toBe(1.5);
  });
});
