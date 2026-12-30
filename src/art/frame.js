// 화면 틀: 덩어리의 복슬복슬한 털과 금빛 뿔에서 가져온 모양. 크림색 판, 도톰한 단추, 나무 게시판 창. 뿔은 제목에만 쓴다. 모두 전투 도트와 같은 굵기.
import { mix, ramp } from '../px.js';
const { sin, cos, PI, hypot, sqrt, max, min, floor, round } = Math;
export const INK = '#2a1530', CREAM = '#fff5de';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, box = (x, X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(X, Y, w, h); };
/** 귀를 둥글린 네모. cut 은 위에서부터 깎는 칸 수 */
const round4 = (x, X, Y, w, h, c, cut = [3, 1, 1]) => { x.fillStyle = c; for (let j = 0; j < h; j++) { const n = cut[min(j, h - 1 - j)] || 0; x.fillRect(X + n, Y + j, w - n * 2, 1); } };
/** 크림색 판 24×24, 8칸 9분할. 아래가 두꺼운 카드 한 장 */
export function plate(body = CREAM, lo = '#dfbb8a', hi = '#ffffff', line = INK) { const [c, x] = mk(24, 24); round4(x, 0, 0, 24, 24, line); round4(x, 1, 1, 22, 22, lo, [2, 1]); round4(x, 1, 1, 22, 19, body, [2, 1]); box(x, 3, 1, 18, 1, hi); box(x, 1, 3, 1, 14, hi); box(x, 2, 2, 1, 1, hi); return c; }
/** 단추 24×24, 8칸 9분할. 도톰한 옆면과 왼쪽 위의 반짝임 */
export function slab(col) { const [c, x] = mk(24, 24), r = ramp(col); round4(x, 0, 0, 24, 24, INK); round4(x, 1, 1, 22, 22, mix(r[1], INK, .28), [2, 1]); round4(x, 1, 1, 22, 18, col, [2, 1]); box(x, 3, 1, 18, 1, mix(col, '#ffffff', .62)); box(x, 2, 2, 20, 2, mix(col, '#ffffff', .24)); box(x, 1, 3, 1, 13, mix(col, '#ffffff', .24)); box(x, 2, 17, 20, 2, mix(col, r[1], .6)); box(x, 3, 3, 3, 1, '#ffffff'); box(x, 3, 4, 1, 1, '#ffffff'); return c; }
/** 그림을 끼우는 테 24×24, 8칸 9분할(가운데는 비어 있다). 스티커처럼 크림 테를 두른다 */
export function rim(col = CREAM, lo = '#e3c79a') { const [c, x] = mk(24, 24); round4(x, 0, 0, 24, 24, INK); round4(x, 1, 1, 22, 22, col, [2, 1]); box(x, 3, 22, 18, 1, lo); box(x, 22, 4, 1, 16, lo); round4(x, 3, 3, 18, 18, INK, [1]); x.globalCompositeOperation = 'destination-out'; round4(x, 4, 4, 16, 16, '#000', [1]); return c; }
/** 그림과 이름을 함께 담는 종이 24×24, 8칸 9분할. 도감의 칸. 테 두께와 귀 모양은 rim 과 같다 */
export function sheet(col = CREAM, lo = '#e3c79a', hi = '#ffffff') { const [c, x] = mk(24, 24); round4(x, 0, 0, 24, 24, INK); round4(x, 1, 1, 22, 22, col, [2, 1]); box(x, 3, 1, 18, 1, hi); box(x, 1, 3, 1, 17, hi); box(x, 3, 22, 18, 1, lo); box(x, 22, 4, 1, 16, lo); return c; }
// ---------- 털 ----------
const FUR = ['#a08fd6', '#c6b4ec', '#e6d6f8', '#fbeef6', '#fffaf2', '#ffffff'], Lt = (() => { const l = hypot(-.45, -.78, .55); return [-.45 / l, -.78 / l, .55 / l]; })();
/** 둥근 털 뭉치들을 높이로 겹쳐 그린다. T: [x, y, 반지름] */
const puff = (x, w, h, T) => {
  const Z = new Float32Array(w * h).fill(-1), V = new Int8Array(w * h).fill(-1); for (const [a, b, r] of T) for (let j = max(0, floor(b - r)); j < min(h, b + r + 1); j++) for (let i = max(0, floor(a - r)); i < min(w, a + r + 1); i++) { const X = (i + .5 - a) / r, Y = (j + .5 - b) / r, q = 1 - X * X - Y * Y; if (q <= 0) continue; const z = sqrt(q), H = z * r, k = j * w + i; if (H <= Z[k]) continue; Z[k] = H; const l = max(0, X * Lt[0] + Y * Lt[1] + z * Lt[2]); V[k] = min(5, floor(1.2 + l * 4.6)); }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (V[k] < 0) { const n = (a, b) => a >= 0 && b >= 0 && a < w && b < h && V[b * w + a] >= 0; if (n(i - 1, j) || n(i + 1, j) || n(i, j - 1) || n(i, j + 1)) box(x, i, j, 1, 1, INK); continue; } box(x, i, j, 1, 1, FUR[V[k]]); }
};
/** 나무 테 게시판. 1학년 봉반 교실의 칠판·게시판과 같은 나무에 종이를 붙였다. w×h 도트로 꼭 맞춰 그린다 */
export function board(w, h, body = CREAM) {
  const [c, x] = mk(w, h), H = h - 4, L = '#e0a062', M = '#bd7440', D = '#8f4f2b', G = '#a5623a', N = 10; x.globalAlpha = .34; round4(x, 0, 4, w, H, '#14081c'); x.globalAlpha = 1;
  round4(x, 0, 0, w, H, INK); round4(x, 1, 1, w - 2, H - 2, M, [2, 1]); box(x, 3, 1, w - 6, 1, '#f2c48a'); box(x, 2, 2, w - 4, 1, L); box(x, 1, 3, 1, H - 6, L); box(x, w - 2, 3, 1, H - 6, D); box(x, 2, H - 3, w - 4, 1, D); box(x, 3, H - 2, w - 6, 1, D);
  for (let i = 0, p = 14; p < w - 26; i++, p += 19 + i * 13 % 17) { const n = 7 + i * 7 % 12; box(x, p, 4 + i % 3, n, 1, G); box(x, w - p - n, H - 5 - i % 3, n, 1, G); } // 나뭇결
  for (let i = 0, p = 16; p < H - 26; i++, p += 17 + i * 11 % 15) { const n = 6 + i * 5 % 11; box(x, 4 + i % 3, p, 1, n, G); box(x, w - 5 - i % 3, H - p - n, 1, n, G); }
  for (const [X, Y] of [[4, 4], [w - 8, 4], [4, H - 8], [w - 8, H - 8]]) { round4(x, X - 1, Y - 1, 6, 6, INK, [1]); box(x, X, Y, 4, 4, '#efa42c'); box(x, X, Y, 3, 1, '#ffeb94'); box(x, X, Y, 1, 3, '#ffeb94'); box(x, X + 1, Y + 3, 3, 1, '#b3681f'); } // 놋쇠 못
  round4(x, N, N, w - N * 2, H - N * 2, INK, [1]); round4(x, N + 1, N + 1, w - N * 2 - 2, H - N * 2 - 2, body, [0]); box(x, N + 1, N + 1, w - N * 2 - 2, 2, mix(body, '#c9a878', .55)); box(x, N + 1, N + 1, 1, H - N * 2 - 2, mix(body, '#c9a878', .4)); return c;
}
/** 창 위에 거는 현수막. 교문의 '봉멤 문화제' 현수막과 같은 천 */
export function banner(w = 168, h = 34) {
  const [c, x] = mk(w, h), R = '#c22b36', S = '#9c1c2c', Q = '#6e1224', B = h - 6; for (const s of [0, 1]) { const X = i => s ? w - 1 - i : i; for (let j = 0; j < B; j++) { const n = floor(5 - abs5(j, B)), Y = j + 5; for (let i = max(0, n); i < 20; i++) box(x, X(i), Y, 1, 1, i === max(0, n) || j === 0 || j === B - 1 ? INK : i > 14 ? Q : S); } }
  box(x, 12, 0, w - 24, B, INK); box(x, 13, 1, w - 26, B - 2, R); box(x, 13, 1, w - 26, 1, '#e8606a'); box(x, 13, B - 3, w - 26, 2, S); for (let i = 16; i < w - 18; i += 4) { box(x, i, 3, 2, 1, '#ffc52e'); box(x, i, B - 5, 2, 1, '#ffc52e'); } return c;
}
const abs5 = (j, B) => Math.abs(j - (B - 1) / 2) / ((B - 1) / 2) * 6;
/** 아래 띠 위쪽에 얹는 털 자락. 옆으로 되풀이된다 */
export function hem() { const [c, x] = mk(24, 13), [s, y] = mk(72, 26), T = []; for (let i = -1; i < 7; i++) T.push([i * 12 + 6, i % 2 ? 8.6 : 8, i % 2 ? 6.9 : 7.6]); puff(y, 72, 26, T); x.drawImage(s, 24, 0, 24, 13, 0, 0, 24, 13); return c; }
// ---------- 뿔 ----------
const GOLD = ['#8a4a1c', '#c4741f', '#efa42c', '#ffcf4a', '#ffeb94', '#fffbe0'];
/** 말린 금빛 뿔. k 크기, s 가 -1 이면 왼쪽 뿔 */
export function horn(k = 1, s = 1) {
  const W = floor(48 * k) + 4, H = floor(46 * k) + 4, [c, x] = mk(W, H), hx = s > 0 ? 17 * k + 2 : W - 17 * k - 2, hy = 24 * k + 2, L = []; for (let i = 0; i < 190; i++) { const t = i / 190, a = -PI * .62 + t * PI * 2.15, r = (17 - t * 12.4) * k; L.push([hx + s * (cos(a) * r * 1.02 + 6 * k), hy + sin(a) * r * .94, (6.9 - t * 5) * k, t]); }
  for (const p of [0, 1]) for (const [px, py, r, t] of L) for (let j = floor(py - r - 2); j <= py + r + 2; j++) for (let i = floor(px - r - 2); i <= px + r + 2; i++) { const X = i + .5 - px, Y = j + .5 - py, d = hypot(X, Y); if (!p) { if (d < r + 1.1) box(x, i, j, 1, 1, INK); continue; } if (d > r) continue; const u = X / r, v = Y / r, l = max(0, u * Lt[0] + v * Lt[1] + sqrt(max(0, 1 - u * u - v * v)) * Lt[2]), g = t * 13 % 1; box(x, i, j, 1, 1, g < .2 ? l > .5 ? GOLD[2] : GOLD[1] : GOLD[max(0, min(5, floor((.2 + l * .78 + (g < .4 ? .08 : 0)) * 6)))]); }
  return c;
}
/** 큰 글씨: 도트로 떠서 두꺼운 먹선과 옆면을 두른다. c [위, 아래, 옆면] */
export function big(t, px, c = ['#fff3a8', '#ffb524', '#b3581a'], o = {}) {
  const [m, a] = mk(8, 8); a.font = `${px}px Sec`; const w = Math.ceil(a.measureText(t).width) + 14, h = round(px * 1.12) + 14, d = o.d ?? 4, [q, y] = mk(w, h); y.font = a.font; y.textBaseline = 'top'; y.fillStyle = '#fff'; y.fillText(t, 7, 6); const D = y.getImageData(0, 0, w, h).data, on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && D[(j * w + i) * 4 + 3] > 120; let y0 = h, y1 = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { y0 = min(y0, j); y1 = max(y1, j); }
  const [e, x] = mk(w, h), K = o.ln ?? 2, put = (i, j, v) => box(x, i, j, 1, 1, v), any = (i, j) => { for (let b = -K; b <= K + d; b++) for (let g = -K; g <= K; g++) if (g * g + (b > d ? (b - d) ** 2 : b < 0 ? b * b : 0) <= K * K + 1 && on(i - g, j - b)) return 1; return 0; };
  const out = new Uint8Array(w * h), Q = [0]; out[0] = 1; while (Q.length) { const p = Q.pop(), i = p % w, j = p / w | 0; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < w && b < h && !out[b * w + a] && !on(a, b) && !any(a, b)) { out[b * w + a] = 1; Q.push(b * w + a); } } // 글자 속 빈 곳은 먹으로 메운다
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (on(i, j)) { const k = (j - y0) / (y1 - y0 || 1); put(i, j, !on(i, j - 1) ? '#ffffff' : k < .5 ? c[0] : c[1]); continue; } let s = 0; for (let b = 1; b <= d; b++) if (on(i, j - b)) { s = 1; break; } if (s) put(i, j, c[2]); else if (!out[j * w + i]) put(i, j, INK); } void m; void q; return e;
}
/** 바닥 무늬: 작은 염소 머리가 비스듬히 놓인 천 */
export function cloth(a = '#2f1c3b', b = '#372245') { const [c, x] = mk(64, 48), M = ['.##.......##.', '##.##...##.##', '#...#####...#', '##..#####..##', '.##########..', '...#######...', '...#######...', '....#####....', '.....###.....']; box(x, 0, 0, 64, 48, a); x.fillStyle = b; for (const [X, Y] of [[8, 7], [40, 31]]) M.forEach((r, j) => [...r].forEach((k, i) => { if (k === '#') x.fillRect(X + i, Y + j, 1, 1); })); return c; }
