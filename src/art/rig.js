// 64×64 도트 인형의 뼈대. 비율·선·명암은 사용자가 준 고봉·세실리아·헤이요 도트를 따른다.
// 좌표: 두 발 사이 바닥이 (0,0), 위가 음수. 턱은 -28, 허리는 -18, 정수리는 -56 언저리. 머리 그림은 목(0,-28) 기준.
import { Px, flatRamp, mix } from '../px.js';
const { sin, cos, PI, abs, max, min, round } = Math;
export const LINE = '#1d1618', W = '#f4f0ec', G = '#dcae4e';
export const FRAME = { w: 64, h: 64, ax: 32, ay: 63 };
export const ANIM = { idle: 8, walk: 8, atk: 8, hurt: 1, joy: 8 };
export const HOP = u => 7 * Math.max(0, Math.sin(Math.PI * (u - .12) / .7)); // 기뻐할 때 뛰는 높이(0~1 한 바퀴). 화면에서 더해 프레임 밖으로 잘리지 않게

export const REST = { by: 0, bx: 0, lean: 0, tilt: 0, f: [[-3.6, 0], [3.6, 0]], a: [-.16, .16], e: [.06, -.06], sw: 0, wv: 0, eye: 'o', mouth: 'n' };
const P0 = o => ({ ...REST, ...o }), DOWN = [0, 0, 1, 2, 2, 1];
export const POSE = {
  idle: k => P0({ by: DOWN[k], sw: [0, .25, .5, .3, 0, -.2][k], wv: k / 6 * PI * 2, a: [-.16 - DOWN[k] * .03, .16 + DOWN[k] * .03] }),
  walk: k => { const t = k / 8 * PI * 2, F = u => [cos(u) * 4.4, max(0, -sin(u)) * 4.2], A = F(t), B = F(t + PI); return P0({ by: [1, 0, -1, 0, 1, 0, -1, 0][k], lean: .05, f: [[A[0] - 2.4, A[1]], [B[0] + 2.4, B[1]]], a: [-cos(t) * .6 - .1, cos(t) * .6 + .1], e: [.25, .25], sw: -.7 + sin(t * 2 - .7) * .6, wv: t }); },
  atk: k => [P0({ act: 1, by: 1, bx: -1.4, lean: -.09, a: [.4, -.75], e: [-.3, -.6], sw: .7, mouth: 's', f: [[-4.6, 0], [4, 0]] }), P0({ act: 1, by: 0, bx: 2.4, lean: .13, a: [-.8, 1.72], e: [-.2, 0], sw: -1.5, mouth: 'O', eye: 'a', f: [[-6, 0], [5.6, 0]] }), P0({ act: 1, by: 1, bx: 2.2, lean: .11, a: [-.7, 1.6], e: [-.2, 0], sw: -.7, mouth: 'O', eye: 'a', f: [[-6, 0], [5.6, 0]] }), P0({ act: 1, by: 1, bx: 2, lean: .1, a: [-.6, 1.52], e: [-.2, 0], sw: 0, mouth: 'O', eye: 'a', f: [[-5.6, 0], [5.4, 0]] }), P0({ act: 1, by: 1, bx: 1.2, lean: .05, a: [-.35, 1], e: [-.1, .1], sw: .6, f: [[-4.6, 0], [4.6, 0]] }), P0({ by: 1, bx: .4, a: [-.2, .5], sw: .4 })][k],
  hurt: () => P0({ by: 1, bx: -2, lean: -.15, tilt: -.08, f: [[-5, 0], [3, 2]], a: [-1.1, 1], sw: 1.4, eye: 'x', mouth: 'O' }),
  joy: k => P0({ by: [2, 0, 0, 0, 0, 2][k], f: [[-3.6, [0, 1, 2, 3, 1, 0][k]], [3.6, [0, 2, 3, 2, 1, 0][k]]], a: [[-1.2, -2.1, -2.4, -2.4, -2.2, -1.5][k], [1.2, 2.1, 2.4, 2.4, 2.2, 1.5][k]], e: [-.2, .2], sw: [.4, -.8, -.4, .3, .9, .6][k], wv: k, eye: '^', mouth: 'D' }),
};

// ---------- 얼굴 ----------
const EYE = {
  cute: [['.KKKK', 'KDWDW', '.DDDW', '.IIIW'], ['KKKK.', 'WDWDK', 'WDDD.', 'WIII.']],
  soft: [['KKKKK', '.WDDW', '..II.'], ['KKKKK', 'WDDW.', '.II..']],
  man: [['KKKK', 'WDDW', '.DD.'], ['KKKK', 'WDDW', '.DD.']],
};
export function face(P, s, o) {
  const K = LINE, pal = { K, W: '#f4f0ec', D: o.eye, I: mix(o.eye, '#ffffff', .4), B: o.brow || K }, T = EYE[o.type || 'cute'], y = -10 + (o.ey || 0), e = s.eye, sd = flatRamp(o.skin, K)[1], nx = o.type === 'man' ? -4 : -5, fx = 4;
  if (o.blush !== 0) { P.stamp(-6, y + 5, ['SS'], { S: o.blush || sd }); P.stamp(6, y + 5, ['SS'], { S: o.blush || sd }); }
  const one = (x, k) => { if (o.patch === k) return; if (e === 'x') P.stamp(x, y, ['K..K', '.KK.', 'K..K'], pal); else if (e === '^' || o.shut === 2) P.stamp(x, y + 1, ['.KK.', 'K..K'], pal); else if (e === '-' || o.shut) P.stamp(x, y + 2, ['K..K', '.KK.'], pal); else P.stamp(x, y, T[k], pal); };
  one(nx, 0); one(fx, 1);
  if (o.brow) { const a = e === 'a' || o.stern; P.stamp(nx, y - 3, a ? ['BB...', '.BBBB'] : ['.BBB.', 'B....'], pal); P.stamp(fx - 1, y - 3, a ? ['...BB', 'BBBB.'] : ['.BBB.', '....B'], pal); }
  if (o.nose) P.stamp(2, y + 4, ['S', 'S'], { S: sd });
  const m = s.mouth, mx = o.mx ?? 0, my = -3; if (o.mask) return;
  if (m === 'O') P.stamp(mx, my - 1, ['KKK', 'KRK', 'KKK'], { K, R: '#c4605a' }); else if (m === 'D') P.stamp(mx - 1, my - 1, ['KKKKK', 'KRRRK', '.KKK.'], { K, R: '#c4605a' }); else if (o.smile) P.stamp(mx - 1, my - 1, ['K...K', '.KKK.'], { K }); else P.stamp(mx, my, ['KKK'], { K });
}
const HEAD = [[-7.8, -14], [-7.8, -6.4], [-5.4, -2], [-1.6, .5], [3, .5], [6.8, -2], [9.2, -6.4], [9.2, -14], [5, -19], [-3.6, -19]];
export const head = (P, skin) => P.poly(HEAD, skin, { sh: [1, 0] });
export const ear = (P, skin, pt) => { if (pt) { P.poly([[-6.6, -11], [-13, -12.4, 1], [-7, -6]], skin, { sh: [0, 1] }); P.poly([[8, -11], [14.4, -12.4, 1], [8.4, -6]], skin, { sh: [0, 1] }); } else { P.ell(-8.4, -8.4, 1.9, 2.6, skin, { sh: [0, 0] }); P.ell(9.8, -8.4, 1.7, 2.6, skin, { sh: [0, 0] }); } };
/** 머리 덮개. 위는 둥글고 아래(jag)는 뾰족한 앞머리 가닥. 가닥은 왼쪽부터 */
export function bangs(P, R, jag, o = {}) { const t = o.t || 0, w = o.w || 0, id = P.poly([[12.6 + w, -9 + (o.r || 0)], [12.8 + w, -16], [9.6 + w * .6, -23.4 - t * .6], [3, -27.4 - t], [-3.4, -27.4 - t], [-9.4 - w * .6, -23 - t * .6], [-12 - w, -15.6], [-11.6 - w, -8.6 + (o.l || 0)], ...jag.map(p => [p[0], p[1], 1])], R, { sh: [1, 2] }); const d = flatRamp(R, LINE)[1]; for (const l of o.str || []) P.line(l, d, { in: id }); return id; }
/** 흔들리는 머리 다발·꼬리. 끝으로 갈수록 크게 흔들린다 */
export const lock = (P, s, pts, r0, r1, R, o = {}) => { const n = pts.length - 1, g = o.g ?? 3; return P.limb(pts.map(([x, y], i) => { const k = (i / n) ** 1.4; return [x + s.sw * g * k, y - abs(s.sw) * .8 * k]; }), r0, r1, R, o); };

// ---------- 몸 ----------
export function arm(P, s, i, o) {
  const D = i ? 1 : -1, x = (o.x ?? 6.4) * D, y = -25.4 + (o.dy || 0), a = o.a ?? s.a[i], L = o.len || 6.2, e = a + (o.e ?? s.e[i]), ex = x + sin(a) * L, ey = y + cos(a) * L, hx = ex + sin(e) * L, hy = ey + cos(e) * L;
  if (o.puff) { P.limb([[ex, ey], [hx, hy]], o.w2 || 2, o.w2 || 2, o.fore || o.hand); P.limb([[x, y], [ex, ey]], o.w || 2.8, o.puff, o.sleeve, { sh: [1, 1] }); } else P.limb([[x, y], [ex, ey], [hx, hy]], o.w || 2.8, o.w2 || 2.5, o.sleeve, { sh: [1, 1] });
  if (o.cuff) P.limb([[hx - sin(e) * .9, hy - cos(e) * .9], [hx + sin(e) * .5, hy + cos(e) * .5]], (o.w2 || 2.5) + .5, (o.w2 || 2.5) + .5, o.cuff, { sh: [0, 1] });
  const X = hx + sin(e) * 2.1, Y = hy + cos(e) * 2.1, hold = () => o.hold && (s.act || o.carry) && P.at(X, Y, -e - (s.act && i && o.hr || 0), p => o.hold(p, e));
  if (o.under) hold(); P.ell(X, Y, 2.2, 2.2, o.hand, { sh: [1, 1] }); if (!o.under) hold(); return [X, Y];
}
function leg(P, s, i, o) {
  const D = i ? 1 : -1, [fx, fy] = s.f[i], hx = s.bx * .8 + 3.1 * D, hy = -17 + s.by * .5, x = fx, y = -fy, kx = (hx + x) / 2 + D * .4, ky = (hy + y) / 2 - fy * .4, r = o.lw || 2.7;
  if (o.bare) { P.limb([[hx, hy], [kx, ky], [x, y - 3]], r - .5, r - .7, o.skin); if (o.sock) P.limb([[kx, ky + (o.hi || 2)], [x, y - 2.6]], r - .4, r - .5, o.sock); if (o.pants) P.limb([[hx, hy - 1], [kx, ky + (o.sl || 0)]], r + .9, r + 1, o.pants); } else P.limb([[hx, hy], [kx, ky], [x, y - 2.6]], r + .3, r - .2, o.pants);
  if (o.boot) P.limb([[x + (kx - x) * .5, y + (ky - y) * .62], [x, y - 2]], r, r - .1, o.shoe);
  P.poly([[x - 3 + D * .3, y - 3], [x + 2.2 + D * .3, y - 3.2], [x + 3.4 + D * .8, y - 1.2], [x + 3.2 + D * .8, y], [x - 3.2 + D * .8, y], [x - 3.4 + D * .8, y - 1.2]], o.shoe, { s: 0, sh: [0, 1] }); if (o.sole) P.line([[x - 3 + D * .8, y - .6], [x + 2.6 + D * .8, y - .6]], o.sole);
}
export const torso = (P, R, o = {}) => { const w = o.w || 0, b = o.b ?? -16; return P.poly([[-5.4, -28.4], [5.4, -28.4], [7.4 + w, -26], [6.6 + w, -20], [6.6 + w + (o.f || 0), b], [-6.6 - w - (o.f || 0), b], [-6.6 - w, -20], [-7.4 - w, -26]], R, { s: 0, sh: [2, 1], ...o }); };
/** 치마·긴 옷자락: y0→y1, 아래로 갈수록 넓고 흔들린다. fold: 주름 줄 */
export const skirt = (P, s, R, y0, y1, w0, w1, o = {}) => { const g = s.sw * (o.g ?? 1.6), n = o.n || 8, L = []; for (let i = 0; i <= n; i++) { const t = i / n; L.push([-w1 + 2 * w1 * t + g, y1 + (o.jag ? (i % 2 ? o.jag : -.4) : sin(t * PI) * .9) + sin(s.wv + t * 4) * .4]); } const id = P.poly([[-w0, y0], [w0, y0], ...L.reverse()], R, { s: 0, sh: [2, 1], ...o }), d = o.fc || flatRamp(R, LINE)[1]; for (const f of o.fold || []) P.line([[f * w0 * .9, y0 + 2], [f * w1 * .92 + g, y1 + 1]], d, { in: id }); return id; };
export const cape = (P, s, R, x, y, L, w, o = {}) => { const g = s.sw * 3.6; return P.poly([[-x, y], [x, y], [x + w * .6 + g * .4, y + L * .55], [x + w + g, y + L, o.pt || 0], [x * .3 + g, y + L - 1.4], [-x * .3 + g, y + L - .4], [-x - w + g, y + L, o.pt || 0], [-x - w * .6 + g * .4, y + L * .55]], R, { sh: [2, 1], ...o }); };
/** 날개: 어깨에서 위로 뻗은 뼈대에 깃이 아래로 겹겹이 달린다. L 길이, H 처지는 길이, R2 깃 끝 색 */
export const wing = (P, s, d, x, y, R, n, L, H, R2) => { const f = sin(s.wv) * 2.2 - s.sw * 1.4, tip = i => { const t = i / (n - 1); return [x + d * (L * (.34 + .66 * t)), y - L * .5 * t - f * t + H * (1 - t * .55) + 2]; }, top = t => [x + d * L * t, y - L * .62 * sin(t * 1.9) - f * t]; for (let i = 0; i < n; i++) { const t = i / (n - 1), [tx, ty] = tip(i), a = top(t * .8), b = top(Math.min(1, t * .8 + .3)); P.poly([a, b, [tx + d * 2.4, ty - H * .3], [tx, ty, 1], [tx - d * 2.6, ty - H * .34]], R2 && i >= n - 2 ? R2 : R, { sh: [0, 1] }); } P.poly([[x, y + 3], top(.2), top(.5), top(.8), top(1), [x + d * L * .9, y - L * .3 - f * .9], [x + d * L * .5, y - L * .2 - f * .5]], R, { sh: [0, 2] }); };
export const halo = (P, c, y = -31, x = .5, r = 7.4) => { const d = flatRamp(c, LINE)[1]; P.line(arc(x, y, r, 2, PI, PI * 2), d, { under: 1 }); P.line(arc(x, y, r, 2, 0, PI), c); };
export const arc = (x, y, rx, ry, a, b, n = 20) => Array.from({ length: n + 1 }, (_, i) => [x + cos(a + (b - a) * i / n) * rx, y + sin(a + (b - a) * i / n) * ry]);
export const bow = (P, x, y, R, r = 3.2) => { P.poly([[x, y], [x - r, y - r * .8, 1], [x - r, y + r * .75, 1]], R, { sh: [0, 1], s: 0 }); P.poly([[x, y], [x + r, y - r * .8, 1], [x + r, y + r * .75, 1]], R, { sh: [0, 1], s: 0 }); P.ell(x, y, 1.2, 1.2, R); };

/** 그리는 차례: 등 → 뒷머리 → 다리 → 몸 → 팔 → 머리 → 앞 */
export function drawRig(P, h, s) {
  const sk = h.skin, L = { skin: sk, ...h.leg }, A = i => ({ hand: sk, ...h.arm, ...(i ? h.armR : h.armL) }), up = i => abs(A(i).a ?? s.a[i]) > 1.25;
  const body = f => { P.save().move(s.bx, s.by * .6).move(0, -17).rot(s.lean).move(0, 17); f(); P.restore(); }, neck = f => { P.save().move(0, -28 + s.by * .5).rot(s.tilt - s.lean * .55); f(); P.restore(); };
  body(() => { h.back?.(P, s); neck(() => h.hairB?.(P, s)); });
  if (!h.seat) { leg(P, s, 1, L); leg(P, s, 0, L); }
  body(() => {
    h.body(P, s); if (h.arm !== 0) for (const i of [1, 0]) if (!up(i) && !A(i).top) arm(P, s, i, A(i)); h.over?.(P, s);
    neck(() => { if (h.ear !== 0) ear(P, sk, h.ear === 2); head(P, sk); h.face && face(P, s, { skin: sk, ...h.face }); h.hair(P, s); });
    if (h.arm !== 0) for (const i of [0, 1]) if (up(i) || A(i).top) arm(P, s, i, A(i)); h.front?.(P, s);
  });
}
export const newPx = () => { const P = new Px(FRAME.w, FRAME.h, FRAME.ax, FRAME.ay); P.flat = LINE; return P; };
