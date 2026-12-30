// 캐릭터마다 다른 배경. 자기 색 다섯 단계를 디더링으로 섞고, 저마다의 무늬(햇살·비늘·물결·벌집·커튼…)를 넣는다.
// 카드는 64×72 도트, 도감의 큰 그림은 156×88 도트. 캐릭터 도트와 같은 굵기로 놓는다.
import { Px } from '../px.js';
const { sin, cos, abs, hypot, atan2, floor, max, min, PI, round, exp, sqrt } = Math, TAU = PI * 2;
const saw = t => t - floor(t), tri = t => abs(saw(t) * 2 - 1), hash = (i, j = 0) => saw(sin(i * 127.1 + j * 311.7) * 43758.5453), step = (a, b, t) => { const k = max(0, min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const BAY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + .5) / 64);
/** 무늬. X,Y 는 캐릭터 가슴을 가운데로 한 자리, r 거리, a 각도. 0 어두움 ~ 1 밝음 */
const F = {
  sun: (X, Y, r, a) => .74 - r / 110 + (saw(a / TAU * 11 + .03) < .5 ? .15 : -.09),
  scale: (X, Y) => { const j = floor(Y / 6), x = X + (j & 1 ? 5 : 0), i = floor(x / 10), d = hypot(x - i * 10 - 5, Y - j * 6 - 6); return .84 - (d > 5.6 ? .5 : d / 14) - Y / 160; },
  frost: (X, Y) => .55 + Y / 90 + .1 * sin((X + Y) / 7) + (saw((X - Y * .6) / 26) < .12 ? .22 : 0),
  lawn: (X, Y, r, a) => { const q = X / (26 + Y * .7); return Y < -9 ? .86 + (Y + 9) / 70 : (saw(q * 1.6 + .25) < .5 ? .5 : .26) + Y / 260; },
  sea: (X, Y) => { let v = .92 + Y / 60; for (let i = 0; i < 6; i++) { const y = -14 + i * 7.5 + sin(X / (7 + i) + i * 2.1) * (1.6 + i * .35); if (Y > y) v = Y - y < 1.4 ? 1 : .66 - i * .075 + (Y - y) / 60; } return v; },
  warp: (X, Y, r, a) => .28 + .36 * tri(sqrt(r) * 1.25 + a / TAU * 2) + max(0, .42 - r / 60),
  dots: (X, Y) => { const s = 6, x = (X + Y) * .7071, y = (X - Y) * .7071, d = hypot(saw(x / s) - .5, saw(y / s) - .5) * s, R = 2.9 - (Y + 24) / 24; return d < R ? .92 : .58 - Y / 190; },
  holes: (X, Y) => { let v = .8 - Y / 150 - X / 240; for (const [x, y, R] of [[-22, -16, 5.5], [21, -11, 4], [-19, 6, 3.6], [23, 9, 6], [2, -20, 3.4], [-28, 22, 6], [12, 24, 4.4], [36, -20, 5], [-38, -4, 5.6], [-50, 14, 5], [44, 22, 5], [-44, -20, 3.8], [58, -4, 6]]) { const d = hypot(X - x, Y - y); if (d < R) v = d > R - 1.3 && Y - y > R * .2 ? 1 : .34 + (Y - y) / R * .16; } return v; },
  thorn: (X, Y) => { let v = .56 - hypot(X, Y) / 150; for (const [p, q, s] of [[-24, 5, 9], [25, 4, 8], [-46, 6, 10], [50, 6, 9], [-66, 4, 8]]) { const x = X - p - sin(Y / s + p) * q, w = abs(x); if (w < 1.3) v = .1; else if (w < 3.4 && saw((Y + p) / 7) < .2) v = .1; else if (w < 2.4) v += .16; } return v; },
  slash: (X, Y) => { const d = X * .8 + Y * .6 - 2, e = abs(X * .62 - Y * .78 + 4); return e < 1.2 + max(0, 3 - abs(d) / 12) ? 1 : e < 5 ? .82 - e / 26 : .5 - abs(d) / 130 + (saw((X * .62 - Y * .78) / 9) < .16 ? .14 : 0); },
  plaid: (X, Y) => { const f = t => { const q = saw(t / 18) * 18; return q < 6 ? .22 : q < 7 ? 0 : q > 11 && q < 12 ? .3 : 0; }; return .34 + f(X + 60) + f(Y + 60) - Y / 260; },
  aim: (X, Y, r) => (abs(X) < .8 || abs(Y) < .8) && r > 8 ? .95 : saw(r / 11) < .5 ? .66 - r / 170 : .34 - r / 240,
  tape: (X, Y) => { const s = saw((X + Y) / 15); return s < .5 ? .84 - Y / 240 : .12 + (saw((X + Y) / 15) - .5) * .25; },
  brick: (X, Y) => { const j = floor((Y + 60) / 7), x = X + (j & 1 ? 7 : 0) + 98, q = saw(x / 14) * 14, p = saw((Y + 60) / 7) * 7, i = floor(x / 14); return p < 1 || q < 1 ? .12 : .42 + hash(i, j) * .24 + (p < 2 ? .16 : 0) + max(0, .2 - hypot(X, Y) / 140); },
  facet: (X, Y) => { const s = 13, u = (X + Y * .5) / s, w = (X - Y * .5) / s, i = floor(u), j = floor(w), t = saw(u) + 1 - saw(w) > 1 ? 1 : 0; return .3 + hash(i * 2 + t, j) * .52 + (saw(u) < .08 || saw(w) < .08 ? .2 : 0) - Y / 260; },
  clinic: (X, Y) => { const g = floor((X + 96) / 8) + floor((Y + 96) / 8); return (g & 1 ? .84 : .6) - Y / 150 + (saw((X + 96) / 8) < .13 || saw((Y + 96) / 8) < .13 ? .1 : 0); },
  ink: (X, Y) => { let v = .96 - (Y + 30) / 260; for (let i = 0; i < 4; i++) { const y = -8 + i * 9 - 7 * sin(X / (17 - i * 2) + i * 2.4) - 3 * sin(X / 6.3 + i); if (Y > y) v = .62 - i * .15 + min(.34, (Y - y) / 26); } return v; },
  berg: (X, Y) => { if (Y > 14) return .52 + .12 * sin(Y * 1.4 + sin(X / 6) * 2); let v = .7 - (Y + 30) / 130; for (const [x, h, w] of [[-26, 26, 15], [27, 22, 16], [-54, 30, 20], [58, 27, 18], [2, 16, 20]]) { const t = 14 - h * (1 - abs(X - x) / w); if (Y > t) v = X < x - (Y - t) * .12 ? 1 : .8 - (X - x) / w * .3; } return v; },
  comb: (X, Y) => { const s = 7, h = s * .866; let b = 99, c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const J = round(Y / (h * 1.0)) + j, I = round(X / s - (J & 1) / 2) + i, x = (I + (J & 1) / 2) * s, y = J * h, d = hypot(X - x, Y - y); if (d < b) { c = b; b = d; } else if (d < c) c = d; } return c - b < 1.5 ? .98 : .44 + b / 16 - Y / 200; },
  arc: (X, Y, r, a) => { const d = hypot(X + 26, Y - 34), e = hypot(X - 34, Y - 30), k = abs(d - 44), l = abs(e - 50); return k < 2.2 ? 1 : k < 5 && d < 44 ? .8 : l < 1.6 ? .95 : l < 4 && e < 50 ? .74 : .5 - Y / 150 + .07 * sin(X / 3 + Y); },
  sky: (X, Y, r, a) => { let v = .5 + (Y + 24) / 110 + (saw((X + Y * .45) / 21) < .34 ? .15 : 0); for (const [x, y, R] of [[-26, 12, 8], [-17, 15, 7], [-34, 16, 7], [26, 14, 8], [35, 17, 8], [18, 18, 6], [-56, 6, 9], [-66, 10, 8], [-46, 10, 7], [60, 2, 8]]) if (hypot(X - x, (Y - y) * 1.25) < R || Y > y + 3 && abs(X - x) < R) v = max(v, Y - y < -R * .2 ? 1 : .88); return v; },
  suit: (X, Y) => .34 + (saw((X + 60) / 7) < .15 ? .34 : 0) + .12 * tri((X + Y) / 40) + max(0, .3 - hypot(X, Y) / 90),
  zig: (X, Y) => { const s = saw((Y + abs(saw(X / 16) * 16 - 8) * 1.0 + 60) / 14); return (s < .5 ? .8 : .5) - Y / 220 + (s < .08 ? .2 : 0); },
  foam: (X, Y) => { let v = .4 + (Y + 24) / 100; for (let i = 0; i < 22; i++) { const x = (hash(i, 1) - .5) * 130, y = (hash(i, 2) - .5) * 74, R = 2 + hash(i, 3) * 5, d = hypot(X - x, Y - y); if (d < R) v = d > R - 1.2 ? .95 : v + .12 + (X - x < -R * .2 && Y - y < -R * .2 ? .3 : 0); } return v; },
  argyle: (X, Y) => { const u = (X + 88) / 16, w = (Y + 96) / 22, p = abs(saw(u) - .5) + abs(saw(w) - .5), l = saw(u + w) < .06 || saw(u - w) < .06; return (p < .5 ? .72 : .42) + (l ? .3 : 0) - Y / 240; },
  flash: (X, Y) => { let v = .4 + max(0, .4 - hypot(X, Y) / 80); for (let i = 0; i < 16; i++) { const x = (hash(i, 7) - .5) * 124, y = (hash(i, 8) - .5) * 66, R = 3 + hash(i, 9) * 7, d = hypot(X - x, Y - y); if (d < R) v += d > R - 1.2 ? .28 : .14; } return v; },
  drape: (X, Y) => .2 + .5 * tri(X / 12 + .12 * sin(Y / 22)) + max(0, .34 - abs(X + Y * .2) / (24 + Y * .3) * .34),
  spiral: (X, Y, r, a) => .2 + .5 * step(.35, .65, tri(a / TAU * 3 + r / 26)) + max(0, .34 - r / 60),
  love: (X, Y) => { const x = X / 17, y = -(Y - 3) / 17, q = hypot(x, y * 1.12 - .62 * sqrt(abs(x))); return saw(q * 1.75) < .5 ? .84 - q / 9 : .5 - q / 12; },
  arch: (X, Y) => { const p = saw((X + 87) / 29) * 29 - 14.5, y = Y + 6, b = abs(p) / 11, top = -16 + b * b * 14, ins = abs(p) < 11 && y > top; if (!ins) return .5 - Y / 300; const e = abs(p) > 9.4 || y < top + 2; return e ? .98 : abs(p) < .7 || abs(saw((y + 40) / 13) - .5) < .06 ? .58 : .82 - (y + 16) / 160 + (saw((p + y) / 11) < .3 ? .1 : 0); },
  fan: (X, Y) => { const w = 18, h = 7; let v = .5; for (let j = floor(Y / h) + 3; j >= floor(Y / h) - 1; j--) { const x = saw(X / w + (j & 1) / 2) * w - w / 2, d = hypot(x, Y - j * h - 2) ; if (d < 9.4) { v = saw(d / 3.6 + .1) < .3 ? 1 : .42 + d / 30; if (Y - j * h - 2 <= 0) break; } } return v - Y / 280; },
  aurora: (X, Y) => { let v = .2 + (Y + 24) / 200; for (const [y, k, p] of [[-10, .5, 0], [2, .42, 2.2], [14, .3, 4]]) { const t = Y - (y + 5 * sin(X / 13 + p) + 2 * sin(X / 5 + p)); if (t < 1.5 && t > -18) v += k * (1 + t / 18) * (.75 + .25 * tri(X / 3.3)); } return v + (hash(round(X), round(Y)) > .988 ? .6 : 0); },
};
/** 누구: [어두운 색 → 밝은 색, 무늬] */
const T = {
  gobong: ['7a4316 b86a1e e89a34 f8c45a ffe9a4', 'sun'], gekos: ['17492f 25724a 48a35c 8fd27a d8f7ae', 'scale'],
  yeool: ['8a2f56 c2557e e88aa6 f8b9c8 ffe8ec', 'frost'], reuni: ['22582e 3a8238 62ac46 9cd46a dff2f4', 'lawn'],
  haesoo: ['123f63 1d6690 3190b8 74c4d8 e2faf6', 'sea'], temur: ['2c0e44 561c7c 8c3aae cf74b4 ffbea2', 'warp'],
  haetnyang: ['a03e14 d8682a f69646 ffc27a ffeac0', 'dots'], nezumi: ['a86a12 dca024 f8ca3e ffe574 fff8c4', 'holes'],
  hazel: ['330816 74102c b42644 e4647c ffb8c2', 'thorn'], kano: ['1e2740 3a4a6c 6a7ea4 a8b8cc ffc48a', 'slash'],
  tesmer: ['112468 1f43ae 3f6cdc 86a8f4 dce6ff', 'plaid'], myoyeon: ['5a1236 962856 cc4c78 f28e9c ffd8cc', 'aim'],
  heiyo: ['1c1b24 3c3838 a88424 f0bc30 ffe27c', 'tape'], songpan: ['4a1814 84302a b65a44 dc9470 f8d8ac', 'brick'],
  cecilia: ['24509c 3f82cc 6cb4ec aee0fa f0fcff', 'facet'], anna: ['1c5a54 38897e 6cbcac aee6d6 f2fffa', 'clinic'],
  gangja: ['3a4440 6c7a70 a4b0a0 d6d8c4 f8f3e2', 'ink'], pakkang: ['2f6a8c 58a0be 94cfe0 cdeef2 ffffff', 'berg'],
  bia: ['9a5200 d07c06 f4a81c ffce4a fff0a0', 'comb'], gaho: ['54240e 934820 c87236 eca45c ffdca0', 'arc'],
  mikaela: ['4a86cc 78b0ec a8d4fa d8effe fffbe0', 'sky'], bongsik: ['1c2840 34466a 566c98 94a8c4 ffdf94', 'suit'],
  ihyeong: ['5c3690 8a5cc2 b48ae4 dab8f8 f8ecff', 'zig'], haeparin: ['3c4aa0 6474d2 94a4f0 c8d4fe f6f8ff', 'foam'],
  harua: ['6e4214 a8702c d29c50 eccb8a fff3d2', 'argyle'], mikaelin: ['a02a4a dc4a6c f6809a ffbacb fff2f4', 'flash'],
  omae: ['3c0a18 76142c ac2c42 dc6a5c ffd89c', 'drape'], luciel: ['1e0e44 40208c 6c40cc a47cf0 e2d0ff', 'spiral'],
  qupi: ['b83474 e85c98 ff8ebc ffc0da fff0f6', 'love'], shopshop: ['8a6014 c4962e e8c464 f8e6a4 fffdee', 'arch'],
  sora: ['12607c 2494ac 50c2cc 9ce6dc f0fff2', 'fan'], rir: ['22245e 3e4694 6474c4 9cc4ea e6fbff', 'aurora'],
};
const rgb = h => { const v = parseInt(h.replace('#', ''), 16); return (255 << 24 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0; };
const PAL = {}, pal = id => PAL[id] ||= T[id][0].split(' ').map(rgb);
/** 그 캐릭터의 색 다섯 단계: 어두운 색 → 밝은 색 */
export const ramp = id => T[id][0].split(' ').map(c => '#' + c);
/** 카드 테두리에 쓰는 그 캐릭터의 색 */
export const hue = id => '#' + T[id][0].split(' ')[2], deep = id => '#' + T[id][0].split(' ')[1];
/** w×h 도트로 그린다. cx,cy 캐릭터가 서는 자리, k 무늬 크기, fl 바닥이 시작되는 높이 */
export function aura(id, w = 64, h = 72, o = {}) {
  const { cx = 32, cy = 24, k = 1, fl } = o, [, f] = T[id], C = pal(id), n = C.length - 1, P = new Px(w, h), fn = F[f];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = (x + .5 - cx) / k, Y = (y + .5 - cy) / k, r = hypot(X, Y); let v = fn(X, Y, r, atan2(Y, X)); v += .16 * exp(-r * r / 420) - .1 * step(24, 60, r);
    if (fl && y >= fl) { const q = (y - fl) / (h - fl), e = hypot((x - cx) / (w * .24), (y - fl - (h - fl) * .42) / ((h - fl) * .46)); v = y === fl ? .95 : .1 + q * .1 + (e < 1 ? .5 * (1 - e * e * .7) : 0) + v * .16; }
    v = max(0, min(.9999, v)) * n; const i = floor(v); P.c[y * w + x] = C[min(n, i + (v - i > BAY[(y & 7) * 8 + (x & 7)] ? 1 : 0))];
  }
  return P;
}
/** 도감의 큰 그림: 봉멤이 오른쪽 바닥에 선다 */
export const SCENE = { cx: 110, cy: 46, k: 1.7, fl: 74 };
