// 첫 화면을 그리는 도구: 640×360 도트 화판에 쓰는 빛, 그림자, 하늘, 효과 그림. 도트 크기는 어디서나 하나로 같다.
import { FX, SPR } from './art/fxart.js';
import { SFX } from './art/skillfx.js';
import { PALS } from './data.js';
const { sin, cos, PI, hypot, atan2, floor, round, min, max, abs } = Math;
export const W = 640, H = 360, HZ = 214;  // HZ 지도에서 풀밭이 시작되는 줄
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
/** 0~1. 바둑판처럼 엇갈리는 문턱값: 부드러운 빛을 도트로 끊을 때 쓴다 */
export const dith = (x, y) => B4[(y & 3) * 4 + (x & 3)];
export const hx = s => { const n = parseInt(s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const u32 = c => (255 << 24 | min(255, c[2]) << 16 | min(255, c[1]) << 8 | min(255, c[0])) >>> 0, un = v => [v & 255, v >> 8 & 255, v >> 16 & 255];
export const mix = (a, b, k) => [0, 1, 2].map(i => round(a[i] + (b[i] - a[i]) * k));
const mul = (c, m) => [0, 1, 2].map(i => round(c[i] * m[i] / 255));
/** 화소마다 f(x, y) → [r, g, b, a] 또는 0 */
export const paint = (w, h, f) => { const [c, x] = cv(w, h), D = x.createImageData(w, h), O = new Uint32Array(D.data.buffer); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = f(i, j); if (q) O[j * w + i] = ((q[3] ?? 255) << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; } x.putImageData(D, 0, 0); return c; };

// ---------- 사람과 적 ----------
/** 한 동작의 그림들을 띠 한 장으로. (ax, ay) 가 발밑 가운데. flip 이면 반대쪽을 본다.
 *  g 는 장면의 빛: mul 온몸에 스미는 색, rim 빛이 오는 쪽 가장자리에 앉는 색, rx·ry 빛이 오는 쪽, rk 세기 */
export const strip = (L, flip, g) => {
  const P0 = L[0], w = P0.w, h = P0.h; let a = w, b = 0, t = h, d = 0; for (const P of L) for (let q = 0; q < P.c.length; q++) if (P.c[q] >>> 24 > 127) { const x = q % w, y = q / w | 0; a = min(a, x); b = max(b, x); t = min(t, y); d = max(d, y); }
  const cw = b - a + 1, ch = d - t + 1, [c, x] = cv(cw * L.length, ch), D = x.createImageData(c.width, ch), O = new Uint32Array(D.data.buffer), M = new Map(), R = new Map(), R2 = new Map(), F = new Uint32Array(cw * ch), rim = hx(g.rim), mc = hx(g.mul);
  const to = (m, v, f) => { let q = m.get(v); if (q === undefined) m.set(v, q = f(v)); return q; }, base = v => u32(mul(un(v), mc)), on = v => u32(mix(un(to(M, v, base)), rim, g.rk)), edge = v => u32(mix(un(to(M, v, base)), rim, g.rk * .5));
  L.forEach((P, n) => {
    F.fill(0); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const v = P.c[(j + t) * w + i + a]; if (v >>> 24 > 127) F[j * cw + (flip ? cw - 1 - i : i)] = v; }
    const at = (i, j) => i < 0 || j < 0 || i >= cw || j >= ch ? 0 : F[j * cw + i];
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const v = F[j * cw + i]; if (v) O[j * c.width + n * cw + i] = !at(i + g.rx, j + g.ry) ? to(R2, v, edge) : !at(i + g.rx * 2, j + g.ry * 2) ? to(R, v, on) : to(M, v, base); }
  });
  x.putImageData(D, 0, 0); const X = P0.a0?.[0] ?? w >> 1, Y = P0.a0?.[1] ?? h - 1; return { c, w: cw, h: ch, n: L.length, ax: flip ? b - X : X - a, ay: Y - t, s: {} };
};
/** 띠를 한 색으로 채운 그림자 그림 */
export const flat = (K, col) => K.s[col] ||= (() => { const [c, x] = cv(K.c.width, K.c.height); x.drawImage(K.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; })();

// ---------- 효과 ----------
const EC = new Map(); let SRC;
/** 게임에서 쓰는 효과를 그대로 가져와 색을 입힌다. 반환 { f 그림들, w, h, ax, ay } */
export const eff = (n, pal, flip) => {
  const k = n + '|' + pal + (flip ? '|<' : ''); if (EC.has(k)) return EC.get(k); SRC ||= { ...SPR(), ...FX(), ...SFX() }; const L = SRC[n], C = pal && PALS[pal].map(c => u32(hx(c))), w = L[0].w, h = L[0].h;
  const f = L.map(P => { const [c, x] = cv(w, h), D = x.createImageData(w, h), O = new Uint32Array(D.data.buffer); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = P.c[j * w + i]; if (v >>> 24) O[j * w + (flip ? w - 1 - i : i)] = C ? C[max(0, round((v & 255) / 50) - 1)] : v; } x.putImageData(D, 0, 0); return c; });
  const [ax, ay] = L[0].a0, E = { f, w, h, ax: round(flip ? w - 1 - ax : ax), ay: round(ay) }; EC.set(k, E); return E;
};
/** 도트 공: 튀는 빛알과 날아가는 꼬리 */
export const drop = (cols, r) => paint(r * 2 + 1, r * 2 + 1, (x, y) => { const d = hypot(x - r, y - r); return d > r + .3 ? 0 : hx(cols[d > r * .72 ? 1 : d > r * .4 ? 2 : 3]); });

// ---------- 빛 ----------
const GC = new Map();
/** 둥근 빛무리. 네 단계로 끊고 경계만 엇갈려 찍는다. ky 납작한 정도(땅에 깔리는 빛) */
export const glow = (r, col, ky = 1) => {
  r = max(8, round(r / 6) * 6); const k = r + col + ky; if (GC.has(k)) return GC.get(k); const c = hx(col), h = round(r * ky);
  const q = paint(r * 2, h * 2, (x, y) => { const d = 1 - hypot((x - r + .5) / r, (y - h + .5) / h); if (d <= 0) return 0; const l = floor(d * 4.4 + dith(x, y) * .9) / 5; return l > 0 ? [...c, round(255 * min(1, l) ** 1.35)] : 0; }); GC.set(k, q); return q;
};
/** 한 점에서 퍼지는 빛줄기. L [각도, 반폭] 들 */
export const rays = (sx, sy, L, col, far = 520) => { const c = hx(col); return paint(W, H, (x, y) => { const a = atan2(y - sy, x - sx), d = hypot(x - sx, y - sy); let v = 0; for (const [b, w] of L) { const e = 1 - abs(a - b) / w; if (e > 0) v = max(v, min(1, e * 2.2)); } v *= max(0, 1 - d / far) * min(1, d / 40); const l = floor(v * 3 + dith(x, y)) / 3; return l > 0 ? [...c, round(255 * l)] : 0; }); };

// ---------- 지도 ----------
const CL = new Set(['#bcdce2', '#fbf6ec']), SKY = new Set(['#589fd8', '#7ddbe6', '#bcdce2', '#fbf6ec']), PANE = [[76, 218, 4, 4], [83, 218, 4, 4], [76, 224, 4, 4], [83, 224, 4, 4], [546, 211, 3, 5], [552, 211, 3, 5]];
/** 고봉리 풀밭 그림(원본)에서 하늘과 땅을 가르고, 장면마다 다른 시간과 날씨의 빛으로 물들인다.
 *  o: sky 위에서 아래로 하늘색들(없으면 원래 하늘) · cl [구름 밝은 곳, 그늘] · mul 땅에 스미는 색 · fog [먼 산에 끼는 색, 세기] · lit [밝은 땅 x, y, 색, 세기] · dark 가장자리 어둡기 · win 창문 불빛 · dy 지도를 내리는 만큼 · sun(x, y) 해와 달
 *  반환 { bg 다 합친 그림, land 하늘을 뺀 그림 } */
export const land = (img, o) => {
  const [, x] = cv(W, H); x.drawImage(img, 0, 0); const S = new Uint32Array(x.getImageData(0, 0, W, H).data.buffer), top = new Int16Array(W), dy = o.dy || 0, key = v => '#' + un(v).map(q => q.toString(16).padStart(2, '0')).join('');
  // 원본 구름에 박힌 초록 점줄을 지우고, 구름 그늘과 색이 같은 아래쪽 하늘을 줄마다 가려낸다(왼쪽 끝부터 첫 흰 구름까지)
  const px32 = q => (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0, WH = px32(hx('#fbf6ec')); for (let y = 136; y < 143; y++) for (let i = 462; i < 466; i++) S[y * W + i] = WH; const open = new Int16Array(H); for (let y = 141; y < 178; y++) for (open[y] = 200; open[y] < W && S[y * W + open[y]] !== WH;) open[y]++;
  const K = new Map(), hs = v => { let q = K.get(v); if (!q) K.set(v, q = key(v)); return q; };
  for (let i = 0; i < W; i++) { let y = 0, m = 0; for (; y < H && m < 4; y++) m = SKY.has(hs(S[y * W + i])) ? 0 : m + 1; top[i] = y - m; }
  const sky = o.sky?.map(hx), cl = o.cl?.map(hx), M = hx(o.mul || '#ffffff'), fg = o.fog && hx(o.fog[0]), lt = o.lit && hx(o.lit[2]), C = new Map(), n = sky?.length;
  const land_ = (i, y, v) => {
    const h = hs(v); if (o.win && h === '#8e8c96' && PANE.some(p => i >= p[0] && i < p[0] + p[2] && y >= p[1] && y < p[1] + p[3])) return hx(o.win);
    let l = 0; if (lt) { const d = 1 - hypot((i - o.lit[0]) / o.lit[4], (y - o.lit[1]) / (o.lit[4] * .42)); l = d > 0 ? min(3, floor(d * 3 + dith(i, y))) : 0; } let e = 0; if (o.dark) { const d = hypot((i - 320) / 360, (y - 214) / 190) - .62; e = d > 0 ? min(3, floor(d * 5 + dith(i, y))) : 0; }
    const f = fg && y < HZ + 2 && (h === '#64b883' || h === '#4c8f87') ? 2 : fg && y < HZ + 34 ? 1 : 0, k = v + '|' + l + e + f; let q = C.get(k); if (q) return q;
    q = mul(un(v), M); if (f) q = mix(q, fg, o.fog[1] * (f > 1 ? 1 : .42)); if (l) q = mix(q, lt, l * o.lit[3] / 3); if (e) q = q.map(c => round(c * (1 - e * o.dark / 3))); C.set(k, q); return q;
  };
  const skyAt = (i, j, v) => {
    const h = v && hs(v); if (sky && cl && (h === '#fbf6ec' || h === '#bcdce2') && j - dy > 18 && i >= open[j - dy]) return h === '#fbf6ec' ? cl[0] : cl[1]; if (!sky) return v ? un(v) : hx('#589fd8');
    const p = j / (HZ + dy) * (n - 1), a = min(n - 1, floor(p + dith(i, j) * .999)); return o.sun?.(i, j) || sky[a];
  };
  const at = (i, j) => { const y = j - dy; return y >= 0 ? S[y * W + i] : 0; };
  return { land: paint(W, H, (i, j) => { const y = j - dy; return y >= top[i] ? land_(i, y, at(i, j)) : 0; }), bg: paint(W, H, (i, j) => { const y = j - dy; return y < top[i] ? skyAt(i, j, at(i, j)) : o.only ? j < HZ && CL.has(hs(at(i, dy + top[i] - 1))) && i > 300 ? cl[1] : skyAt(i, j, 0) : land_(i, y, at(i, j)); }) };
};
/** 지도에서 한 조각을 오려 낸다. ok(색) 이 참인 점만 남긴다 */
export const clip = (img, X, Y, w, h, ok, to) => { const [, x] = cv(W, H); x.drawImage(img, 0, 0); const D = x.getImageData(X, Y, w, h).data; return paint(w, h, (i, j) => { const q = (j * w + i) * 4, c = [D[q], D[q + 1], D[q + 2]]; return ok(c, i, j) ? to ? to(c, i, j) : c : 0; }); };
/** 좌우로 이어 붙여도 이음매가 없는 띠: 그림 뒤에 거울 그림을 붙인다 */
export const loop = c => { const [o, x] = cv(c.width * 2, c.height); x.drawImage(c, 0, 0); x.scale(-1, 1); x.drawImage(c, -c.width * 2, 0); return o; };
