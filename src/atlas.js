// 모든 그림을 한 장에 모은다. 빈 가장자리는 잘라 내고, 발 기준점에서의 거리만 기억한다.
export const SIZE = 4096;
export const AH = 4096;
export class Atlas {
  constructor() { this.f = {}; this.q = []; }
  add(name, list) { this.f[name] = list.map(P => { const r = { P }; this.q.push(r); return r; }); return this.f[name]; }
  pack() {
    for (const r of this.q) { const { w, h, c, m } = r.P, [ax, ay] = r.P.a0; let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (c[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) x0 = y0 = x1 = y1 = 0; r.w = x1 - x0 + 1; r.h = y1 - y0 + 1; r.sx = x0; r.sy = y0; r.ox = x0 - ax; r.oy = y0 - ay; }
    const D = this.data = new Uint32Array(SIZE * AH); let x = 1, y = 1, row = 0; for (const r of [...this.q].sort((a, b) => b.h - a.h || b.w - a.w)) { if (x + r.w + 1 > SIZE) { x = 1; y += row + 1; row = 0; } if (y + r.h + 1 > AH) throw Error('atlas full'); r.u = x; r.v = y; const { w, c } = r.P; for (let j = 0; j < r.h; j++) D.set(c.subarray((r.sy + j) * w + r.sx, (r.sy + j) * w + r.sx + r.w), (y + j) * SIZE + x); x += r.w + 1; row = Math.max(row, r.h); r.P = null; } this.used = y + row; this.q = []; return this;
  }
}
