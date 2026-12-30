// 봉즈란고교 가을 문화제: 학교 정문 앞(gate) · 운동장(yard) · 교실(room) 의 배경 그림. 한 번만 그려 두고 조각으로 쓴다.
import { C, mix } from './px.js';
import { WMAP } from './art/wing.js';
import { vnoise as vn, hash as H } from './art/world.js';
import { kind, cx, cy, toPaths, TW, TH, GX, GY, COLS, ROWS, HW, ORB, MAP } from './field.js';
import { LANDS } from './scenery2.js';
const { min, max, hypot, floor, abs, round, sin, cos, PI } = Math, X0 = -32, Y0 = -32, W = 1024, HH = 604;
let c, D; const hs = a => a.map(C), at = (x, y) => x >= X0 && y >= Y0 && x < X0 + W && y < Y0 + HH ? (y - Y0) * W + x - X0 : -1;
const hexOf = v => '#' + [v & 255, v >> 8 & 255, v >> 16 & 255].map(q => q.toString(16).padStart(2, '0')).join('');
const S = (x, y, q) => { const i = at(x, y); if (i >= 0) c[i] = typeof q === 'number' ? q : C(q); };
const R = (x, y, w, h, q) => { const v = C(q); x = round(x); y = round(y); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = at(x + a, y + b); if (i >= 0) c[i] = v; } };
/** 그 자리를 색 q 쪽으로 k 만큼 물들인다(그늘과 빛) */
const T = (x, y, w, h, q, k, f) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { if (f && !f(a, b)) continue; const i = at(round(x) + a, round(y) + b); if (i >= 0) c[i] = C(mix(hexOf(c[i]), q, k)); } };
const box = (x, y, w, h, q, o = {}) => { const k = o.k || '#4a3230'; R(x, y, w, h, k); R(x + 1, y + 1, w - 2, h - 2, q); R(x + 1, y + 1, w - 2, 1, o.hi || mix(q, '#fff6e0', .45)); R(x + 1, y + h - 2, w - 2, 1, o.lo || mix(q, '#4a2a3a', .35)); };
const disc = (x, y, r, q, ry = r) => { const v = C(q); for (let b = -ry; b <= ry; b++) for (let a = -r; a <= r; a++) if ((a / (r + .4)) ** 2 + (b / (ry + .4)) ** 2 <= 1) S(x + a, y + b, v); };
let tcv; const txt = (s, x, y, size, font, q, o = {}) => { // 글자도 도트로: 번진 가장자리를 버린다
  tcv ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const f = `${o.b || 400} ${size}px ${font}`; tcv.font = f; const w = Math.ceil(tcv.measureText(s).width) + 4, h = Math.ceil(size * 1.4) + 4; tcv.canvas.width = w; tcv.canvas.height = h; tcv.font = f; tcv.textBaseline = 'top'; tcv.fillStyle = '#fff'; tcv.fillText(s, 2, 2); const d = tcv.getImageData(0, 0, w, h).data, on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d[(b * w + a) * 4 + 3] > (o.th || 118); let y0 = 99, y1 = 0, x0 = 999, x1 = 0; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (on(a, b)) { y0 = min(y0, b); y1 = max(y1, b); x0 = min(x0, a); x1 = max(x1, a); }
  const ox = round(x - (o.l ? x0 : (x0 + x1 + 1) / 2)), oy = round(y - (y0 + y1 + 1) / 2), dy = o.dy || (() => 0); if (o.k) for (let b = y0 - 1; b <= y1 + 1; b++) for (let a = x0 - 1; a <= x1 + 1; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) S(ox + a, oy + b + dy(ox + a), o.k); for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) if (on(a, b)) S(ox + a, oy + b + dy(ox + a), q); return x1 - x0 + 1; };
/** 길과 마당의 가장자리까지 거리: 0 보다 작으면 길 위 */
let px, py; const pad = (x, y) => { const a = (x - px) / 60, b = (y - py) / 44; return Math.sqrt(a * a + b * b); }, edge = (x, y) => { const i = at(x, y); return i < 0 ? 99 : min(D[i] - HW, (pad(x + .5, y + .5) - 1) * 46); };
const cell = (x, y) => [floor((x - GX) / TW), floor((y - GY) / TH)], LEAF = ['#d8622a', '#f0922e', '#c04a22', '#f5bb3a', '#e87a30'];
const LF = [['.aa..', 'aabb.', '.abbd', '..dd.'], ['..a..', '.aab.', 'aabbd', '.dbd.', '..d..'], ['a.a..', 'aaab.', '.abbd', '...d.'], ['.ab.', 'aabd', '.bd.'], ['aa.', 'abb', '.bd']];
const leafAt = (x, y, k) => { const q = LEAF[floor(H(x, y, 61) * 5)], P = { a: mix(q, '#fff0b0', .3), b: q, d: mix(q, '#4a1e18', .42) }, L = LF[floor(k * 5)], f = H(x, y, 62) > .5; L.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const v = P[r[f ? r.length - 1 - i : i]]; if (v) S(x + i, y + j, v); } }); };
/** 떨어진 낙엽을 흩는다. n = 많기, ok = 놓아도 되는 곳 */
const litter = (n, ok) => { for (let j = 0; j < 46; j++) for (let i = -2; i < 82; i++) { const h = H(i, j, 191), cl = vn(i * .16, j * .2, 7), x = i * 12 + floor(H(i, j, 192) * 9), y = j * 12 + floor(H(i, j, 193) * 9); if (h < n * (cl < .45 ? .2 : cl * 2.2) * (ok ? ok(x, y) : 1)) leafAt(x, y, H(i, j, 194)); } };

// ---------- 바닥 ----------
const BR = hs(['#cda385', '#c39778', '#d8b193', '#b98b6c']), BM = C('#ad8063'), CUR = C('#eedfc3'), CUJ = C('#d2bc98'), CUK = C('#8f6d52');
const G1 = hs(['#c6be66', '#bab25a', '#d3cc78']), G2 = hs(['#b5ad54', '#aba24b', '#c1b962']), GL = C('#a39a46'), GW = hs(['#a59a4c', '#998d44', '#b3a85a']), GD = C('#7f7638');
const SD = hs(['#e3c89c', '#dabd8e', '#ecd4ac']), SE = hs(['#d8ba8a', '#cfb07e', '#e2c698']), SW = hs(['#cfae7a', '#c5a26e', '#d9ba88']), TR = hs(['#cf7f58', '#c5734d', '#d88c66']), CH = C('#fbf2de'), CS = C('#a95a3c');
const FL = hs(['#c0926a', '#b6875f', '#ca9d76']), FA = hs(['#d8b088', '#cfa57c', '#e2bd97']), FK = C('#9a6e4c'), FAK = C('#bb8f68');
const tone = (x, y, P, s = 3) => { const n = vn(x * .06, y * .08, s) * .6 + vn(x * .19, y * .25, s + 1) * .4; return P[n > .62 ? 2 : n < .38 ? 1 : 0]; };
/** 마룻널: 가로로 긴 나무판 */
const plank = (x, y, P, k) => { const j = floor(y / 9), o = floor(H(j, 0, 8) * 60), i = floor((x + o) / 58), u = (x + o) - i * 58, v = y - j * 9; if (v === 0 || u === 0) return k; const t = H(i, j, 9), g = vn(x * .05 + i * 9, y * .9 + j * 7, 5); return P[t < .3 ? 1 : t > .72 ? 2 : 0] === P[1] ? (g > .68 ? P[0] : P[1]) : g < .28 ? P[1] : P[t > .72 ? 2 : 0]; };
/** 보도블록 */
const brick = (x, y) => { const j = floor(y / 7), u = (x + (j % 2 ? 7 : 0) + 700) % 14, i = floor((x + (j % 2 ? 7 : 0) + 700) / 14); if (y - j * 7 === 0 || u === 0) return BM; const h = H(i, j, 12); return BR[h < .2 ? 3 : h < .5 ? 1 : h > .86 ? 2 : 0]; };
function ground(sc, M, y0, y1) {
  const L = LANDS[sc];   for (let y = y0; y < y1; y++) for (let x = X0; x < X0 + W; x++) {
    const i = at(x, y), e = edge(x, y), [q, r] = cell(x, y), k = kind(q, r), on = q >= 0 && q < COLS && r >= 0 && r < ROWS, p = pad(x + .5, y + .5), chk = (q + r) % 2, u = x - GX - q * TW, w = y - GY - r * TH, put = on && 'GBPH'.includes(k) || on && k === 'O'; let v;
    if (L) { v = L.px(x, y, e, put, chk, u, w, q, r, M); if (e < 0 && edge(x, y - 3) >= 0) v = C(mix(hexOf(v), L.sh[0], edge(x, y - 1) >= 0 ? L.sh[1] : L.sh[2])); }
    else if (sc === 'gate') { v = e < 0 ? brick(x, y) : e < 4 ? (e < 1 ? CUJ : (floor(x / 15) + floor(y / 13)) % 2 && (x % 15 === 0 || y % 13 === 0) ? CUJ : CUR) : e < 5 ? CUK : put ? (u < 1 || w < 1) && H(x >> 2, y >> 2, 6) > .15 ? GL : tone(x, y, chk ? G1 : G2) : tone(x, y, GW); if (e >= 5) { const s = H(x >> 1, y, 5); if (s > .94) v = put ? G1[2] : GW[2]; else if (s < .05) v = put ? GL : GD; } if (e < 0 && edge(x, y - 3) >= 0) v = C(mix(hexOf(v), '#5a2f3c', edge(x, y - 1) >= 0 ? .5 : .28)); }
    else if (sc === 'yard') { if (e < 0) { const d = D[i]; v = tone(x, y, TR); const s = H(x, y, 7); if (s > .965) v = CS; if (abs(d - 6.8) < .62 || d > HW - 3 && d < HW - 1.4) v = H(x, y, 8) > .1 ? CH : TR[2]; } else { v = put ? tone(x, y, chk ? SD : SE) : tone(x, y, SW); const s = H(x >> 1, y, 5); if (s > .965) v = SD[2]; else if (s < .03) v = SW[1]; if (put && e > 4 && (u < 1 || w < 1) && H(x >> 1, y >> 1, 6) > .28) v = CH; if (e < 1.2) v = C('#8f4a34'); else if (e < 2.4) v = CH; } }
    else { v = plank(x, y, e < 0 ? FA : FL, e < 0 ? FAK : FK); if (e >= 0 && e < 3) v = e < 1 ? C('#a87c58') : CH; if (e < -4 && e > -5.2 && (x + y) % 9 < 5) v = C('#efd9b4'); }
    if (p < 1) { const a = Math.atan2((y - py) / 44, (x - px) / 60), g = vn(x * .11, y * .16, 9), RM = sc === 'room', A = L?.pad; if (A) { v = C(p > .93 ? A[0] : p > .86 ? A[1] : p > .82 ? A[2] : g > .6 ? A[3] : g < .36 ? A[4] : A[5]); if (p < .62 && p > .585 && floor((a + PI) / (PI / 12)) % 2 || p < .5 && p > .475) v = C(A[6]); } else { v = p > .93 ? C(RM ? '#8a2f3a' : '#cdb48e') : p > .86 ? C(RM ? '#f3dfb0' : '#f0dfbe') : p > .82 ? C(RM ? '#8a2f3a' : '#b08c62') : C(RM ? (g > .6 ? '#c9505a' : g < .36 ? '#b23f4c' : '#be4854') : g > .6 ? '#ecd6a8' : g < .36 ? '#dcc190' : '#e4cb9c'); if (p < .62 && p > .585 && floor((a + PI) / (PI / 12)) % 2 || p < .5 && p > .475) v = C(RM ? '#f7dca0' : '#fff3d0'); } }
    c[i] = v;
  }
}
/** 비행 표시: 비행 봉멤이 서는 칸. 땅에 납작하게 그린 날개라서 앞뒤의 캐릭터를 가리지 않는다 */
const WING = { gate: ['#fff6d8', '#8a7a3a'], yard: ['#ffffff', '#a07848'], room: ['#fff6e0', '#7a4a2c'], city: ['#eae4ff', '#4d4378'], lobby: ['#4a62a8', '#fff8e8'], class: ['#4a62a8', '#fff8e8'], wwe: ['#4a62a8', '#fff8e8'], town: ['#ffffff', '#5a8a34'], wood: ['#effbe0', '#33603f'], peak: ['#6f9be0', '#ffffff'] };
function mark(q, r, sc) {
  const [a, b] = WING[sc] || WING.gate, x = GX + q * TW + TW / 2, y = GY + r * TH + (sc === 'room' ? 20 : TH / 2), D = (X, Y, c, k) => T(round(X), round(Y), 1, 1, c, k);
  for (let s = 0; s < 4; s++) { const sx = s % 2 ? 1 : -1, sy = s > 1 ? 1 : -1, W = 20, H0 = sc === 'room' ? 14 : 17; for (let i = 0; i < 8; i++) for (const o of [0, 1]) { D(x + sx * (W - i) - (sx > 0 ? 1 : 0), y + sy * (H0 - o) - (sy > 0 ? 1 : 0), a, .85); D(x + sx * (W - o) - (sx > 0 ? 1 : 0), y + sy * (H0 - i) - (sy > 0 ? 1 : 0), a, .85); } }
  WMAP.forEach((r, Y) => [...r].forEach((k, X) => { if (k === '.') return; for (const s of [0, 1]) D(x + (s ? X - 16 : 15 - X), y + Y - 8, k === 'k' ? b : k === 'b' ? mix(a, b, .42) : a, k === 'k' ? .5 : .95); }));
}
const marks = sc => { for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if (kind(q, r) === 'H') mark(q, r, sc); };

// ---------- 학교 건물 ----------
/** 창: 쇠창틀, 하늘이 비친 유리 */
function win(x, y, w, h, n = 2, o = {}) {
  R(x - 1, y - 1, w + 2, h + 2, '#b39c78'); R(x, y, w, h, '#75858c'); R(x, y, w, 1, '#56646e'); const cw = (w - 2 - (n - 1) * 2) / n, th = round(h * .3);
  for (let i = 0; i < n; i++) { const X = round(x + 1 + i * (cw + 2)), cwr = floor(cw); for (let b = 1; b < h - 1; b++) { if (b === th) continue; for (let a = 0; a < cwr; a++) { const k = b / h, d = (a + (h - b) * .7 + i * 5 + floor(x / 7)) % 26; let q = k < .3 ? '#5f8198' : k < .62 ? '#7298ad' : '#8db2c0'; if (d < 5) q = mix(q, '#e8f6f8', .34); else if (d < 7) q = mix(q, '#e8f6f8', .16); if (o.leaf && b > h * .62 && vn((x + a) * .16, b * .3, 5) > .52) q = mix('#c4743c', q, .4); S(X + a, y + b, q); } } }
  R(x, y + th, w, 1, '#8f9fa4'); R(x - 2, y + h + 1, w + 4, 2, '#fff7e2'); R(x - 2, y + h + 3, w + 4, 1, '#bda681');
}
function pilaster(x, y0, y1, w) { R(x, y0, w, y1 - y0, '#f5ead0'); R(x, y0, 1, y1 - y0, '#fffaea'); R(x + w - 2, y0, 2, y1 - y0, '#cdb690'); R(x + w, y0, 1, y1 - y0, '#a08a68'); T(x + w + 1, y0, 3, y1 - y0, '#8a6f5a', .22); }
/** 가운데가 살짝 처진 빨간 현수막 */
function banner(x, y, w, h, s, size) {
  const sag = X => round((h > 18 ? 3 : 2) * (1 - ((X - x - w / 2) / (w / 2)) ** 2)); for (let a = 0; a < w; a++) { const d = sag(x + a), f = sin(a * .13) * .5 + .5; for (let b = 0; b < h; b++) S(x + a, y + b + d, b === 0 || b === h - 1 || a === 0 || a === w - 1 ? '#5a1420' : b === 1 ? '#e2564a' : b > h - 4 ? '#8f1c26' : f > .8 ? '#cf3a35' : f < .2 ? '#a9242b' : '#bd2c30'); T(x + a, y + h + d, 1, 3, '#7a5f52', .35); }
  txt(s, x + w / 2, y + h / 2, size, 'Gal', '#ffd84a', { k: '#6a141c', dy: sag }); for (const X of [x - 3, x + w]) R(X, y - 1, 3, 3, '#e8d7b8');
}
function school(M) {
  // 양쪽 교실동
  for (let y = -30; y < 131; y++) for (let x = -20; x < 985; x++) { const n = vn(x * .05, y * .06, 21); S(x, y, n > .64 ? '#eadbbd' : n < .34 ? '#dccba9' : '#e4d3b3'); }
  for (let k = 0; k < 7; k++) for (const s of [0, 1]) { const x = s ? 617 + k * 62 : 331 - k * 62; if (x < -60 || x > 980) continue; for (const y of [4, 66]) win(x + 14, y, 42, y < 9 ? 42 : 40, 2, { leaf: y > 9 }); }
  for (const [a, b] of [[-20, 393], [617, 985]]) { R(a, 53, b - a, 8, '#f3e6c9'); R(a, 53, b - a, 1, '#fffaea'); R(a, 60, b - a, 1, '#b8a27d'); T(a, 61, b - a, 4, '#8a6f5a', .26); R(a, 116, b - a, 14, '#d3c1a0'); R(a, 116, b - a, 1, '#f3e6c9'); for (let x = a; x < b; x += 24) R(x, 118, 1, 12, '#b8a27d'); }
  for (let k = 0; k < 7; k++) for (const s of [0, 1]) { const x = s ? 617 + k * 62 : 331 - k * 62; pilaster(x, -30, 130, 9); }
  // 가운데 현관동
  for (let y = -30; y < 134; y++) for (let x = 393; x < 617; x++) { const n = vn(x * .05, y * .06, 25); S(x, y, n > .6 ? '#f3e7cd' : n < .36 ? '#e8dabb' : '#eee1c4'); } T(617, -30, 7, 160, '#8a6f5a', .3); R(393, -30, 1, 164, '#fffaea'); R(616, -30, 1, 164, '#a08a68');
  win(424, 64, 162, 34, 6); for (const x of [393, 599]) { pilaster(x, -30, 134, 18); }
  for (const x of [395, 599]) { R(x, 35, 14, 66, '#6a5a58'); R(x + 1, 36, 12, 64, '#fffdf4'); R(x + 1, 98, 12, 2, '#d8cfc0'); T(x + 14, 37, 2, 65, '#8a6f5a', .4);[...'봉즈란고교'].forEach((s, i) => txt(s, x + 7, 43 + i * 12, 10, 'Gal', '#3a3040')); }
  // 교표
  disc(505, 48, 21, '#a99a86'); disc(505, 47, 21, '#4b4550'); disc(505, 47, 20, '#fbf6ea'); disc(505, 47, 18, '#8c8580'); disc(505, 47, 17, '#fbf6ea'); for (let i = 0; i < 18; i++) { const a = PI * .5 + (i < 9 ? 1 : -1) * (.35 + (i % 9) * .28), X = 504.5 + cos(a) * 14.6, Y = 46.5 + sin(a) * 14.6; R(round(X), round(Y), 2, 2, i % 2 ? '#6f7f62' : '#93a37e'); } txt('봉', 505.5, 47.5, 20, 'Gal', '#2e2836');
  banner(411, 72, 188, 24, '봉멤 문화제 개최!', 20);
  // 현관: 유리문, 기둥, 지붕, 계단
  R(424, 108, 162, 28, '#5b4a44'); R(426, 110, 158, 26, '#6f5a4c'); for (const [x, w] of [[430, 34], [468, 34], [508, 34], [546, 34]]) { R(x, 110, w, 25, '#8f5a34'); R(x, 110, w, 1, '#c08a58'); for (const X of [x + 3, x + w / 2 + 1]) { R(X, 113, w / 2 - 4, 20, '#4f666c'); for (let b = 0; b < 20; b++) for (let a = 0; a < w / 2 - 4; a++) { const d = (a + 20 - b + x) % 17; if (d < 4) S(X + a, 113 + b, '#7f9c9c'); else if (b > 11) S(X + a, 113 + b, '#a9835a'); } R(X, 124, w / 2 - 4, 1, '#8f5a34'); } } T(424, 108, 162, 6, '#2a1620', .45);
  R(412, 99, 186, 11, '#4a3a3c'); R(413, 100, 184, 9, '#f6ecd2'); R(413, 100, 184, 2, '#fffaea'); R(413, 106, 184, 3, '#cdb690');
  for (const x of [418, 462, 540, 584]) { R(x, 109, 9, 29, '#5a4844'); R(x + 1, 109, 7, 28, '#f0e4c8'); R(x + 1, 109, 2, 28, '#fffaea'); R(x + 6, 109, 2, 28, '#c4ad88'); T(x + 1, 109, 7, 4, '#5a4038', .4); R(x - 1, 135, 11, 3, '#d9c8a6'); }
  // 앞마당 그늘
  T(-20, 130, 440, 7, '#4a3040', .3); T(590, 130, 400, 7, '#4a3040', .3); for (let i = 0; i < 3; i++) { const w = 170 + i * 10, x = 505 - w / 2, y = 137 + i * 5; R(x, y, w, 5, '#e6d9bd'); R(x, y, w, 1, '#fdf6e4'); R(x, y + 4, w, 1, '#a89272'); }
  // 정문 담장과 문기둥
  const gx = M.key[0][0] === 3 ? cx(3) : cx(M.key[0][0]), y0 = 398, y1 = 434; R(-20, y1, 1010, 12, '#b9b0a6'); for (let x = -20; x < 990; x += 22) R(x, y1, 1, 12, '#9c938a'); R(-20, y1, 1010, 2, '#8a7f78'); R(-20, y1 + 11, 1010, 2, '#d8d0c4'); for (let y = y1 + 13; y < 560; y++) for (let x = -20; x < 990; x++) { const n = vn(x * .08, y * .1, 31), s = H(x, y, 32); S(x, y, s > .95 ? '#a39d98' : s < .04 ? '#7c7672' : n > .6 ? '#96908b' : n < .4 ? '#89837e' : '#8f8984'); } for (let x = -10; x < 990; x += 44) R(x, 506, 24, 3, '#d8d2c4');
  for (let y = y1; y < 560; y++) for (let x = round(gx - 24); x < gx + 24; x++) if (y < y1 + 13) S(x, y, brick(x, y));
  const wallB = (a, b) => { for (let y = y0; y < y1; y++) for (let x = a; x < b; x++) { const j = floor((y - y0) / 5), u = (x + (j % 2 ? 6 : 0) + 600) % 12, i = floor((x + (j % 2 ? 6 : 0) + 600) / 12), h = H(i, j, 41); S(x, y, (y - y0) % 5 === 0 || u === 0 ? '#9a4f32' : h < .25 ? '#b9603a' : h > .8 ? '#dd8c5a' : '#cb7146'); } R(a, y0 - 5, b - a, 6, '#5a3a34'); R(a, y0 - 4, b - a, 4, '#efe0c2'); R(a, y0 - 4, b - a, 1, '#fffaea'); T(a, y0 + 1, b - a, 3, '#4a2028', .4); T(a, y1 - 5, b - a, 5, '#4a2028', .22); };
  wallB(-20, gx - 40); wallB(gx + 40, 990); T(-20, y0 - 9, gx - 20, 4, '#4a3040', .25); T(gx + 40, y0 - 9, 960 - gx, 4, '#4a3040', .25);
  for (const s of [-1, 1]) { const x = round(gx + s * 36 - 11); R(x - 1, 383, 24, 54, '#5a2a24'); for (let y = 390; y < 436; y++) for (let a = 0; a < 22; a++) { const j = floor((y - 390) / 5), u = (a + (j % 2 ? 5 : 0)) % 11, h = H(floor((a + (j % 2 ? 5 : 0)) / 11), j + s * 9, 42); S(x + a, y, (y - 390) % 5 === 0 || u === 0 ? '#a3563a' : a > 17 ? '#b9603a' : h > .7 ? '#ea9c66' : '#d87f50'); } R(x - 3, 381, 28, 9, '#5a3a34'); R(x - 2, 382, 26, 7, '#f3e6c9'); R(x - 2, 382, 26, 2, '#fffaea'); R(x - 2, 387, 26, 2, '#cdb690'); T(x + 22, 390, 5, 46, '#4a2028', .35); }
  const nx = gx < 400 ? gx + 56 : gx - 142; R(nx, 409, 86, 17, '#3a2622'); R(nx + 1, 410, 84, 15, '#4f4038'); R(nx + 1, 410, 84, 1, '#7a6858'); txt('봉즈란 고등학교', nx + 43, 417.5, 10, 'Gal', '#f0cf7a');
  // 자전거 · 쇠울타리 · 화분
  bike(gx < 400 ? 836 : 60, 447, '#c23a34'); bike(gx < 400 ? 800 : 98, 445, '#3f78a8');
}
function bike(x, y, q) { for (const X of [x, x + 25]) { for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; S(round(X + cos(a) * 8), round(y - 8 + sin(a) * 8), '#2e2630'); if (i % 5 === 0) for (let k = 2; k < 7; k += 2) S(round(X + cos(a) * k), round(y - 8 + sin(a) * k), '#a8a2a4'); } S(X, y - 8, '#e8e0d4'); } T(x - 8, y, 42, 3, '#3a2a34', .35); const L = (a, b, d, e, v) => { const n = max(abs(d - a), abs(e - b)); for (let i = 0; i <= n; i++) S(round(x + a + (d - a) * i / n), round(y + b + (e - b) * i / n), v); }; for (const [a, b, d, e] of [[0, -8, 7, -17], [7, -17, 20, -17], [20, -17, 25, -8], [7, -17, 12, -8], [12, -8, 20, -17], [0, -8, 12, -8]]) { L(a, b, d, e, q); L(a, b + 1, d, e + 1, mix(q, '#2a1020', .4)); } L(20, -17, 19, -21, '#5a5058'); L(16, -22, 21, -21, '#5a5058'); L(7, -17, 6, -20, '#5a5058'); R(x + 3, y - 21, 7, 2, '#4a3230'); }

// ---------- 운동장 ----------
/** 문화제 노점: 줄무늬 차양, 음식 진열대, 가게 이름 */
function stall(x, y, w, a, b, name, food) {
  T(x - 1, y, w + 8, 5, '#4a3040', .3); R(x + 2, y - 34, w - 4, 34, '#4a3230'); R(x + 3, y - 30, w - 6, 14, '#7a4a38'); T(x + 3, y - 30, w - 6, 6, '#2a1620', .35); for (let i = 0; i < 4; i++) disc(x + 10 + i * round((w - 20) / 3), y - 23, 2, i % 2 ? '#ffd24a' : '#ff8a4a', 3);
  R(x + 1, y - 17, w - 2, 17, '#4a3230'); R(x + 2, y - 16, w - 4, 15, '#fbf0da'); R(x + 2, y - 16, w - 4, 3, '#c98f5a'); R(x + 2, y - 16, w - 4, 1, '#edbf86'); R(x + 2, y - 3, w - 4, 2, '#dcc8a4'); txt(name, x + w / 2, y - 7, 10, 'Gal', a); for (let i = 0; i < floor((w - 10) / 7); i++) { const X = x + 6 + i * 7; R(X, y - 20, 5, 4, '#4a3230'); R(X + 1, y - 19, 3, 2, food[i % food.length]); }
  for (const X of [x + 1, x + w - 3]) { R(X, y - 34, 2, 18, '#f3e6c9'); R(X + 1, y - 34, 1, 18, '#b8a27d'); }
  for (let i = 0; i < w + 4; i++) { const s = floor(i / 8) % 2, q = s ? '#fff8e8' : a, X = x - 2 + i, e = 14 + round(sqrtc((i % 8 - 3.5) / 4) * 3); for (let k = 0; k < e; k++) S(X, y - 47 + k, k === 0 ? '#4a3230' : k === 1 ? mix(q, '#ffffff', .5) : k > 9 ? mix(q, '#5a2a3a', .22) : q); S(X, y - 47 + e, '#4a3230'); } for (const X of [x - 3, x + w + 2]) R(X, y - 46, 1, 14, '#4a3230'); T(x + 3, y - 30, w - 6, 3, '#2a1620', .3);
}
const sqrtc = v => Math.sqrt(max(0, 1 - v * v)), FLAG = ['#e0453a', '#ffc933', '#4f8fe8', '#5fb84a', '#ff8ab0', '#fff6e4'];
/** 만국기: 두 점 사이에 늘어진 줄과 작은 깃발 */
function bunting(x0, y0, x1, y1, sag, o = 0) { const n = round(abs(x1 - x0)); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)); S(round(x), y, '#6a4a44'); if (i % 13 < 9 && i > 3 && i < n - 9) { const a = i % 13, h = a < 5 ? a * 2 + 1 : (8 - a) * 2 + 1, q = FLAG[(floor(i / 13) + o) % 6]; for (let k = 1; k <= h; k++) S(round(x), y + k, k === h ? mix(q, '#4a1a2a', .4) : a < 4 ? mix(q, '#ffffff', .25) : q); } } }
function yardTop(M) {
  // 뒤쪽: 가을 나무 울타리와 철망
  for (let y = -40; y < 44; y++) for (let x = -20; x < 985; x++) { const n = vn(x * .09, y * .12, 51) * .6 + vn(x * .26, y * .3, 52) * .4; if (y < 30 + n * 14) S(x, y, n > .62 ? '#f0a04a' : n > .5 ? '#dd7c36' : n > .38 ? '#bf5a2a' : '#8f3f22'); } for (let x = -20; x < 985; x += 1) for (let y = 12; y < 47; y++) if ((x + y) % 7 === 0 || (x - y + 700) % 7 === 0) T(x, y, 1, 1, '#dfe8d0', .4); for (let x = -8; x < 985; x += 58) { R(x, 8, 3, 42, '#5f7a68'); R(x, 8, 1, 42, '#9ab8a0'); } R(-20, 46, 1005, 2, '#5f7a68'); T(-20, 48, 1005, 5, '#4a3040', .26);
  const L = M.key[0][0] < 0, sx = L ? 268 : 196; const N = [['떡볶이', '#d8402f', ['#e0453a', '#ff7a4a']], ['붕어빵', '#c9721f', ['#e0a04a', '#c97f3a']], ['타코야키', '#3f6fb0', ['#a8643a', '#ffd24a', '#c97f3a']], ['솜사탕', '#d85f94', ['#ffb3d0', '#ffffff', '#bfe0ff']], ['라면', '#4f8f48', ['#ffe27a', '#f0702c']], ['뽑기', '#8a56b8', ['#ffd24a', '#7cc4ff', '#ff9cc0']]]; N.forEach(([n, q, f], i) => stall(sx + i * 82, 81, 68, q, '#fff8e8', n, f));
  bunting(-10, 16, 300, 20, 6, 0); bunting(300, 20, 640, 18, 7, 2); bunting(640, 18, 975, 14, 8, 4);
  // 조회대와 축구 골대
  const px0 = L ? 70 : 760, p1 = px0 + 110; T(px0 - 2, 80, 118, 6, '#4a3040', .3); R(px0 + 4, 40, 3, 26, '#7a6858'); R(p1 - 7, 40, 3, 26, '#7a6858'); R(px0 + 6, 44, 98, 22, '#8a7a72'); T(px0 + 6, 44, 98, 8, '#2a1620', .35); R(px0 - 2, 36, 114, 7, '#4a3230'); R(px0 - 1, 37, 112, 5, '#7c98a8'); R(px0 - 1, 37, 112, 1, '#b8d0d8'); R(px0, 62, 110, 20, '#5a4844'); R(px0 + 1, 63, 108, 18, '#e4d3b3'); R(px0 + 1, 63, 108, 2, '#fffaea'); R(px0 + 1, 76, 108, 5, '#c9b592'); for (let i = 0; i < 4; i++) { R(px0 + 42, 66 + i * 4, 26, 4, i % 2 ? '#d8c6a2' : '#eee1c4'); } banner(px0 + 14, 45, 82, 15, '봉멤 문화제', 10);
  const gy = 176, G = L ? 868 : 34; T(G + 4, gy, 66, 5, '#4a3040', .25); for (let y = 0; y < 30; y++) for (let x = 0; x < 60; x++) if ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) T(G + 3 + x, gy - 32 + y, 1, 1, '#ffffff', .6); for (const [x, y, w, h] of [[G, gy - 36, 66, 4], [G, gy - 36, 4, 37], [G + 62, gy - 36, 4, 37]]) { R(x - 1, y - 1, w + 2, h + 2, '#5a4a4a'); R(x, y, w, h, '#ffffff'); R(x, y + h - 1, w, 1, '#cfc8c4'); if (w < 9) R(x + w - 1, y, 1, h, '#cfc8c4'); }
}

// ---------- 교실 ----------
/** 책상: 나무판, 쇠다리. 봉멤은 이 위에 선다 */
function desk(q, r) {
  const x = GX + q * TW + 2, y = GY + r * TH + 5, w = 46, h = 32, P = H(q, r, 71) > .5 ? ['#d29a62', '#c78d56', '#deaa74'] : ['#cc935b', '#c0864f', '#d9a46d']; T(x + 1, y + h + 2, w, 9, '#4a2a30', .34); for (const X of [x + 2, x + w - 5]) { R(X, y + h + 2, 3, 7, '#5f666c'); R(X, y + h + 2, 1, 7, '#a9b3b6'); }
  R(x, y, w, h + 4, '#5a3626'); for (let b = 1; b < h; b++) for (let a = 1; a < w - 1; a++) { const n = vn(a * .06 + q * 11, b * .55 + r * 7, 72); S(x + a, y + b, n > .66 ? P[2] : n < .32 ? P[1] : P[0]); } R(x + 1, y + 1, w - 2, 1, '#f0c794'); R(x + 1, y + 1, 1, h - 1, '#e2b482'); R(x + 1, y + h, w - 2, 3, '#99643e'); R(x + 1, y + h, w - 2, 1, '#b67c50');
  if (kind(q, r) !== 'H') { const k = H(q, r, 73); if (k < .2) { R(x + 5, y + 5, 12, 8, '#5a3626'); R(x + 6, y + 6, 10, 6, k < .1 ? '#5f8fd0' : '#e0705a'); R(x + 7, y + 7, 8, 1, '#ffffff'); } else if (k < .34) { R(x + w - 16, y + 5, 11, 8, '#fffaf0'); R(x + w - 14, y + 7, 7, 1, '#a8a0a8'); R(x + w - 14, y + 9, 5, 1, '#a8a0a8'); } else if (k < .42) { R(x + 6, y + 6, 9, 2, '#ffc933'); S(x + 15, y + 6, '#4a3230'); S(x + 15, y + 7, '#4a3230'); } }
}
/** 회색 사물함 */
const locker = (x, y, n, h = 40) => { for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const X = x + i * 16, Y = y + j * h / 2; R(X, Y, 16, h / 2, '#4f5254'); R(X + 1, Y + 1, 14, h / 2 - 2, (i + j) % 3 ? '#989c98' : '#a4a8a2'); R(X + 1, Y + 1, 14, 1, '#c8ccc4'); R(X + 13, Y + 1, 2, h / 2 - 2, '#7f8482'); R(X + 4, Y + 4, 7, 1, '#6a6f6e'); R(X + 4, Y + 6, 7, 1, '#6a6f6e'); R(X + 11, Y + h / 4, 2, 3, '#e0c070'); } };
/** 풍선 묶음 */
const balloons = (x, y, L) => { L.forEach(([a, b, q]) => { for (let i = 0; i < 26 + b; i++) S(round(x + a * (1 - i / (26 - b))), y - 22 + b + i, '#b8a8a0'); }); L.forEach(([a, b, q]) => { disc(x + a, y - 28 + b, 8, '#4a2a3a', 9); disc(x + a, y - 28 + b, 7, q, 8); disc(x + a - 1, y - 30 + b, 5, mix(q, '#ffffff', .22), 5); R(x + a - 4, y - 33 + b, 2, 3, '#ffffff'); S(x + a, y - 19 + b, '#4a2a3a'); }); };
function classroom() {
  for (let y = -40; y < 118; y++) for (let x = -20; x < 985; x++) { const n = vn(x * .04, y * .05, 81); S(x, y, n > .62 ? '#e2d4ba' : n < .36 ? '#d3c3a5' : '#dbccb0'); }
  R(-20, 116, 1005, 14, '#8f5a38'); R(-20, 116, 1005, 2, '#c48a5a'); R(-20, 128, 1005, 2, '#5a3626'); for (let x = -20; x < 985; x += 40) R(x, 118, 1, 10, '#6f4229'); T(-20, 130, 1005, 8, '#4a2a30', .34);
  // 기둥
  for (const x of [58, 208, 316, 656, 940]) { R(x, -40, 10, 158, '#8f5a38'); R(x, -40, 2, 158, '#c48a5a'); R(x + 8, -40, 2, 158, '#6a3f28'); T(x + 10, -40, 4, 156, '#5a3a38', .24); }
  // 창밖: 하늘, 구름, 도시, 단풍
  for (const [x, w] of [[672, 82], [762, 82], [852, 82], [-14, 66]]) { R(x - 2, 30, w + 4, 74, '#6a3f28'); R(x - 1, 31, w + 2, 72, '#a86a42'); for (let y = 33; y < 101; y++) for (let a = 0; a < w; a++) { const X = x + a, k = (y - 33) / 68; let q = k < .35 ? '#6fb4e8' : k < .65 ? '#8cc8f0' : '#b4e0f4'; const cl = vn(X * .045, y * .11, 83); if (cl > .62) q = cl > .7 ? '#ffffff' : '#e4f3fb'; const bh = 62 + floor(H(floor(X / 13), 0, 84) * 22); if (y > bh + 4) q = (X % 13 > 2 && X % 4 < 2 && y % 5 < 2) ? '#c8dcec' : '#92b4cc'; const t = 84 + vn(X * .09, 1, 85) * 14 - 6; if (y > t) q = vn(X * .3, y * .3, 86) > .5 ? '#ee8f3c' : '#c9602c'; S(X, y, q); } for (const a of [floor(w / 2) - 1]) { R(x + a, 33, 3, 68, '#a86a42'); R(x + a, 33, 1, 68, '#d69a68'); } R(x, 52, w, 2, '#a86a42'); R(x - 4, 102, w + 8, 5, '#6a3f28'); R(x - 3, 102, w + 6, 3, '#d69a68'); }
  for (const [x, f] of [[664, 1], [744, 0], [754, 1], [834, 0], [844, 1], [926, 0]]) for (let y = 28; y < 100; y++) for (let a = 0; a < 12; a++) { const t = f ? a : 11 - a, w = 12 - (y > 74 && y < 84 ? 4 : y > 60 ? (y - 60) / 5 : 0); if (t < w) S(x + a, y, t % 4 === 3 ? '#e2cfae' : t % 4 === 0 ? '#fffdf2' : '#f6ecd6'); if (y === 78 && t < w) S(x + a, y, '#e0705a'); }
  // 칠판
  R(332, 34, 316, 76, '#4a2c20'); R(334, 36, 312, 72, '#a86a42'); R(334, 36, 312, 1, '#e0a878'); for (let y = 40; y < 102; y++) for (let x = 338; x < 642; x++) { const n = vn(x * .03, y * .09, 91), s = vn(x * .12 + y * .4, y * .05, 92); S(x, y, s > .74 ? '#5a8a6a' : n > .6 ? '#4a7a5c' : n < .36 ? '#3c6a4e' : '#427254'); } T(338, 40, 304, 3, '#1a2a24', .35); R(334, 104, 312, 4, '#c48a5a'); R(334, 107, 312, 2, '#6a3f28'); for (const [x, q] of [[360, '#ffffff'], [372, '#ffb3d0'], [384, '#ffe27a'], [600, '#9ad0ff']]) R(x, 103, 7, 2, q); R(560, 101, 16, 5, '#4a3a44'); R(561, 102, 14, 2, '#8fa8d0');
  txt('봉멤 문화제', 490, 66, 28, 'Sec', '#fffaf0', { th: 100 }); txt('어서 오세요', 490, 91, 10, 'Gal', '#ffe89a'); const star = (x, y, q) => ['..1..', '..1..', '11111', '.111.', '.1.1.'].forEach((s, j) => [...s].forEach((v, i) => v === '1' && S(x + i, y + j, q))), heart = (x, y, q) => ['.1.1.', '11111', '11111', '.111.', '..1..'].forEach((s, j) => [...s].forEach((v, i) => v === '1' && S(x + i, y + j, q)));[[352, 50], [376, 84], [612, 52], [596, 88], [398, 46]].forEach(([x, y], i) => star(x, y, ['#ffe27a', '#ffb3d0', '#9ad0ff'][i % 3]));[[366, 64], [608, 72], [578, 48], [436, 92], [540, 92]].forEach(([x, y], i) => heart(x, y, i % 2 ? '#ff9cc0' : '#ff7a90')); for (const [x, q] of [[626, '#ffffff'], [346, '#ffd0de']]) for (let i = 0; i < 26; i++) S(round(x + sin(i * .7) * 3), 68 + i, q);
  // 미닫이문과 팻말
  R(98, 40, 104, 78, '#6a3f28'); R(100, 42, 100, 76, '#c48a5a'); R(102, 46, 54, 72, '#4a3a40'); for (let y = 46; y < 118; y++) for (let x = 102; x < 156; x++) { const k = (y - 46) / 72; S(x, y, k > .72 ? plank(x, y, hs(['#8a6248', '#80583e', '#946c52']), C('#6a4834')) : x % 12 === 0 ? '#565a5e' : k < .1 ? '#3a2e36' : '#6e7274'); } T(102, 46, 54, 12, '#1b1024', .4); T(102, 46, 6, 72, '#1b1024', .3); R(156, 44, 42, 74, '#6a3f28'); R(157, 45, 40, 73, '#dba868'); R(157, 45, 40, 1, '#f6d29a'); R(195, 45, 2, 73, '#b07c46'); R(162, 51, 30, 32, '#6a3f28'); for (let y = 0; y < 30; y++) for (let x = 0; x < 28; x++) S(163 + x, 52 + y, (x + y) % 19 < 5 ? '#e4f0ee' : '#b4d0d0'); R(166, 56, 16, 20, '#fff6e4'); R(168, 58, 12, 6, '#f0905a'); R(168, 66, 12, 1, '#a89a94'); R(168, 69, 9, 1, '#a89a94'); R(158, 92, 4, 8, '#8a5a34'); R(101, 36, 58, 14, '#4a2c20'); R(102, 37, 56, 12, '#fffaf0'); txt('1학년 봉반', 130, 43, 10, 'Gal', '#3a3040');
  // 게시판
  R(222, 44, 90, 56, '#6a3f28'); R(224, 46, 86, 52, '#c99a5e'); for (let i = 0; i < 90; i++) S(225 + floor(H(i, 1, 95) * 84), 47 + floor(H(i, 2, 95) * 50), '#b5854c'); for (const [x, y, w, h, q] of [[229, 50, 22, 28, '#ffd0de'], [255, 49, 26, 18, '#fff6e4'], [285, 51, 20, 26, '#bfe4ff'], [256, 71, 22, 23, '#ffe89a'], [230, 82, 20, 13, '#d8f0c0'], [284, 81, 22, 14, '#fff6e4']]) { T(x + 1, y + 2, w, h, '#5a3626', .4); R(x, y, w, h, q); R(x + 3, y + 3, w - 6, round(h * .4), mix(q, '#c94a5a', .5)); for (let k = round(h * .4) + 5; k < h - 2; k += 3) R(x + 3, y + k, w - 8 - k % 4, 1, '#8a7a80'); S(x + (w >> 1), y, '#e0303a'); S(x + (w >> 1), y + 1, '#e0303a'); }
  bunting(212, 24, 332, 26, 6, 1); bunting(652, 18, 975, 12, 8, 3);
  for (let r = 2; r < ROWS; r++) for (let q = 0; q < COLS; q++) if (kind(q, r) !== 'F' && kind(q, r) !== 'P' && kind(q, r) !== 'O') desk(q, r);
  // 구석의 사물함, 상자, 책장, 풍선
  locker(928, 176, 2, 44); locker(928, 226, 2, 44); T(928, 270, 34, 5, '#4a2a30', .34); locker(12, 134, 2, 44); T(12, 178, 34, 5, '#4a2a30', .34);
  for (const [x, y, w, h] of [[930, 154, 26, 21], [936, 140, 18, 14], [372, 402, 34, 26], [408, 410, 24, 18], [424, 396, 20, 14]]) { T(x + 2, y + h, w, 3, '#4a2a30', .34); box(x, y, w, h, '#d2a06a', { k: '#6a4428' }); R(x + 1, y + 1, w - 2, 5, '#e4b984'); R(x + (w >> 1) - 2, y + 1, 5, h - 2, '#f0d2a2'); } balloons(930, 420, [[-12, 6, '#ff7a9a'], [8, 2, '#ffd24a'], [-2, -8, '#7cc4ff']]); balloons(24, 424, [[-6, 4, '#7ad08a'], [10, 0, '#ff9cc0'], [2, -10, '#ffb04a']]);
  // 창으로 든 햇살
  for (const x of [690, 780, 870]) for (let y = 132; y < 330; y++) { const o = (y - 132) * .42; for (let a = 0; a < 58; a++) { const X = round(x - o + a); if (a > 26 && a < 31) continue; const i = at(X, y); if (i >= 0) c[i] = C(mix(hexOf(c[i]), '#ffe9b0', .17 * (1 - (y - 132) / 220))); } }
}
/** 맵 하나를 그리는 일을 여러 토막으로 나눈 것. 한 토막마다 쉬어 갈 수 있다(field.js 의 prep). 끝나면 그림을 돌려준다 */
export function* painting(M) {
  const C0 = new Uint32Array(W * HH), D0 = new Float32Array(W * HH).fill(99), on = () => { c = C0; D = D0; px = cx(ORB[0]); py = cy(ORB[1]); }; on();
  for (let y = -8; y < 548; y += 96) { toPaths(-8, y, 968, min(548, y + 96), (x, y, d) => { D[at(x, y)] = d; }); yield; on(); }
  for (let y = Y0; y < Y0 + HH; y += 48) { ground(M.scene, M, y, min(Y0 + HH, y + 48)); yield; on(); }
  const L = LANDS[M.scene], open = (x, y) => { const [q, r] = cell(x, y); return kind(q, r) === 'F' ? 1.7 : 1; };
  if (L) { L.top(M); yield; on(); L.after?.(M); }
  else if (M.scene === 'gate') { litter(.13, (x, y) => y < 138 || y > 388 ? 0 : edge(x, y) < 5 && edge(x, y) > -2 ? 0 : edge(x, y) < 0 ? .35 : open(x, y) * open(x, y)); yield; on(); school(M); yield; on(); litter(.1, (x, y) => y > 436 ? 1 : 0); }
  else if (M.scene === 'yard') { litter(.07, (x, y) => y < 88 ? 0 : edge(x, y) < 3 && edge(x, y) > -3 ? 0 : open(x, y)); yield; on(); yardTop(M); }
  else classroom();
  yield; on(); marks(M.scene); if (M.dusk) for (let y = -20; y < 560; y++) for (let x = -20; x < 985; x++) { const i = at(x, y); c[i] = C(mix(hexOf(c[i]), '#e0703a', .1)); }
  return { c, X0, Y0, W, H: HH };
}
/** 쉬지 않고 한 번에 */
export const paintScene = M => { const g = painting(M); for (;;) { const r = g.next(); if (r.done) return r.value; } };
/** 그 자리에 지금 칠해진 색(바닥에 비친 모습을 만들 때 쓴다) */
const pick = (x, y) => { const i = at(x, y); return i < 0 ? '#000000' : hexOf(c[i]); };
export { S, R, T, disc, txt, tone, edge, at, pick };
