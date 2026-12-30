// 제법의 덩어리: 우주를 품고 웅크린 염소. 그림은 픽셀랩에서 뽑아 다듬은 assets/orb.png(art/fix_orb.py)이고, 여기서는 별을 깜빡이고 은하에 빛을 천천히 돌린다. 원래 그림에 있는 색만 쓴다.
import { Px, C } from './px.js';
const { sin, cos, PI, hypot, floor, atan2 } = Math, N = 12, CX = 47, CY = 48, G = { x: 60, y: 67, a: 22, b: 11.5, r: -.47 };
const rgb = v => [v & 255, v >> 8 & 255, v >> 16 & 255], lum = v => { const [r, g, b] = rgb(v); return r * .3 + g * .59 + b * .11; };
let W = 0, H = 0, B = null, L = null;
export async function loadOrb() {
  const i = new Image(); i.src = 'assets/orb.png'; await i.decode(); W = i.width; H = i.height; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); B = new Uint32Array(x.getImageData(0, 0, W, H).data.buffer.slice(0)); for (let q = 0; q < B.length; q++) B[q] = B[q] >>> 24 > 127 ? (B[q] | 0xff000000) >>> 0 : 0; L = null;
}
/** 밝은 점 덩어리를 모은다. 작은 것은 별, 큰 것은 얼굴과 뿔 */
const lumps = () => { const seen = new Uint8Array(W * H), O = []; for (let s = 0; s < B.length; s++) { if (seen[s] || !B[s] || lum(B[s]) < 128) continue; const Q = [s]; seen[s] = 1; for (let k = 0; k < Q.length; k++) for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) { const q = Q[k] + d; if (q >= 0 && q < B.length && !seen[q] && B[q] && lum(B[q]) >= 128) { seen[q] = 1; Q.push(q); } } O.push(Q); } return O; };
export function orb() {
  if (L) return L; const pal = [...new Set(B)].filter(v => v), near = (r, g, b, top = 999) => { let o = pal[0], d = 1e9; for (const v of pal) { if (lum(v) >= top) continue; const [p, q, s] = rgb(v), e = (p - r) ** 2 * .3 + (q - g) ** 2 * .59 + (s - b) ** 2 * .11; if (e < d) { d = e; o = v; } } return o; };
  const A = lumps(), big = new Uint8Array(W * H), seed = [[40, 50], [65, 28], [17, 40]].map(([x, y]) => y * W + x); for (const Q of A) if (seed.some(s => Q.includes(s))) for (const q of Q) for (const d of [0, 1, -1, W, -W]) big[q + d] = 1;
  // 별: 가장 밝은 점이 가운데, 나머지는 빛살
  const stars = A.filter(Q => Q.length <= 14 && !Q.some(q => big[q])).map((Q, i) => { const m = Q.reduce((a, q) => lum(B[q]) > lum(B[a]) ? q : a), n = {}; for (const q of Q) for (const d of [1, -1, W, -W]) if (!Q.includes(q + d) && B[q + d]) n[B[q + d]] = (n[B[q + d]] || 0) + 1; const bg = +(Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || B[m]), [a, b] = [rgb(B[m]), rgb(bg)]; return { Q, m, bg, mid: near(...a.map((v, k) => v * .5 + b[k] * .5)), ph: i * .381 % 1 }; });
  // 은하: 기울어진 타원 안에서 두 갈래 그늘이 돈다
  const gal = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = y * W + x, dx = x - G.x, dy = y - G.y, u = (dx * cos(G.r) + dy * sin(G.r)) / G.a, v = (dy * cos(G.r) - dx * sin(G.r)) / G.b, r = hypot(u, v); if (!B[q] || big[q] || r > 1 || r < .16 || lum(B[q]) < 90) continue; const [a, b, c] = rgb(B[q]); gal.push([q, atan2(v, u) * 2 + r * 5, near(a * .8, b * .8, c * .88, lum(B[q]))]); }
  return L = Array.from({ length: N }, (_, k) => { const P = new Px(W, H, CX, CY); P.c.set(B); for (const [q, a, d] of gal) if (cos(a - k / N * PI * 2) < -.5) P.c[q] = d; for (const s of stars) { const b = .5 + .5 * cos((k / N + s.ph) * PI * 2); if (b < .62) for (const q of s.Q) if (q !== s.m) P.c[q] = b < .3 ? s.bg : s.mid; if (b < .3) P.c[s.m] = s.mid; } return P; });
}
/** 둘레를 도는 작은 별 세 개 */
export const moons = () => [[7, ['#131040', '#3f6fc8', '#86c8f4', '#e8fbff']], [6, ['#1c0f44', '#7a5fd0', '#b9a4f2', '#f3ecff']], [5, ['#2a1638', '#c08a4a', '#f2d58a', '#fffbe8']]].map(([n, R]) => { const P = new Px(n, n, n >> 1, n >> 1), r = n / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x + .5 - r, Y = y + .5 - r, d = hypot(X, Y); if (d > r) continue; P.c[y * n + x] = C(d > r - 1.05 ? R[0] : X + Y < -r * .35 ? R[3] : X + Y < r * .3 ? R[2] : R[1]); } return P; });
/** 둘레 빛: 물결치는 가장자리의 납작한 빛 접시. 여러 장을 옅게 겹친다 */
export const halo = (r, k, n = 9) => { const s = floor(r * 2 + 8), P = new Px(s, s, s / 2, s / 2); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const X = x - s / 2 + .5, Y = y - s / 2 + .5, a = atan2(Y, X); if (hypot(X, Y) < r * (.93 + sin(a * n + k) * .035 + sin(a * 4 - k) * .03)) P.c[y * s + x] = 0xffffffff; } return P; };
