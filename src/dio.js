// 스테이지 고르기에 놓는 작은 전장. 게임 화면에서 그대로 떠낸 맵(도트 1:1) 위를 그 스테이지의 적이 진짜 길을 따라 걷는다.
import { liveSet, eliteSet, bossSet } from './art/mobs.js';
import { trail, stageOf, ACTS, MAPS } from './field.js';
import { MOBS } from './data.js';
const { floor, round, max, min, sin, random, ceil, PI } = Math;
/** 스테이지마다 보여 줄 자리 [가운데 x, 위쪽 y]. 그곳의 얼굴이 되는 건물과 길이 함께 보이게 골랐다 */
const EYE = { gate: [470, 88], yard: [640, 12], room: [462, 32], city1: [372, 26], city2: [462, 26], city3: [302, 14], town1: [470, 26], town2: [286, 44], town3: [560, 20], wood1: [236, 72], wood2: [600, 44], wood3: [500, 26], peak1: [236, 62], peak2: [480, 74], peak3: [424, 44] };
/** 막 단추에 끼우는 띠 [맵, 가운데 x, 위쪽 y] */
const BAND = [['gate', 230, 108], ['city1', 460, 66], ['town1', 250, 62], ['wood2', 312, 78], ['peak1', 318, 44]];
/** 막마다 흩날리는 것 [색들, 마릿수, 아래로, 옆으로, 크기] */
const AIRY = [[['#e8762c', '#f2b43a', '#c9432e'], 9, 13, -9, 2], [['#fff6d8', '#ffe9a8'], 8, -5, 3, 1], [['#ffffff', '#ffe27a', '#ffc4d6'], 8, 7, -12, 1], [['#d9ff8c', '#fff3a0'], 9, -4, 4, 1], [['#ffffff', '#e6f0ff'], 20, 17, -7, 1]];
const M = {}, SP = {};
/** 맵 그림 열다섯 장을 미리 풀어 둔다. 막을 옮기는 순간 바로 뜬다 */
export const load = id => M[id] ||= (() => { const o = { im: 0 }, I = new Image(); o.p = new Promise(ok => { I.onload = async () => { try { o.im = await createImageBitmap(I); } catch { o.im = I; } ok(o); }; I.onerror = () => { delete M[id]; ok(o); }; }); I.src = `assets/map/${id}_b.png`; o.el = I; return o; })();
export const warm = async () => { for (const A of ACTS) await Promise.all(A.maps.map(id => load(id).p)); };
/** 그림 도트 하나를 화면 픽셀 몇 개로 그릴까: 어떤 창에서도 정수라서 도트가 깨지지 않는다 */
export const dotOf = (u, k = 1.2) => max(1, round(u * (devicePixelRatio || 1) * k));
const walkers = (id, k) => SP[id + k] ||= (() => { const S = k === 2 ? bossSet(id) : k ? eliteSet(id) : liveSet(id); return { L: S.go.map(P => P.canvas()), ax: S.go[0].a0[0], ay: S.go[0].a0[1] }; })();
/** 잠든 전장의 그림자: 겹쳐 서 있어도 하나하나 보이게 한 도트짜리 옅은 테를 두른다 */
const ghost = (S, i = 0) => (S.G ||= [])[i] ||= (() => { const I = S.L[i], c = document.createElement('canvas'), f = (P, col) => { const e = document.createElement('canvas'); e.width = I.width; e.height = I.height; const y = e.getContext('2d'); y.drawImage(I, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, e.width, e.height); return e; }; c.width = I.width; c.height = I.height; const y = c.getContext('2d'), R = f(I, '#9a7cc6'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) y.drawImage(R, a, b); y.drawImage(f(I, '#1c1029'), 0, 0); return c; })();
const dark = (x, w, h) => { const D = x.getImageData(0, 0, w, h), d = D.data; for (let i = 0; i < d.length; i += 4) { const v = (d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15) / 255, q = v * v * .55 + v * .45; d[i] = 26 + q * 92; d[i + 1] = 15 + q * 72; d[i + 2] = 38 + q * 118; } x.putImageData(D, 0, 0); };
const shadeOn = (x, X, Y, r) => { x.fillStyle = 'rgba(26,13,34,.34)'; const h = max(2, round(r * .36)); for (let j = -h; j < h; j++) { const n = round(Math.sqrt(1 - ((j + .5) / h) ** 2) * r); x.fillRect(X - n, Y + j, n * 2, 1); } };
/** 움직이지 않는 풍경 한 장. at 은 막 번호이거나 [맵, 가운데 x, 위쪽 y] */
export function band(cv, at, k, off) { const [id, X, Y] = BAND[at] || at, o = load(id), go = () => { if (!cv.isConnected) return; const d = devicePixelRatio || 1, w = ceil(cv.parentNode.offsetWidth * d / k), h = ceil(cv.parentNode.offsetHeight * d / k); cv.width = w; cv.height = h; cv.style.width = w * k / d + 'px'; cv.style.height = h * k / d + 'px'; const x = cv.getContext('2d'); x.drawImage(o.im, -max(0, min(960 - w, X - (w >> 1))), -max(0, min(540 - h, Y))); if (off) dark(x, w, h); }; o.im ? go() : o.p.then(() => o.im && go()); }
/** 스테이지 카드의 살아 있는 전장. lock 이면 잠든 보랏빛 그림에 그림자만 서 있다 */
export class Dio {
  constructor(cv, stage, u, lock) { const [a, i, id] = stageOf(stage), A = ACTS[a]; Object.assign(this, { cv, u, lock, id, act: a, t: 0, last: 0, x: cv.getContext('2d'), T: trail(id) });
    const F = A.foe[i].map(f => f[0]), n = floor(this.T.len / 50); this.row = Array.from({ length: n }, (_, q) => { const k = i === 2 && q % 9 === 4 ? 2 : q % 9 === 0 && q ? 1 : 0; return { id: k === 2 ? A.boss : k ? F[(q / 9 | 0) % F.length] : F[(q + (q / F.length | 0)) % F.length], k, d: q * 50 }; }); this.air = Array.from({ length: AIRY[a][1] }, (_, q) => [random(), random(), random() * 6, q]); this.m = load(id); this.at = 0; this.step = this.step.bind(this); requestAnimationFrame(this.step); }
  fit() { const c = this.cv, p = c.parentNode, W = p.offsetWidth, H = p.offsetHeight; if (W === this.W && H === this.H) return; this.W = W; this.H = H; const d = devicePixelRatio || 1, k = this.k = dotOf(this.u()), w = this.w = ceil(W * d / k), h = this.h = ceil(H * d / k), [X, Y] = EYE[this.id]; c.width = w; c.height = h; c.style.width = w * k / d + 'px'; c.style.height = h * k / d + 'px'; this.ox = max(0, min(960 - w, X - (w >> 1))); this.oy = max(0, min(540 - h, Y - (h - 200 >> 1))); this.x.imageSmoothingEnabled = false; this.bg = 0;
    // 막이 열렸을 때 가장 볼 만한 적(우두머리, 정예)이 화면 가운데에 있게 줄을 맞춘다
    if (!this.at) { this.at = 1; let b = 0, bd = 1e9; for (let q = 0; q < this.T.len - 90; q += 6) { const [x, y] = this.T.at(q), e = Math.hypot(x - this.ox - w / 2, (y - this.oy - h * .62) * 1.6); if (e < bd) { bd = e; b = q; } } const L = this.row.find(r => r.k === 2) || this.row.find(r => r.k) || this.row[0]; this.t0 = (b - L.d) / 24; } }
  step(now) { if (!this.cv.isConnected) return; requestAnimationFrame(this.step); if (now - this.last < 38) return; const dt = min(.1, (now - this.last) / 1000); this.last = now; if (!this.m.im) return; this.fit(); if (this.lock) { if (!this.bg) this.still(); return; } this.t += dt; this.draw(this.t); }
  still() { this.bg = 1; const { x, w, h } = this; x.drawImage(this.m.im, -this.ox, -this.oy); dark(x, w, h); this.mobs(x, 0, 1); }
  mobs(x, t, flat) { const { ox, oy, w, h, T } = this, V = []; for (const r of this.row) { const d = ((r.d + (this.t0 + t) * 24) % T.len + T.len) % T.len, [X, Y, f] = T.at(d); if (X < ox - 80 || X > ox + w + 80 || Y < oy - 8 || Y > oy + h + 130) continue; if (f) r.f = f; V.push([X - ox, Y - oy + 10, r, d]); } V.sort((a, b) => a[1] - b[1]); if (!flat) for (const [X, Y, r] of V) shadeOn(x, round(X), round(Y), r.k === 2 ? 36 : r.k ? 17 : 12);
    for (const [X, Y, r, d] of V) { const S = walkers(r.id, r.k), B = MOBS[r.id], fly = B.fly && r.k < 2 ? 7 + round(sin(t * 5 + r.d) * 2) : 0, I = flat ? ghost(S) : S.L[floor(t * (r.k === 2 ? 7 : 6 + B.v * .11) + r.d) % S.L.length], e = T.len - d; x.globalAlpha = flat ? 1 : e < 18 ? floor(e / 6) / 3 : 1; const gx = round(X), gy = round(Y) - fly; if ((r.f || 1) < 0) { x.save(); x.translate(gx, 0); x.scale(-1, 1); x.drawImage(I, -S.ax, gy - S.ay); x.restore(); } else x.drawImage(I, gx - S.ax, gy - S.ay); } x.globalAlpha = 1; }
  draw(t) { const { x, w, h } = this; x.drawImage(this.m.im, -this.ox, -this.oy); this.mobs(x, t); const [C, , vy, vx, s] = AIRY[this.act]; for (const a of this.air) { const X = floor(((a[0] * w + t * vx * (1 + a[1] * .6) + sin(t * 1.4 + a[2]) * 5) % w + w) % w), Y = floor(((a[1] * h + t * vy * (1 + a[0] * .6)) % h + h) % h); if (vy < 0 && sin(t * 2.2 + a[2] * 3) < -.2) continue; x.fillStyle = C[a[3] % C.length]; if (s > 1) { floor(t * 5 + a[2]) % 2 ? x.fillRect(X, Y, 2, 1) : x.fillRect(X, Y, 1, 2); x.fillRect(X + 1, Y + 1, 1, 1); } else x.fillRect(X, Y, 1, 1); } }
}
