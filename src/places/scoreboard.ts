import * as T from 'three';
import type { Kit, MeshOptions } from '../types';

/** Words, where (0 to 1 across and down), size, and colour. */
export type Words = [text: string, x: number, y: number, size: number, color?: string][];

/** A lit sign whose words can change while you play. */
export const scoreboard = (k: Kit, x: number, y: number, z: number, w: number, h: number, o?: MeshOptions) => {
  const c = document.createElement('canvas');
  c.width = Math.round(w * 400);
  c.height = Math.round(h * 400);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  const g = c.getContext('2d')!;
  k.panel(new T.MeshBasicMaterial({ map: t }), x, y, z, w, h, o);
  let was = '';
  return (lines: Words) => {
    const key = JSON.stringify(lines);
    if (key === was) {
      return;
    }
    was = key;
    g.fillStyle = '#14181f';
    g.fillRect(0, 0, c.width, c.height);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [s, px, py, q, col] of lines) {
      g.font = `700 ${Math.round(q * c.height)}px Figtree,"Segoe UI",sans-serif`;
      g.fillStyle = col || '#ffcf7a';
      g.fillText(s, px * c.width, py * c.height, c.width * 0.94);
    }
    t.needsUpdate = true;
  };
};
