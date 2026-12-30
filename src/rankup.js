// 랭크업 연출: 그 봉멤의 색으로 물든 코어가 떠올라 가슴에 박히고, 다이아몬드 물결과 빛줄기가 터진다. 도감의 큰 그림 위에 같은 굵기(3)의 도트로 그린다.
import { coreBig } from './art/core.js';
import { ramp } from './art/aura.js';
const { round, sin, cos, abs, min, max, random, PI, atan2, floor } = Math, W = 156, H = 84, X = 110, FOOT = 73, CHEST = 53, TOP = 17, HIT = .5;
const E = { out: p => 1 - (1 - p) ** 3, back: p => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2, in: p => p * p * p };
const white = P => { const e = document.createElement('canvas'), x = e.getContext('2d'); e.width = P.width; e.height = P.height; x.drawImage(P, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, e.width, e.height); return e; };
export class RankUp {
  /** dv 도감의 큰 그림, set 설정(흔들림·번쩍임) */
  constructor(dv, set) {
    this.dv = dv; this.set = set; this.man = dv.querySelector('.dfg'); this.fx = []; this.job = []; this.t = 0; this.end = 0;
    [this.b, this.f] = [dv.querySelector('.bg'), this.man].map(e => { const c = document.createElement('canvas'); c.className = 'rkc2'; c.width = W; c.height = H; e.after(c); return c.getContext('2d'); });
  }
  add(life, f, x = this.f, wait = 0) { this.fx.push({ t: -wait, life, f, x }); this.end = max(this.end, this.t + life + wait); }
  /** 아직 안 박힌 코어가 있으면 바로 박는다(빠르게 이어서 누를 때) */
  flush() { const J = this.job; this.job = []; for (const [, f] of J) f(); }
  /** r 새 랭크, top 마지막 랭크인가, hit 코어가 박히는 순간에 할 일 */
  play(id, r, top, hit) {
    this.flush(); this.fx = []; const C = ramp(id), I = coreBig(id).canvas(), L = white(I), w = I.width, h = I.height, face = p => abs(cos(p * PI * 2)), put = (x, y, k, a, J = I) => { const q = max(3, round(w * k)); this.f.globalAlpha = a; this.f.drawImage(J, round(x - q / 2), round(y - h / 2), q, h); this.f.globalAlpha = 1; };
    // 떠오르며 한 바퀴 돌고, 둘레의 빛을 모은다
    this.add(HIT - .1, (p, x) => { const q = min(1, p / .72), y = H + 14 + (TOP - H - 14) * E.back(q); put(X, y, q < 1 ? max(.18, face(q)) : 1, 1); if (p > .72) put(X, y, 1, (p - .72) / .28 * .9, L); if (q < 1) for (let i = 0; i < 4; i++) { x.fillStyle = C[3 + (i & 1)]; x.fillRect(round(X + sin(p * 30 + i * 2.1) * 9), round(y + 14 + i * 5), 1 + (i < 2), 1 + (i < 2)); } });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + random() * .4, d = 22 + random() * 14; this.add(.22, (p, x) => { const q = d * (1 - E.in(p)); x.fillStyle = C[3 + i % 2]; x.fillRect(round(X + cos(a) * q), round(TOP + sin(a) * q * .8), 1 + (p < .5), 1 + (p < .5)); }, this.f, .16 + random() * .06); }
    // 내리꽂힌다
    this.add(.1, p => { for (let i = 3; i >= 0; i--) { const q = p - i * .16; if (q > 0) put(X, TOP + (CHEST - TOP) * E.in(q), 1, i ? .34 - i * .08 : 1, i ? L : I); } }, this.f, HIT - .1);
    this.job.push([this.t + HIT, () => { this.boom(C, r, top); hit(); }]); this.end = max(this.end, this.t + HIT + .1); if (!this.on) this.run();
  }
  boom(C, r, top) {
    const { f, b } = this, n = 14 + r * 3; if (this.set.flash) this.add(.14, (p, x) => { x.globalAlpha = .5 * (1 - p); x.fillStyle = C[4]; x.fillRect(0, 0, W, H); x.globalAlpha = 1; });
    // 다이아몬드 물결
    const dia = (R, z, c, s, wait = 0, x = f) => this.add(s, (p, x) => { const d = round(5 + (R - 5) * E.out(p)); x.fillStyle = c; x.globalAlpha = p > .7 ? .4 : p > .45 ? .7 : 1; for (let i = 0; i <= d; i++) for (const [u, v] of [[i, i - d], [d - i, i], [-i, d - i], [i - d, -i]]) if (p < .6 || (i & 3) > 0) x.fillRect(X + u, CHEST + round(v * .9), z, z); x.globalAlpha = 1; }, x, wait);
    dia(30, 2, '#ffffff', .26); dia(46, 2, C[4], .4, .03); dia(66, 1, C[3], .5, .08); if (top) { dia(90, 2, C[4], .6, .14); dia(110, 1, C[3], .7, .22); }
    // 깨진 조각: 튀었다가 바닥에 떨어진다
    for (let i = 0; i < n; i++) { const a = -PI / 2 + (i / n - .5) * PI * 1.7 + random() * .3, v = 46 + random() * (top ? 74 : 52), z = i % 3 ? 1 : 2, c = i % 4 ? C[2 + i % 3] : '#ffffff'; this.add(.5 + random() * .35, (p, x, t) => { const px = X + cos(a) * v * t, py = min(FOOT + 4, CHEST + sin(a) * v * t + 120 * t * t); if (p > .8 && floor(t * 30) & 1) return; x.fillStyle = c; x.fillRect(round(px), round(py), z, z); if (z > 1) { x.fillRect(round(px) - 1, round(py) + 1, 1, 1); x.fillRect(round(px) + 2, round(py), 1, 1); } }); }
    // 발밑의 고리와 몸을 감싸고 오르는 빛줄기
    this.add(.55, (p, x) => { const R = 8 + 30 * E.out(p); x.fillStyle = C[4]; x.globalAlpha = 1 - p; for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * PI; x.fillRect(round(X + cos(a) * R), round(FOOT + 1 + sin(a) * R * .24), 2, 1); } x.globalAlpha = 1; }, b);
    for (let i = 0; i < 12 + r * 3; i++) { const u = (random() - .5) * 50, l = 5 + random() * 11, v = 60 + random() * 60, c = C[3 + (i & 1)]; this.add(.4 + random() * .4, (p, x, t) => { const y = FOOT + 3 - abs(u) * .06 - v * t; x.fillStyle = c; x.globalAlpha = p > .6 ? .45 : .85; x.fillRect(round(X + u), round(y - l * (1 - p * .4)), 1, round(l * (1 - p * .4))); x.globalAlpha = 1; }, i % 3 ? b : f, random() * (top ? .5 : .22)); }
    this.add(.5, (p, x) => { x.fillStyle = C[4]; for (const [q, a] of [[25, .2], [18, .22], [10, .3]]) { const z = round(q * (1 - p * .7)); x.globalAlpha = a * (1 - p); x.fillRect(X - z, 0, z * 2, FOOT + 4); } x.globalAlpha = 1; }, b);
    if (!top) return;
    // 마지막 랭크: 등 뒤로 빛살이 돌고 코어 가루가 쏟아진다
    this.add(1.7, (p, x, t) => { x.fillStyle = C[4]; x.globalAlpha = .34 * min(1, (1 - p) * 2.4, p * 9); for (let j = 0; j < FOOT + 2; j++) for (let i = 0; i < W; i++) { const a = (atan2(j - CHEST, i - X) / (2 * PI) + 1 + t * .07) * 12 % 1, d = abs(i - X) + abs(j - CHEST); if (a < .42 && d > 14 && (d < 74 || (i + j) & 1)) x.fillRect(i, j, 1, 1); } x.globalAlpha = 1; }, b);
    for (let i = 0; i < 34; i++) { const u = (random() - .5) * 120, v = 34 + random() * 26, c = ['#ffffff', C[4], C[3], '#ffc52e'][i % 4], k = random() * 6; this.add(1.1, (p, x, t) => { const px = round(X + u + sin(t * 5 + k) * 3), py = round(-4 + v * t * 1.6); x.fillStyle = c; x.globalAlpha = p > .8 ? .5 : 1; x.fillRect(px, py - 1, 1, 3); x.fillRect(px - 1, py, 3, 1); x.globalAlpha = 1; }, f, random() * .5); }
  }
  run() {
    this.on = 1; let last = performance.now(); const go = now => {
      const dt = min(.05, (now - last) / 1000); last = now; this.t += dt; const J = this.job; this.job = J.filter(j => j[0] > this.t); for (const j of J) if (j[0] <= this.t) j[1]();
      for (const x of [this.b, this.f]) x.clearRect(0, 0, W, H); this.fx = this.fx.filter(e => (e.t += dt) < e.life); for (const e of this.fx) if (e.t >= 0) e.f(e.t / e.life, e.x, e.t);
      if (this.dv.isConnected && (this.fx.length || this.job.length)) requestAnimationFrame(go); else { this.on = 0; for (const x of [this.b, this.f]) x.clearRect(0, 0, W, H); }
    }; requestAnimationFrame(go);
  }
}
