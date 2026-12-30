// 성장 화면의 그림: 별이 쏟아지는 산꼭대기 제단. 고봉밥을 올리면 덩어리가 받아먹고, 그 힘이 별길을 달려가 메달을 때린다.
// 480×270 도트 화판 하나를 두 배로 키워 쓴다. 배경은 assets/bg/altar.png 한 장이고, 색은 도감의 밤 숲(night.png)과 덩어리 그림에서 가져왔다. 글과 단추는 screens.js 의 grow 가 맡는다.
import { Px, C, rng } from './px.js';
import { orb, moons, halo } from './orb.js';
import { icon } from './art/ui.js';
import { riceBig } from './art/rice.js';
import { ART, BG, shrink } from './art/pack.js';
import { heroSet } from './art/heroes.js';
import { GROW } from './save.js';
const { sin, cos, PI, hypot, floor, round, min, max, abs, sqrt, atan2 } = Math, W = 480, H = 270, K = '#1d1022', O = [240, 82], BOWL = [240, 183];
/** 메달 여섯의 자리. 왼쪽은 싸우는 힘, 오른쪽은 코인과 덩어리 */
export const SPOTS = { atk: [88, 56], hp: [42, 121], hero: [94, 188], coin: [392, 56], wal: [438, 121], orb: [386, 188] };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, el = P => P.canvas ? P.canvas() : P, pix = c => c.getContext('2d').getImageData(0, 0, c.width, c.height);
/** 한 가지 색으로 채운 그림자 그림(번쩍일 때, 둘레 빛) */
const tint = (c, h) => { const o = cv(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = h; x.fillRect(0, 0, c.width, c.height); return o; };
const C1 = {}, once = (k, f) => C1[k] ||= f();
// ---------- 메달 ----------
/** 테의 색: 0 돌, 1 구리, 2 은, 3 금, 4 다 키움. [어둠, 바탕, 밝음, 반짝] */
const RIM = [['#2b2a4e', '#454a78', '#66709c', '#8b98c0'], ['#6b3014', '#b5662c', '#e8a058', '#ffdca0'], ['#4d5a86', '#94a4cc', '#d2dcf4', '#ffffff'], ['#a4560e', '#f2a51e', '#ffd44a', '#fff8cc'], ['#a4560e', '#ffb92c', '#ffe46a', '#ffffff']];
export const tier = lv => lv >= 10 ? 4 : lv >= 7 ? 3 : lv >= 4 ? 2 : lv ? 1 : 0;
const MR = 18;
/** 메달에 새기는 그림. 고봉은 얼굴, 시작 코인은 염소 코인 */
const face = k => k === 'coin' ? el(shrink(ART.coin, 20)) : k === 'hero' ? (() => { const P = heroSet('gobong').idle[0], o = cv(24, 24); o.getContext('2d').drawImage(P.canvas(), -21, -13); return o; })() : icon(GROW[k][1]).canvas();
const medal = (k, q) => once(`m${k}${q}`, () => {
  const S = 48, P = new Px(S, S), R = RIM[q].map(C), c = S / 2, put = (x, y, v) => { P.c[y * S + x] = typeof v === 'string' ? C(v) : v; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = x + .5 - c, Y = y + .5 - c, d = hypot(X, Y); if (d > MR) continue; if (d > MR - 1.05) { put(x, y, K); continue; }
    if (d > 13.2) { const u = (d - 15.1) / 1.9, n = (X * -.6 + Y * -.8) / d * u, top = -(X * .6 + Y * .8) / d; put(x, y, R[n > .55 || abs(u) < .45 && top > .86 ? 3 : n > .02 ? 2 : n > -.62 ? 1 : 0]); continue; }
    if (d > 12.2) { put(x, y, q > 3 ? '#8a3f10' : K); continue; }
    const s = (X * .6 + Y * .8) / 12.2; put(x, y, q > 3 ? s < -.62 ? '#ffd98a' : s > .5 ? '#fffbe4' : '#fff0c0' : q ? s < -.55 ? '#1a1740' : s > .55 ? '#3a3a7c' : '#2a2a60' : s < -.55 ? '#151634' : s > .55 ? '#262a52' : '#1d2044');
  }
  // 테에 박은 못: 단계가 오를수록 는다
  const n = [4, 4, 8, 8, 8][q]; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + (n === 4 ? PI / 4 : 0), x = floor(c + cos(a) * 15.1 - .5), y = floor(c + sin(a) * 15.1 - .5); put(x, y, R[3]); put(x + 1, y, R[2]); put(x, y + 1, R[2]); put(x + 1, y + 1, R[0]); }
  const I = pix(face(k)), D = new Uint32Array(I.data.buffer), w = I.width, h = I.height, x0 = c - (w >> 1), y0 = c - (h >> 1), dim = ['#0f1230', '#343a66', '#4a5282', '#6a749e'].map(C);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = D[y * w + x]; if (v >>> 24 < 128 || hypot(x0 + x + .5 - c, y0 + y + .5 - c) > 12.2) continue; const l = ((v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11); put(x0 + x, y0 + y, q ? v : dim[l < 44 ? 0 : l < 120 ? 1 : l < 190 ? 2 : 3]); }
  return P.canvas();
});
/** 금메달부터 둘레에 두르는 월계수 */
const LEAF = () => once('leaf', () => { const P = new Px(60, 52, 30, 26); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = PI / 2 - s * (.32 + i * .36), x = cos(a) * 21.5, y = sin(a) * 21.5; P.at(x, y, a - s * 1.05, p => p.poly([[-3.4, 0], [0, -1.9], [3.6, 0], [0, 1.9]], i % 2 ? '#ffcf4a' : '#f2a51e', { s: 0, ln: 0, sh: [0, 1], hi: [0, 0] })); } return P.finish(K).canvas(); });
// ---------- 별길: 덩어리에서 메달까지 별 열 개. 한 단계에 하나씩 켜진다 ----------
const PATH = Object.fromEntries(Object.entries(SPOTS).map(([k, [mx, my]], n) => {
  const R = rng(n * 31 + 5), a = atan2(my - O[1], mx - O[0]), p0 = [O[0] + cos(a) * 44, O[1] + sin(a) * 42], p3 = [mx - cos(a) * 23, my - sin(a) * 23], L = hypot(p3[0] - p0[0], p3[1] - p0[1]), nx = -sin(a), ny = cos(a), bend = (mx < 240 ? 1 : -1) * [9, -7, -13, 9, -7, -13][n];
  const at = t => { const b = 4 * t * (1 - t) * bend; return [p0[0] + (p3[0] - p0[0]) * t + nx * b, p0[1] + (p3[1] - p0[1]) * t + ny * b]; }, side = mx < 240 ? 1 : -1, J = [0, 2.6, -1.8, 1.4, -2.8, 2, -1, 2.8, -2.2, .6];
  const S = J.map((j, i) => { const [x, y] = at((i + .35) / 9.7), q = j * side * min(1.25, L / 90); return [round(x + nx * q), round(y + ny * q)]; }), P = [p0, ...S, p3], D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return [k, { S, P, D, L: D.at(-1), a }];
}));
const along = (T, s) => { let i = 1; while (i < T.D.length - 1 && T.D[i] < s) i++; const f = max(0, min(1, (s - T.D[i - 1]) / (T.D[i] - T.D[i - 1] || 1))), a = T.P[i - 1], b = T.P[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
const SP = { on: ['..o..', '..y..', 'oywyo', '..y..', '..o..'], big: ['...o...', '...y...', '..ywy..', 'oywwwyo', '..ywy..', '...y...', '...o...'], off: ['.a.', 'aba', '.a.'], up: ['....k....', '...kgk...', '..kgGgk..', '.kgGGGgk.', 'kgGGGGGgk', 'kkkgGgkkk', '..kgGgk..', '..kgggk..', '..kkkkk..'] }, SC = { o: '#c8862a', y: '#ffd75a', w: '#fffbe4', a: '#3f4d80', b: '#8b9ac4', k: K, g: '#4fae4a', G: '#c6f5a4' };
const spr = k => once('s' + k, () => { const L = SP[k], P = new Px(L[0].length, L.length); L.forEach((r, y) => [...r].forEach((c, x) => { if (SC[c]) P.c[y * P.w + x] = C(SC[c]); })); return P.canvas(); });
/** 빈 그릇: 밥을 걷어 낸 고봉밥 그림 */
const empty = () => once('bowl0', () => { const P = riceBig(), rice = new Set(['#ffffff', '#faf5e6', '#e4dcc8', '#c9bda8', '#a08f80'].map(C)); for (let y = 0; y < 13; y++) for (let x = 0; x < 26; x++) { const q = y * 26 + x, d = ((x - 12.5) / 11.6) ** 2 + ((y - 11.4) / 2.2) ** 2; if (y < 9) P.c[q] = 0; if (d <= 1.24 && d > 1 && y < 13) P.c[q] = C(y < 11 ? K : '#f7c23c'); if (d <= 1) P.c[q] = C(y < 11 ? '#4e2814' : '#8f5424'); else if (rice.has(P.c[q]) || y < 9) P.c[q] = d <= 1.24 ? P.c[q] : 0; } return P.canvas(); });
// ---------- 움직이는 그림 ----------
const E = { out: t => 1 - (1 - t) ** 3, in: t => t * t, io: t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2 };
export class Altar {
  /** o: lv(k) 단계, can(k) 지금 키울 수 있는가, set 설정(shake 흔들림, flash 번쩍임), hit(k, lv) 힘이 메달에 닿았을 때 */
  constructor(c, o) {
    this.o = o; c.width = W; c.height = H; this.x = c.getContext('2d'); this.x.imageSmoothingEnabled = false; this.fx = []; this.job = []; this.t = 0; this.shown = Object.fromEntries(Object.keys(SPOTS).map(k => [k, o.lv(k)])); this.met = { ...this.shown }; this.hurt = {}; this.jolt = 0; this.gulp = 9; this.bowl = 9; this.sel = 'atk'; this.hot = 0;
    const R = rng(9); this.tw = Array.from({ length: 34 }, () => { let x, y; do { x = R() * W | 0; y = 24 + R() * 128 | 0; } while (hypot(x - O[0], y - O[1]) < 52 || Object.values(SPOTS).some(s => hypot(x - s[0], y - s[1]) < 24)); return [x, y, R() * 7, .5 + R() * .9, R() < .3]; }); this.fly = Array.from({ length: 9 }, (_, i) => [30 + R() * 420, 196 + R() * 50, R() * 7, .3 + R() * .5]);
    const O1 = orb().map(p => p.canvas()); this.im = { bg: BG.altar, orb: O1, flash: tint(O1[0], '#fffbe4'), moon: moons().map(p => p.canvas()), halo: once('halo', () => [46, 58, 72].map((r, i) => [0, 1, 2, 3, 4, 5].map(k => tint(halo(r, k * PI / 3).canvas(), ['#b8a8ff', '#7f8af0', '#6a78dc'][i])))), rice: once('bowl1', () => riceBig().canvas()), empty: empty(), crown: once('crown', () => icon('crown').canvas()) };
    let last = 0; const loop = n => { if (!c.isConnected && this.t) return; requestAnimationFrame(loop); const d = min(.05, (n - last) / 1000 || .016); last = n; if (!globalThis.G?.stop) this.frame(d); }; requestAnimationFrame(loop);
  }
  later(s, f) { this.job.push([this.t + s, f]); }
  add(life, f, top = 1) { this.fx.push({ t: 0, life, f, top }); }
  /** 고봉밥 한 그릇을 바친다: 밥알이 날아올라 먹히고, 힘이 별길을 달려 메달을 때린다 */
  feed(k, lv) {
    const T = PATH[k], [mx, my] = SPOTS[k], R = Math.random, x = this.x; this.bowl = 0;
    for (let i = 0; i < 24; i++) { const a = R() * 2 * PI, x0 = BOWL[0] + (R() - .5) * 16, y0 = BOWL[1] - 13 - R() * 8, r = 10 + R() * 16, w = R() < .5; this.add(.17 + R() * .13, p => { const q = E.in(p), s = sin(p * PI) * r, X = x0 + (O[0] - x0) * q + cos(a + p * 5) * s, Y = y0 + (O[1] + 12 - y0) * q; x.fillStyle = w ? '#ffffff' : '#e4dcc8'; x.fillRect(round(X), round(Y), 2, p > .6 ? 1 : 2); }); }
    this.later(.2, () => { this.gulp = 0; });
    this.later(.25, () => {
      let lit = 0; const old = []; this.add(.24, (p, d) => {
        const s = T.L * E.io(p); if (!lit && s >= T.D[lv] - 2) { lit = 1; this.shown[k] = max(this.shown[k], lv); const [sx, sy] = T.S[lv - 1]; this.ring(sx, sy, 3, 12, .3, '#fff2a8'); this.burst(sx, sy, 6, 34, 0); }
        old.push(along(T, s)); if (old.length > 9) old.shift(); old.forEach(([X, Y], i) => { const n = i / old.length; x.fillStyle = n > .8 ? '#ffffff' : n > .5 ? '#ffec9c' : n > .25 ? '#ffc52e' : '#c8862a'; const z = n > .7 ? 4 : n > .35 ? 3 : 2; x.fillRect(round(X - z / 2), round(Y - z / 2), z, z); }); const [X, Y] = old.at(-1); x.drawImage(spr('big'), round(X) - 3, round(Y) - 3);
      });
    });
    this.later(.49, () => {
      const q = tier(lv), up = q !== tier(lv - 1), end = lv >= 10; this.shown[k] = max(this.shown[k], lv); this.met[k] = max(this.met[k], lv); this.hurt[k] = { t: 0, a: T.a, k: up ? 1.5 : 1 }; this.jolt = this.o.set.shake * (end ? 3 : up ? 2.2 : 1.4); this.ring(mx, my, 17, up ? 44 : 32, up ? .42 : .3, '#fff2a8'); if (up) this.ring(mx, my, 14, 60, .55, '#ffc52e'); this.burst(mx, my, end ? 46 : up ? 30 : 16, end ? 130 : 105, 1); if (end) { this.hurt[k].drop = 0; for (let i = 0; i < 26; i++) this.later(i * .03, () => this.rain(mx, my)); } this.o.hit(k, lv, up, end);
    });
  }
  /** 도트로 그린 동그란 물결 */
  ring(cx, cy, r0, r1, s, c) { const x = this.x; this.add(s, p => { const r = r0 + (r1 - r0) * E.out(p), n = round(r * 5), z = p < .35 ? 2 : 1; x.fillStyle = c; if (p > .5) x.globalAlpha = p > .75 ? .35 : .65; for (let i = 0; i < n; i++) { if (p > .6 && i % 3 === 0) continue; const a = i / n * 2 * PI; x.fillRect(round(cx + cos(a) * r), round(cy + sin(a) * r), z, z); } x.globalAlpha = 1; }); }
  /** 불꽃: 사방으로 튀었다가 떨어진다 */
  burst(cx, cy, n, v, big) { const x = this.x; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + Math.random() * .7, s = v * (.45 + Math.random() * .75), vx = cos(a) * s, vy = sin(a) * s - v * .25, r = big ? MR - 2 : 0, z = big && i % 3 === 0 ? 3 : 2, C = ['#ffffff', '#fff2a8', '#ffc52e', '#f08a2a']; this.add(.3 + Math.random() * .28, (p, e) => { const t = e.t, X = cx + cos(a) * r + vx * t * (1 - p * .3), Y = cy + sin(a) * r + vy * t + 150 * t * t, w = p < .5 ? z : p < .8 ? 2 : 1; x.fillStyle = C[min(3, floor(p * 4.2))]; x.fillRect(round(X), round(Y), w, w); }); } }
  /** 다 키웠을 때 쏟아지는 밥알과 금 조각 */
  rain(cx, cy) { const x = this.x, X0 = cx + (Math.random() - .5) * 62, w = Math.random() * 7, c = ['#ffffff', '#ffe27a', '#ffc52e', '#ff9cc4'][Math.random() * 4 | 0]; this.add(1.1, (p, e) => { x.fillStyle = c; const f = sin(e.t * 9 + w) > 0; x.fillRect(round(X0 + sin(e.t * 5 + w) * 4), round(cy - 44 + e.t * 74), f ? 2 : 3, f ? 3 : 2); }); }
  star(X, Y, k) { const s = spr(k); this.x.drawImage(s, X - (s.width >> 1), Y - (s.height >> 1)); }
  path(k, i0) {
    const T = PATH[k], n = this.shown[k], far = (this.t - .08 - i0 * .04) * 34, x = this.x, t = this.t, me = k === this.sel, seg = (a, b, c) => { const L = hypot(b[0] - a[0], b[1] - a[1]); x.fillStyle = c; for (let s = 3; s < L - 2; s++) x.fillRect(round(a[0] + (b[0] - a[0]) * s / L), round(a[1] + (b[1] - a[1]) * s / L), 1, 1); };
    for (let i = 1; i < min(11, far); i++) seg(T.P[i - 1], T.P[i], i <= n ? me ? '#ffd75a' : '#b98a4a' : me ? '#5a6aa0' : '#35427a'); if (far > 11) seg(T.P[10], T.P[11], n >= 10 ? '#ffd75a' : me ? '#5a6aa0' : '#35427a');
    if (n && me) for (let j = 0; j < 3; j++) { const s = (t * .55 + j / 3) % 1 * T.D[n], [X, Y] = along(T, s); x.fillStyle = '#ffffff'; x.fillRect(round(X), round(Y), 2, 2); }
    T.S.forEach(([X, Y], i) => { if (i + 1 > far) return; if (i < n) this.star(X, Y, sin(t * 2.6 + i * 1.9 + X) > .82 ? 'big' : 'on'); else { this.star(X, Y, 'off'); if (me && i === n && this.o.can(k)) { const r = 3 + (t * 1.6 % 1 < .5 ? 1 : 0); x.fillStyle = '#fff2a8'; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) x.fillRect(X + a, Y + b, 1, 1); } } });
  }
  node(k, i0, dt) {
    const x = this.x, t = this.t, n = this.met[k], q = tier(n), age = t - .34 - i0 * .05; if (age < 0) return; let z = age < .24 ? 1 + 2.2 * (age / .24 - 1) ** 3 + 1.2 * (age / .24 - 1) ** 2 : 1; const me = k === this.sel, h = this.hurt[k]; let [X, Y] = SPOTS[k], w = 0; if (h) { h.t += dt; const e = h.t / .26; if (e < 1) { const p = sin(e * PI) * (1 - e) * 7 * h.k; X += round(cos(h.a) * p); Y += round(sin(h.a) * p); } w = h.t < .09 ? 1 : 0; z = 1 + .24 * h.k * Math.exp(-h.t * 11) * cos(h.t * 30); if (h.t > 1.2) delete this.hurt[k]; }
    // 고른 메달: 뒤가 밝아지고 둘레에 끊긴 고리가 돈다
    if (me) { const g = sin(t * 3) * 1.4; x.fillStyle = q ? '#ffc52e' : '#8b9ac4'; for (const [r, a] of [[27, .2], [33, .13], [40, .07]]) { x.globalAlpha = a; for (let y = -round(r + g); y <= r + g; y++) { const w = round(sqrt(max(0, (r + g) ** 2 - y * y))); x.fillRect(X - w, Y + y, w * 2, 1); } } x.globalAlpha = 1; }
    const in_ = age > .2; if (q > 2 && in_) x.drawImage(LEAF(), X - 30, Y - 26); if (me && in_) { x.fillStyle = '#fff5de'; const R = q > 2 ? 27 : 22.5, m = round(R * 6.3); for (let i = 0; i < m; i++) { const a = i / m * 2 * PI; if ((a + t * .7) % (PI / 4) > PI / 7) continue; x.fillRect(floor(X + cos(a) * R), floor(Y + sin(a) * R), 2, 2); } }
    const M = medal(k, q), s = round(48 * z), s0 = s >> 1; x.drawImage(M, X - s0, Y - s0, s, s); if (z !== 1 && !h) return; if (w && this.o.set.flash) x.drawImage(once(`w${k}${q}`, () => tint(M, '#ffffff')), X - s0, Y - s0, s, s); else if (this.hot === k && !me) { x.globalAlpha = .16; x.drawImage(once(`w${k}${q}`, () => tint(M, '#ffffff')), X - 24, Y - 24); x.globalAlpha = 1; }
    // 은메달부터 가끔 빛이 훑고 지나간다
    const g = (t * .5 + X * .013) % 3.4; if (q > 1 && g < .5) { x.save(); x.beginPath(); x.arc(X, Y, 17, 0, 2 * PI); x.clip(); x.globalAlpha = .5; x.fillStyle = '#ffffff'; for (let j = -18; j < 18; j++) x.fillRect(round(X - 34 + g * 136 - j * .6), Y + j, 4, 1); x.restore(); }
    if (q > 3) { const d = h?.drop !== undefined && h.t < .55 ? h.t / .55 : 1, b = d < .6 ? -(1 - d / .6) * 26 : -abs(sin((d - .6) / .4 * PI)) * 4; x.drawImage(this.im.crown, X - 10, round(Y - 33 + b)); }
    if (n < 10 && this.o.can(k)) x.drawImage(spr('up'), X + 11, Y - 21 - (t * 2.2 % 1 < .5 ? 1 : 0));
  }
  frame(dt) {
    const x = this.x, t = this.t += dt, I = this.im; this.job = this.job.filter(j => j[0] > t || void j[1]()); this.jolt = max(0, this.jolt - dt * 9); const sx = round((Math.random() - .5) * 2 * this.jolt), sy = round((Math.random() - .5) * 2 * this.jolt); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(I.bg, 0, 0); x.setTransform(1, 0, 0, 1, sx, sy); if (sx || sy) x.drawImage(I.bg, 0, 0);
    // 하늘: 별이 깜빡이고 가끔 별똥별이 떨어진다
    for (const [X, Y, p, v, b] of this.tw) { const s = sin(t * v * 2 + p); if (s < -.2) continue; x.fillStyle = s > .7 ? '#fffbe4' : '#a9b8d8'; x.fillRect(X, Y, 1, 1); if (s > .7 && b) { x.fillStyle = '#7b8db2'; x.fillRect(X - 1, Y, 1, 1); x.fillRect(X + 1, Y, 1, 1); x.fillRect(X, Y - 1, 1, 1); x.fillRect(X, Y + 1, 1, 1); } }
    const m = t % 9; if (m > 3 && m < 3.7) { const i = floor(t / 9), p = (m - 3) / .7, X0 = 130 + i * 97 % 240, Y0 = 18 + i * 13 % 22; for (let j = 0; j < 16; j++) { const q = p * 74 - j; if (q < 0) continue; x.fillStyle = j < 2 ? '#ffffff' : j < 6 ? '#b8c5eb' : '#53668b'; x.fillRect(round(X0 + q), round(Y0 + q * .45), 1, 1); } }
    // 돌등의 불빛과 반딧불이
    for (const s of [-1, 1]) { const X = 240 + s * 74, f = sin(t * 7 + s) + sin(t * 11.3 + s * 2) > .4; x.fillStyle = f ? '#ffe27a' : '#ffc52e'; x.fillRect(X - 2, 182, 4, 4); x.fillStyle = '#fffbe4'; x.fillRect(X - 1, 184, 2, 2); x.globalAlpha = f ? .16 : .11; x.fillStyle = '#ffb04a'; for (const r of [9, 15, 22]) for (let y = -r; y <= r; y++) { const w = round(sqrt(r * r - y * y)); x.fillRect(X - w, 184 + y, w * 2, 1); } x.globalAlpha = 1; }
    for (const [X, Y, p, v] of this.fly) { if (sin(t * 1.7 * v * 3 + p) < 0) continue; x.fillStyle = '#c6f58a'; x.fillRect(round(X + sin(t * v + p) * 14), round(Y + cos(t * v * 1.4 + p) * 7), 1, 1); }
    // 덩어리 뒤의 빛: 모두 키운 만큼 커진다
    const all = Object.values(this.shown).reduce((a, b) => a + b, 0) / 60, bob = round(sin(t * 1.5) * 2), oy = O[1] + bob, gu = this.gulp += dt, g1 = gu < .5 ? 1 - gu / .5 : 0; x.globalCompositeOperation = 'lighter'; I.halo.forEach((L, i) => { const h = L[floor(t * 6 + i * 2) % 6], k = .86 + all * .3 + g1 * .22, w = round(h.width * k); x.globalAlpha = [.13, .09, .06][i] * (1 + all * .8 + g1 * 2); x.drawImage(h, round(O[0] - w / 2), round(oy - w / 2), w, w); }); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    Object.keys(SPOTS).forEach((k, i) => this.path(k, i)); const F = this.fx; this.fx = []; const run = top => { for (const e of F) if (e.top === top) { e.t += dt; if (e.t < e.life) { e.f(e.t / e.life, e); this.fx.push(e); } } };
    // 제단에서 덩어리로 오르는 빛과 고봉밥
    for (let i = 0; i < 7; i++) { const p = (t * .32 + i / 7) % 1, X = O[0] + sin(i * 2.4 + t * .8) * (15 - p * 7), Y = 166 - p * 44; x.fillStyle = p < .5 ? '#ffe27a' : '#b8a8ff'; x.fillRect(round(X), round(Y), 1, p < .3 ? 2 : 1); }
    const ok = this.o.can(this.sel), b = this.bowl += dt, B = b < .3 || !ok && this.o.lv(this.sel) < 10 ? I.empty : I.rice, sq = b < .12 ? 2 : b > .3 && b < .42 ? -2 : 0; x.fillStyle = '#6c7da2'; x.fillRect(BOWL[0] - 11, BOWL[1] + 2, 22, 2); x.drawImage(B, BOWL[0] - 13 - (sq > 0 ? 1 : 0), BOWL[1] - 20 + sq, 26 + (sq > 0 ? 2 : 0), 23 - sq); if (B === I.rice) for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; x.fillStyle = p < .5 ? '#d8ecea' : '#7b8db2'; x.fillRect(round(BOWL[0] - 6 + i * 6 + sin(t * 2 + i * 2) * 1.6), round(BOWL[1] - 22 - p * 11), 1, 2); }
    const moon = back => { for (let i = 0; i < 3; i++) for (let j = 7; j >= 0; j--) { const a = t * .55 + i * 2.094 - j * .085, s = sin(a); if (s < 0 !== back) continue; const X = O[0] + cos(a) * (46 + i * 3), Y = oy + 6 + s * (15 + i * 1.5); if (j) { x.fillStyle = ['#7ab8e8', '#a894e8', '#d8b878'][i]; x.globalAlpha = .8 * (1 - j / 8); x.fillRect(round(X), round(Y), 1, 1); x.globalAlpha = 1; } else x.drawImage(I.moon[i], round(X - 3), round(Y - 3)); } };
    moon(true); const z = gu < .32 ? sin(gu / .32 * PI * 2) * .1 * (1 - gu / .32) : 0, ow = round(96 * (1 + z)), oh = round(96 * (1 - z)); x.drawImage(I.orb[floor(t * 4.5) % I.orb.length], round(O[0] - 47 * (1 + z)), round(oy - 48 * (1 - z)), ow, oh); if (gu < .1 && this.o.set.flash) { x.globalAlpha = .55; x.drawImage(I.flash, round(O[0] - 47 * (1 + z)), round(oy - 48 * (1 - z)), ow, oh); x.globalAlpha = 1; } moon(false);
    Object.keys(SPOTS).forEach((k, i) => this.node(k, i, dt)); run(1);
  }
}
