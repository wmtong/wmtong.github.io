/* Stops flicker. When two flat faces share exactly the same plane, graphics cards can't decide which is in front.
   Before drawing, this finds every such pair and lifts the smaller one by a hair (3 mm). Runs once, on everything. */
export const tidy = bins => {
  const F = [];
  for (const [m, gs] of bins) for (const [g, list] of gs) {
    const p = g.parameters || {}, box = p.width === 1 && p.depth === 1, cyl = p.radiusBottom === 1 && p.height === 1; if ((!box && !cyl) || m.transparent) continue;
    for (const M of list) { const e = M.elements; let ok = true; if (box) for (let a = 0; a < 3 && ok; a++) { const c = [e[a * 4], e[a * 4 + 1], e[a * 4 + 2]], L = Math.hypot(...c); ok = c.filter(v => Math.abs(v) > 1e-4 * L + 1e-7).length === 1; } else ok = Math.abs(e[4]) + Math.abs(e[6]) < 1e-5; if (!ok) continue;
      F.push({ m, box, e, c: [e[12], e[13], e[14]], h: [0, 1, 2].map(i => box ? .5 * (Math.abs(e[i]) + Math.abs(e[4 + i]) + Math.abs(e[8 + i])) : i === 1 ? .5 * Math.abs(e[5]) : Math.hypot(e[i], e[8 + i]) * .9) }); }
  }
  const cells = new Map(); F.forEach((f, i) => { for (let x = Math.floor((f.c[0] - f.h[0]) / 2); x <= Math.floor((f.c[0] + f.h[0]) / 2); x++) for (let z = Math.floor((f.c[2] - f.h[2]) / 2); z <= Math.floor((f.c[2] + f.h[2]) / 2); z++) { const k = x * 4096 + z; (cells.get(k) || cells.set(k, []).get(k)).push(i); } });
  let moved = 0;
  for (let pass = 0; pass < 3; pass++) { let n = 0; for (const L of cells.values()) for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const A = F[L[a]], B = F[L[b]]; if (A === B || A.m === B.m) continue;
    for (let ax = 0; ax < 3; ax++) { if (ax !== 1 && (!A.box || !B.box)) continue; const o = [0, 1, 2].map(q => Math.min(A.c[q] + A.h[q], B.c[q] + B.h[q]) - Math.max(A.c[q] - A.h[q], B.c[q] - B.h[q])), [u, v] = [0, 1, 2].filter(q => q !== ax); if (o[u] < .008 || o[v] < .008) continue;
      if (![-1, 1].some(s => Math.abs(A.c[ax] + s * A.h[ax] - B.c[ax] - s * B.h[ax]) < .0018)) continue;
      const S = A.h[u] * A.h[v] < B.h[u] * B.h[v] ? A : B, k = (S.h[ax] + .003) / S.h[ax]; let col = 0; for (let j = 1; j < 3; j++) if (Math.abs(S.e[j * 4 + ax]) > Math.abs(S.e[col * 4 + ax])) col = j; for (let q = 0; q < 3; q++) S.e[col * 4 + q] *= k; S.h[ax] += .003; n++; } } moved += n; if (!n) break; }
  return moved;
};
