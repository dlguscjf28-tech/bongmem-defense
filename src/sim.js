// 전투 규칙. 그림과 소리는 모른다(이펙트는 목록에만 쌓고, 그리기는 main.js 가 한다). 좌표는 그림 도트.
import { FXT } from './art/fxset.js';
import { MOBS, MOBK } from './data.js';
import { UNIT, ROLE, LV, aims, line, seat, reach, turn, DA, tiles, lvCost, kit } from './units.js';
import { ATK, HERO } from './attacks.js';
import { cx, cy, kind, free, road, wing, along, onPath, setMap, ACTS, stageOf, ORB, TOTAL, GATE, TW, TH, GX, GY, COLS, ROWS } from './field.js';
const { PI, cos, sin, atan2, hypot, random, min, max, floor, round, abs, sign } = Math, Y = 1.18;
export const GOATS = ['yeomsik', 'yeomdung', 'yeomgal', 'yeombong'];
/** 지갑: 단계마다 [초당 코인, 담는 양, 다음 단계 값] */
/** 첫 웨이브는 누를 때까지 기다린다. 다 잡은 뒤 다음 웨이브까지의 시간(초), 한 스테이지의 웨이브 수 [보통, 어려움] */
export const START = 20, REST = 15, WAVES = [15, 18]; /** 막힌 시간이 모두 합쳐 이만큼(초)을 넘으면 화가 나서 점점 세게 때린다. 막는 봉멤만 있고 쓰러뜨릴 봉멤이 안 닿을 때 판이 멈추지 않게 */ const HOLD = 20;
/** 처음 주머니에 든 코인: 1-1 은 140, 스테이지가 하나 넘어갈 때마다 20씩 는다. 무한 모드는 한가운데 스테이지만큼 */
export const COIN = [140, 25], coin0 = S => COIN[0] + COIN[1] * (S.endless ? 7 : S.stage);
export const WALLET = [[8, 650, 90], [8.9, 740, 130], [9.8, 830, 180], [10.7, 920, 240], [11.6, 1010, 310], [12.5, 1100, 390], [13.4, 1200, 0]];
/** 난이도. 체력: hp 첫 웨이브, step 스테이지가 하나 넘어갈 때마다 세지는 배율, wave 마지막 웨이브가 첫 웨이브의 몇 배인가(모든 스테이지가 같다), bend 그 사이가 휘는 정도, hard 어려움, end 무한 모드, c 무한 모드에서 15웨이브 뒤로 웨이브마다.
 *  마릿수: n [첫 웨이브, 마지막 웨이브]. 어느 스테이지나 같고 정예와 우두머리까지 더한 수다. nb 휘는 정도. 맵마다의 단단함은 field.js 의 tough. air 비행 적의 몫 [첫 웨이브, 1-1 의 끝, 5-3 의 끝]. el 덤으로 오는 정예 [바탕, 스테이지마다].
 *  빠르기: 길이 road(도트)보다 길면 그만큼 빨라진다(pace 는 따라가는 정도). atk 공격력(ak 웨이브마다, as 스테이지마다 더하는 만큼). elite 정예의 체력(배), boss·bossv 우두머리의 체력과 빠르기(어느 우두머리나 같다) */
export const TUNE = { hp: 7, step: 1.06, wave: 15, bend: 2, n: [10, 33], nb: 1, air: [.05, .13, .33], el: [.6, .17], road: 1400, pace: .8, atk: 2.2, ak: .1, as: .03, hard: 1.75, end: 1.3, c: 1.13, elite: 9, boss: 400, bossv: 18 };
/** 무한 모드에서 차례로 섞이는 적: [처음 나오는 웨이브, 이름들] */
export const POOL = [[1, ['sikppang', 'sibong']], [4, ['bongsin']], [7, ['josu', 'mikki']], [9, ['rijel']], [11, ['neugeu', 'kiwi', 'akbo']], [16, ['ilbeol', 'ppanyang']], [21, ['sodung', 'multteok']], [26, ['haepari', 'nalgae']]], BOSSES = ['imugi', 'akbo', 'ilbeol', 'philotos', 'bongsin'];
/** 날아다니는 봉멤이 비행 적에게 주는 피해(배) */
export const AIR = 2;
/** 비행 적을 때릴 수 있는 봉멤은 비행 적부터 노린다 */
const rank = (u, m) => m.d + (m.air ? 1e5 : 0);
const pickW = L => L[floor(random() * L.length)];
/** 정예가 코어를 떨굴 확률. 우두머리는 반드시 하나 떨군다 */
export const SWEET = .3;
/** 웨이브 w 에 섞이는 적 */
export const kin = (S, w) => S.endless ? POOL.filter(p => w >= p[0]).flatMap(p => p[1]).slice(-7) : S.foes.filter(p => w >= p[1]).map(p => p[0]);
/** 웨이브 w 에 오는 정예. 도감의 '만날 수 있는 곳'도 이 규칙을 그대로 읽는다. five 5웨이브째(하나는 꼭 온다), boss 그 자리에 우두머리가 온다, n 덤으로 더 오는 수, a 땅 위의 정예, f 덤의 하나로만 오는 비행 정예.
 *  5웨이브마다 하나, 10웨이브부터 하나 더, 막의 끝은 우두머리, 나머지 스테이지의 끝은 정예 셋. 뒤 스테이지일수록 사이사이 웨이브에도 섞인다 */
export function eliteOf(S, w) {
  const E = S.endless, L = kin(S, w), W = L.filter(id => !MOBS[id].fly), G = E && w > 20 ? W : W.filter(id => !MOBS[id].rare), step = S.hard ? 6 : 5, five = w % step === 0, last = five && (E ? w % 10 === 0 : w === S.waves), boss = last && (E || S.fin); let n = floor(S.x(w) * (TUNE.el[0] + TUNE.el[1] * (E ? 7 : S.stage)));
  if (five) n = boss && !E ? S.ch >> 1 : max(n, E ? +(w > 20 || w > 8 && !last) : last ? 2 : +(w > step)); return { five, boss, n, a: G, f: five && n ? L.filter(id => MOBS[id].fly) : [] };
}
/** 웨이브 w 에 올 적의 줄: [{id, big, at}] */
/** 첫 웨이브를 누르기 전에는 코인이 멈춰 있어서, 처음 두 웨이브는 띄엄띄엄 온다(더 걸리는 시간, 초) */
const SLOW = 20;
export function waveOf(S, w) {
  const E = S.endless, [n0, n1] = TUNE.n, [a0, a1, a2] = TUNE.air, x = min(1, S.x(w)), sky = a0 + (a1 + (a2 - a1) * (E ? .5 : S.stage / 14) - a0) * x, { five, boss, n: m, a: A, f } = eliteOf(S, w), n = round(n0 + (n1 - n0) * x ** TUNE.nb) - +five - m, L = kin(S, w), F = L.filter(id => MOBS[id].fly), W = L.filter(id => !MOBS[id].fly), C = W.filter(id => !MOBS[id].rare), out = [], span = min(24, 17 + n * .35) + (E ? 0 : [0, SLOW, SLOW * .4][w] || 0); let k = 0, a = 0, r = 0;
  /* 비행 적과 드물게 오는 센 적(rare)은 정해진 몫만큼만 섞는다. 운이 나빠 한꺼번에 몰려오지 않게 */ while (k < n) { let g = min(n - k, 2 + floor(random() * 4)); const fly = F.length && (!W.length || a + g / 2 <= (k + g) * sky), id = pickW(fly ? F : r >= floor(n / 11) && C.length ? C : W); if (fly) a += g; if (MOBS[id].rare) { g = 1; r++; } for (let i = 0; i < g; i++) out.push({ id, at: (k + i * .55) / n * span }); k += g; }
  if (five) out.push({ id: boss ? E ? BOSSES[floor(w / 10 - .1) % 5] : ACTS[S.ch].boss : pickW(A), big: boss ? 2 : 1, at: span * .45 });
  for (let i = m; i > 0; i--) out.push({ id: pickW(i === 1 && f.length ? f : A), big: 1, at: span * max(.1, 1 - i * .15) });
  return out.sort((a, b) => a.at - b.at);
}
export class Sim {
  constructor(o) { // o: {stage 0-4 | map, endless, hard, team[], map}
    Object.assign(this, { stage: o.stage ?? 0, endless: !!o.endless, hard: !!o.hard, team: o.team, rank: { ...o.rank }, dev: o.dev, t: 0 }); { const [a, i, m] = stageOf(this.stage); this.map = o.map || m; this.ch = o.map ? max(0, ACTS.findIndex(q => q.maps.includes(o.map))) : a; this.fin = !this.endless && i === 2; this.foes = ACTS[a].foe[i]; this.tough = o.map ? 1 : ACTS[a].tough[i]; } setMap(this.map); this.pace = max(.85, min(1.4, ((TOTAL - GATE) / TUNE.road) ** TUNE.pace)); this.waves = this.endless ? Infinity : WAVES[+this.hard]; this.wave = 0; this.next = START; this.q = []; this.wt = 0;
    this.coin = coin0(this); this.wal = 0; this.hp = this.hpM = 1000; this.units = []; this.mobs = []; this.shots = []; this.zones = []; this.fxs = []; this.nums = []; this.lts = []; this.beams = []; this.bits = []; this.drops = []; this.goats = []; this.lat = []; this.cool = {}; this.ups = []; this.dusk = 0; this.earned = 0; this.snds = []; this.trauma = 0; this.kills = 0; this.over = 0; this.kept = {}; this.id = 0; this.pets = []; this.hs = 0; this.hhurt = 0; this.runs = []; this.toss_ = []; this.baits = []; this.holes = []; this.decoys = []; this.says = []; this.crime = 0; this.src = 0; this.dealt = {}; this.healed = {}; this.candy = this.got = 0; this.loot = []; this.rec = { most: 0, role: 0, l5: 0, leak: 0, big: 0, air: 0, ko: 0, mar: 0, skip: 0, goat: 0, boss: 0 }; const G = this.grow = { atk: 0, hp: 0, coin: 0, wal: 0, orb: 0, hero: 0, ...o.grow };
    this.mod = { atk: 1, hp: 1, coin: 1, hero: 1 }; this.mod.atk += G.atk * .03; this.mod.hp += G.hp * .05; this.mod.coin += G.wal * .03; this.mod.hero += G.hero * .06; this.coin += G.coin * 12; this.hp = this.hpM = 1000 + G.orb * 60; const [ox, oy] = [cx(ORB[0]), cy(ORB[1])]; this.ox = ox; this.oy = oy; const e = along(TOTAL - 34), sx = ox + (e[0] < ox ? -60 : 60), sy = oy + 30; this.home = [sx, sy]; const hh = round(HERO.hp * (1 + G.hero * .05)); this.hero = { X: sx, Y: sy, hp: hh, max: hh, face: e[0] < ox ? -1 : 1, cd: 0, at: 0, walk: 0, mv: 0, ko: 0, on: 0, hurt: 0, dash: 0, dcd: 0, n: 0 }; this.gauge = 35; this.big = 0; this.flash = 0; this.ohurt = 0;
  }
  // ---------- 소리 · 이펙트 ----------
  snd(n, v = 1, r = 1) { if (this.snds.length < 12) this.snds.push([n, v, r]); }
  /** 이펙트 하나. 새 이펙트(art/fxset.js)는 표에 적힌 장면 수와 빠르기만큼 산다 */
  fx(n, X, Yy, o = {}) { const q = FXT[n]; if (this.fxs.length < 260) this.fxs.push({ n, X, Y: Yy, t: 0, d: q ? q[2].length / (o.rate || q[0]) : .9, ...o }); }
  light(X, Yy, r, c, d = .4) { if (this.lts.length < 60) this.lts.push({ X, Y: Yy, r, c, d, t: 0 }); }
  shake(v) { this.trauma = min(1, this.trauma + v); }
  /** 자잘한 흔들림. 이미 흔들리는 중이면 더하지 않는다 */
  jolt(v) { if (this.trauma < v) this.trauma = v; }
  /** 센 한 방에 화면이 잠깐 멎는다(실제 시간). 적이 많을 때 자꾸 멎으면 버벅이는 것처럼 보이므로 한 번 멎으면 한동안은 멎지 않는다. top 우두머리를 잡을 때는 언제나 멎는다 */
  pause(v, top) { if (!top && (this.t - (this.hsT ?? -9) < 6 || this.mobs.length > 12)) return; this.hsT = this.t; this.hs = v; }
  /** 맞은 쪽으로 움찔: a 밀리는 방향, p 거리 */
  kick(m, a, p) { m.ka = a; m.kp = p; m.kt = .17; }
  /** 바로 옆에서 방금 터진 불꽃이 있으면 겹쳐 그리지 않는다(캐릭터가 흰빛에 묻히지 않게) */
  room(X, Yy, hv) { const r = hv ? 30 : 18; for (let i = this.fxs.length - 1; i >= 0; i--) { const f = this.fxs[i]; if (f.q && f.t < .13 && abs(f.X - X) < r && abs(f.Y - Yy) < r) return false; } return true; }
  /** 튀는 조각: a 쪽 부채꼴로 날아가 바닥에서 한 번 튄다 */
  chips(p, X, Yy, gy, a, n, v = 130) { if (this.bits.length > 110) n = min(n, 1); for (let i = 0; i < n && this.bits.length < 170; i++) { const q = a + (random() - .5) * 1.7, w = v * (.45 + random() * .75); this.bits.push({ f: 'chip', p, X, Y: Yy, vx: cos(q) * w, vy: sin(q) * w * .6 - 50 - random() * 70, gy: gy + random() * 8 - 4, t: 0, life: .4 + random() * .25, z: random() < .4 ? 3 : 2 }); } }
  /** 날아간 자리에 남는 도트 조각 */
  dots(p, X, Yy, a = 0) { if (this.bits.length < 150) this.bits.push({ f: 'chip', p, X: X + random() * 8 - 4, Y: Yy + random() * 8 - 4, vx: -cos(a) * 36, vy: -sin(a) * 26 - 16, t: 0, life: .2 + random() * .2, z: random() < .5 ? 3 : 2 }); }
  later(d, f) { this.lat.push({ d, f, u: this.src }); }
  /** 누가 한 일인지 기억한 채로 실행한다 */
  as(u, f) { const p = this.src; this.src = u; const r = f(); this.src = p; return r; }
  /** 고유 스킬 이름을 머리 위에 잠깐 띄운다 */
  say(u) { if (u.sayT > this.t || this.says.length > 3) return; u.sayT = this.t + 9; this.says.push({ u, id: u.id, X: u.X, Y: u.Y, t: 0, k: ++this.id }); }
  /** 포물선으로 던지기 */
  toss(f, u, X, Yy, d, on) { this.toss_.push({ f, X0: u.X, Y0: u.Y - 24, X, Y: Yy, d, t: 0, on, u: this.src }); }
  num(v, k, X, Yy, dx = 0) { if (this.nums.length >= 90) return; let up = 0; for (const n of this.nums) if (n.t < .16 && abs(n.X - X) < 26 && abs(n.Y - Yy) < 30) up++; this.nums.push({ v, k, X, Y: Yy - min(3, up) * 11, t: 0, dx }); }
  bit(f, X, Yy, a, v = 80, life = .6) { if (this.bits.length < 160) this.bits.push({ f, X, Y: Yy, vx: cos(a) * v, vy: sin(a) * v - 40, t: 0, life }); }
  /** 머리 위로 떠오르는 그림(고유 스킬 표시, 찍힌 사진) */
  rise(f, X, Yy, k = 0) { if (this.ups.length < 40) this.ups.push({ f, k, X, Y: Yy, t: 0 }); }
  /** 두 자리를 잇는 빛줄기 */
  link(X, Yy, X2, Y2, p) { this.beams.push({ X, Y: Yy, a: atan2(Y2 - Yy, X2 - X), len: hypot(X2 - X, Y2 - Yy), p, q: 1, t: 0 }); }
  beam(X, Yy, a, len, p) { this.beams.push({ X, Y: Yy, a, len, p, t: 0 }); }
  drop(f, X, Yy, d, on) { this.drops.push({ f, X, Y: Yy, d, t: 0, on, u: this.src }); }
  shot(o) { if (this.shots.length < 240) this.shots.push({ t0: 0, seen: o.t ? 0 : new Set(), s: 1, sX: o.X, sY: o.Y, u: this.src, ...o }); }
  zone(o) { this.zones.push({ t: 0, k: 0, u: this.src, ...o }); }
  // ---------- 찾기 ----------
  /** 칸 하나의 번호. 화면 밖 두 줄까지 센다 */
  key(c, r) { return (r + 9) * 64 + c + 20; }
  /** 봉멤이 때릴 수 있는 칸을 다시 센다 */
  cover(u) { u.a = DA[u.dir]; u.set = new Set(tiles(u.id, u.c, u.r, u.dir, COLS, ROWS).map(p => this.key(...p))); }
  get total() { return TOTAL; }
  purse() { return WALLET[this.wal][1]; }
  spot(d) { const [X, Yy] = along(d); return { X, Y: Yy }; }
  /** 사거리 안의 길 칸 가운데들 */
  roads(u) { const L = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (road(c, r) && u.set.has(this.key(c, r))) L.push([cx(c), cy(r)]); return L; }
  /** 바라보는 쪽으로 닿는 거리(도트) */
  len(u) { return (UNIT[u.id].rg[1] + .5) * (u.dir % 2 ? TH : TW); }
  /** 비행 적은 표의 '때리는 적'에 비행이 적힌 봉멤만 때린다. 나머지 봉멤과 고봉, 염소는 피해도 효과도 닿지 않는다 */
  reaches(u, m) { return !m.air || !!UNIT[u?.id]?.air; }
  sees(u, m) { return u.set.has(m.key) && this.reaches(u, m); }
  cells(u, f) { for (const m of [...this.mobs]) if (this.hit(m) && this.sees(u, m)) f(m); }
  /** 그 칸에서 길이 가장 많이 보이는 방향 */
  bestDir(id, c, r) { if (!aims(id)) return 0; let b = 0, k = -1; const e = onPath(cx(c), cy(r)); for (let d = 0; d < 4; d++) { let n = 0; for (const p of reach(id)) { const [x, y] = turn(p, d); if (road(c + x, r + y)) n += 1 + (onPath(cx(c + x), cy(r + y)) < e ? .12 : 0); } if (n > k) { k = n; b = d; } } return b; }
  dist(a, b) { return hypot(a.X - b.X, (a.Y - b.Y) * Y); }
  hit(m) { return !m.dead && m.d > GATE + 6; }
  near(u, r, n) { const L = []; for (const m of this.mobs) if (this.hit(m)) { const d = this.dist(u, m) - (m.air ? 999 : 0); if (u.set ? this.sees(u, m) : this.reaches(u, m) && d < r + m.r * .5) L.push([d, m]); } return L.sort((a, b) => a[0] - b[0]).slice(0, n).map(a => a[1]); }
  /** 사거리 안에서 덩어리에 가장 가까이 온 적 */
  first(u, r) { let b = 0; for (const m of this.mobs) if (this.hit(m) && (u.set ? this.sees(u, m) : this.reaches(u, m) && this.dist(u, m) < r + m.r * .5) && (!b || rank(u, m) > rank(u, b))) b = m; return b; }
  strong(u, n) { const L = this.mobs.filter(m => this.hit(m) && this.sees(u, m)); return L.sort((a, b) => (u.sky ? (b.air || 0) - (a.air || 0) : 0) || b.hp - a.hp).slice(0, n); }
  crowd(u, R) { let b = 0, c = 0; for (const m of this.mobs) if (this.hit(m) && this.sees(u, m)) { let k = m.big * 2; for (const o of this.mobs) if (this.hit(o) && this.dist(m, o) < R) k++; if (k > c) { c = k; b = m; } } return b; }
  circle(X, Yy, r, f) { for (const m of [...this.mobs]) if (this.hit(m) && hypot(m.X - X, (m.Y - Yy) * Y) < r + m.r * .6) f(m); }
  allies(u, f) { const h = this.hero; for (const a of this.units) if (u.set.has(this.key(a.c, a.r))) f(a); if (!h.ko && u.set.has(this.key(floor((h.X - GX) / TW), floor((h.Y - 10 - GY) / TH)))) f(h); }
  // ---------- 때리기 · 고치기 ----------
  /** 옆에서 가장 센 봉멤. 이미 말을 받은 봉멤은 빼고 본다 */
  star(u) { let b = 0, k = 0; for (const a of this.units) if (a !== u && !(a.promo > 0) && UNIT[a.id].role !== 'supp' && u.set.has(this.key(a.c, a.r))) { const v = a.kit.dmg / a.kit.cd * this.pow(a); if (v > k) { k = v; b = a; } } return b; }
  cheer(a, pct, d) { a.cheer = max(a.cheerT > 0 ? a.cheer : 0, pct / 100); a.cheerT = max(a.cheerT || 0, d); }
  frail(m, pct, d) { m.frail = max(m.frailT > 0 ? m.frail : 0, pct / 100); m.frailT = max(m.frailT || 0, d); }
  /** 길 뒤쪽으로 끌고 간다. 큰 적일수록 덜 끌린다 */
  drag(m, d, cap = 999) { this.release(m); m.d = max(GATE + 8, m.d - min(cap, d) * (m.big === 2 ? .2 : m.big ? .45 : 1)); this.fx('dust', m.X, m.Y, { p: 'earth' }); this.place(m); }
  pow(u) { return this.mod.atk * LV.pow[u.lv - 1 + (u.queen > 0 ? 1 : 0)] * (u.cheerT > 0 ? 1 + u.cheer : 1) * (u.rage > 0 ? 1 + u.rageK : 1) * (u.wake > 0 ? 1 + (u.wakeK || 0) : 1); }
  hurt(m, d, o = {}) {
    const by = o.u || this.src; if (m.dead || !o.all && !this.reaches(by, m)) return; if (m.air && by?.sky) d *= AIR; let c = o.crit; if (!o.sure) { if (!o.dot && (m.spot > 0 || by?.critT > 0)) { c = 1; d *= 2; } if (m.frailT > 0) d *= 1 + m.frail; if (m.wanted) d *= 1 + m.wanted / 100; d *= .92 + random() * .16; d = max(1, d - (o.dot ? 0 : m.arm || 0)); } if (by) this.dealt[by.id] = (this.dealt[by.id] || 0) + min(d, max(0, m.hp)); if (by?.rage > 0 && by.vamp && !o.dot) this.cure(by, min(d, m.hp) * by.vamp); m.hp -= d; m.fl = o.dot ? .03 : c || o.big ? .11 : .08; if (!o.dot) { m.sq = .16; if (m.hp > 0) this.snd('e_' + m.id, m.big ? 1.2 : 1, m.big === 2 ? .75 : m.big ? .88 : 1); } m.seen = 1; const F = o.a !== undefined ? { X: m.X - cos(o.a) * 9, Y: m.Y - sin(o.a) * 9 } : by || this.home && { X: this.ox, Y: this.oy }, a = atan2(m.Y - F.Y, m.X - F.X), hv = c || o.big; if (!o.dot) { m.red = .2; this.kick(m, a, (hv ? 9 : 5) * (m.big === 2 ? .3 : m.big ? .55 : 1)); }
    if (o.hit) { const n = this.hitN = (this.hitN || 0) + 1, X = m.X - cos(a) * 5 + (random() - .5) * 6, Yy = m.Y - m.top * (.42 + random() * .16), busy = this.fxs.length > 90, free = this.room(X, Yy, hv); if (free && o.ef !== 0 && (hv || !busy || n % 2)) this.fx(o.ef || (hv ? 'hitb' : n % 2 ? 'hit' : 'hit2'), X, Yy, { p: o.hit, h: o.ef ? cos(a) < 0 : random() < .5, q: 1 }); if (hv || !busy && n % 2) this.chips(o.hit, X, Yy, m.Y, a, hv ? 6 : 2, hv ? 180 : 130); if (c) this.fx('cut1', X, Yy, { p: 'crit', h: random() < .5 }); if (hv) { this.jolt(.2); if (free) this.light(X, Yy, 54, '#ffe0a0', .12); } }
    if (o.hero) { this.jolt(.3); this.pause(.045); this.snd('hoof', .5, 1); } if (d >= 1) this.num(round(d), c ? 'crit' : 'hit', m.X + (random() - .5) * 14, m.Y - m.top - 4, cos(a) * (hv ? 16 : 9));
    const w = m.big === 2 ? .15 : m.big ? .4 : 1; if (o.push && !m.blk) m.d = max(GATE + 8, m.d - o.push * w); if (o.stun) m.stun = max(m.stun, o.stun * w); if (o.slow) { m.slow = max(m.slow, o.slow[0] * (m.big ? .6 : 1)); m.slowT = max(m.slowT, o.slow[1]); } if (o.burn) { m.burnT = 2.5; m.burn = max(m.burn || 0, o.burn); }
    if (m.hp <= 0) { if (o.goat) this.rec.goat++; this.kill(m); }
  }
  kill(m) {
    if (m.jail > 0) this.unjail(m); m.dead = 1; this.release(m); this.kills++; if (m.big === 2) this.rec.boss = this.t - m.t0; if (m.big === 2 || m.big && random() < SWEET) this.sweet(m); let c = this.after(m) + round((m.big === 2 ? 160 : m.big ? 60 : 4 + this.wave * .22)); for (const s of this.units) if (ATK[s.id].kill) c += ATK[s.id].kill(this, s, m) || 0; this.gain(c); this.num('+' + c, 'coin', m.X, m.Y - m.top - 12); this.gauge = min(100, this.gauge + (m.big ? 12 : .7)); this.fx(m.big ? 'boom' : 'poof', m.X, m.Y - m.top * .45); for (let i = 0; i < (m.big ? 8 : 1); i++) this.bit('coin', m.X, m.Y - 14, -PI / 2 + (random() - .5) * 1.6, 60 + random() * 60, .7);
    if (m.big) { this.fx('wave2', m.X, m.Y - 2, { p: 'gold' }); if (m.big === 2) for (let i = 1; i < 4; i++) this.later(i * .16, () => this.fx('boom', m.X + (i - 2) * 46, m.Y - m.top * (.2 + i * .16))); this.chips('gold', m.X, m.Y - m.top * .5, m.Y, -PI / 2, 14, 210); this.shake(.4); this.pause(m.big === 2 ? .16 : .06, m.big === 2); this.light(m.X, m.Y, 120, '#ffd75e', .3); this.snd('x_' + m.id, 1.3, m.big === 2 ? .7 : .84); this.snd(m.big === 2 ? 'xboss' : 'xbig', .85); } else this.snd('x_' + m.id, 1, .95 + random() * .12); if (this.t - (this.coT || 0) > .09) { this.coT = this.t; this.snd(c > 12 ? 'coins' : 'coinone', .3); }
  }
  /** 감옥이 부서져 들보와 창살이 튀어 나간다 */
  unjail(m) { m.jail = 0; this.snd('jailout', m.big ? .8 : .6, m.big ? .88 : 1); this.fx(m.big ? 'jailb2' : 'jail2', m.X, m.Y); this.fx('dustring', m.X, m.Y - 2); this.chips('wood', m.X, m.Y - 24, m.Y, -PI / 2, 8, 190); }
  /** 쓰러진 자리에서 이어지는 일: 범인과 공범. 더 주는 코인을 돌려준다 */
  after(m) {
    if (m.wanted) { const u = m.wu, v = UNIT.tesmer.v; this.crime = 0; for (let i = 0; i < 3; i++) this.bit('coin', m.X, m.Y - 20, -PI / 2 + (i - 1) * .5, 110, .8); if (u && u.lv >= LV.uniq && this.units.includes(u)) { let n = 0; for (const o of [...this.mobs]) if (o !== m && o.id === m.id && this.hit(o) && this.reaches(u, o)) { n++; this.fx('accomplice', o.X, o.Y - o.top * .45); this.hurt(o, o.mhp * v['공범 피해(%)'] / 100 * (o.big ? .4 : 1), { hit: 'blue', ef: 0, big: 1, u }); } if (n) { this.snd('u_tesmer', .8); this.say(u); } } return v['현상금']; } return 0;
  }
  /** 코어: 우두머리는 꼭, 정예는 SWEET 의 확률로 하나 떨군다. 주워지는 모습(loot)은 그림일 뿐이고 수는 바로 센다 */
  sweet(m) { this.candy++; const a = m.X < 480 ? 1 : -1; this.loot.push({ X0: m.X, Y0: m.Y - m.top * .55, X: max(40, min(920, m.X + a * (14 + random() * 16))), Y: max(150, m.Y + 2), x: m.X, y: m.Y - m.top * .55, t: 0 }); this.snd('candy', .7); }
  /** 한꺼번에 서 있던 가장 많은 수를 적어 둔다(별 조건에 쓴다) */
  tally() { const R = this.rec, L = this.units, up = (k, v) => { if (v > R[k]) R[k] = v; }; up('most', L.length); up('role', new Set(L.map(u => u.role)).size); up('l5', L.filter(u => u.lv >= LV.max).length); }
  release(m) { if (m.blk) { m.blk.load -= m.w; m.blk = 0; } }
  cure(a, v, show) { if (a.hp >= a.max || a.ko) return; if (this.src) this.healed[this.src.id] = (this.healed[this.src.id] || 0) + min(v, a.max - a.hp); a.hp = min(a.max, a.hp + v); if (show) this.num('+' + round(v), 'healn', a.X, a.Y - 44); }
  gain(c) { this.earned += c; this.coin = max(this.coin, min(WALLET[this.wal][1], this.coin + c)); }
  /** 봉멤이나 꼬리가 맞는다. m 은 때린 적 */
  wound(u, d, m) {
    if (this.D.mem) return; if (u.no > 0 && m) { u.no--; this.fx('wave', u.X, u.Y - 4, { p: 'wine' }); this.rise('fing', u.X, u.Y - 46); this.snd('nono', .5); return; } if (u !== this.hero && ATK[u.id]?.dodge && this.as(u, () => ATK[u.id].dodge(this, u, m))) return;
    d *= .9 + random() * .2; if (u.share > 0) { const L = this.units.filter(a => a.share > 0); if (L.length > 1) { d /= L.length; for (const a of L) if (a !== u) { a.hp = max(1, a.hp - d); this.num(round(d), 'ow', a.X, a.Y - 40); } } } if (u.sh > 0) { const q = min(u.sh, d); u.sh -= q; d -= q; if (d < .5) { this.fx('hit2', u.X, u.Y - 18, { p: 'ice', h: m && m.X < u.X }); } } u.hp -= d; if (u.rage > 0) u.hp = max(1, u.hp); u.hurt = .24; u.calm = 0; this.struck(u, d, m); if (u === this.hero) return; if (u.tail) { if (u.hp <= 0) this.snap(u); return; }
    if (m && !m.dead) for (const s of this.units) if (s.lv >= LV.uniq && ATK[s.id].guard) this.as(s, () => ATK[s.id].guard(this, s, u, m)); if (ATK[u.id].hurt) this.as(u, () => ATK[u.id].hurt(this, u, d, m)); if (u.hp <= 0 && this.units.includes(u)) this.fall(u);
  }
  /** 우리 편이 맞은 표시: 맞은 쪽으로 밀리고, 불꽃과 조각이 튀고, 빨간 숫자가 뜬다 */
  struck(u, d, m) { const a = m ? atan2(u.Y - m.Y, u.X - m.X) : -PI / 2, me = u === this.hero, tk = u.role === 'tank', b = m?.big, X = u.X - cos(a) * 9, Yy = u.Y - 20 - sin(a) * 5; this.kick(u, a, (b ? 9 : 5) * (tk ? .6 : 1)); if (this.room(X, Yy, b)) this.fx(b ? 'hitb' : tk ? 'hit2' : 'hit', X, Yy, { p: tk ? 'hit' : 'rose', h: cos(a) < 0, q: 1 }); this.chips(tk ? 'gold' : 'rose', X, Yy, u.Y, a, b ? 6 : 3, b ? 170 : 120); if (d >= 1) this.num(round(d), 'ow', u.X + (random() - .5) * 12, u.Y - 44, cos(a) * 12); if (b) this.jolt(.3); if (me) { this.hhurt = u.on ? .42 : .2; this.jolt(u.on ? .42 : .16); if (u.on) this.pause(.05); this.snd('hurt', u.on ? .5 : .25, 1.15); this.light(u.X, u.Y - 16, 60, '#ff6a6a', .2); } }
  /** 꼬리나 치즈처럼 대신 막던 것이 사라진다 */
  snap(o) { this.decoys = this.decoys.filter(a => a !== o); for (const m of this.mobs) if (m.blk === o) m.blk = 0; this.fx('poof', o.X, o.Y - 12); }
  shown(f) { for (const o of [...this.units, ...this.decoys]) if (o.tail || !(o.pd && !o.block)) f(o); }
  fall(u) { if (ATK[u.id].last && this.as(u, () => ATK[u.id].last(this, u))) return; this.rec.ko++; this.fx('poof', u.X, u.Y - 18); this.fx('dustring', u.X, u.Y - 2); this.num('KO', 'hurt', u.X, u.Y - 40); (this.kept[u.id] ||= []).push([u.lv, u.paid]); this.remove(u); this.cool[u.id] = max(this.cool[u.id] || 0, this.reT(u.id)); this.coolM = { ...this.coolM, [u.id]: this.cool[u.id] }; this.snd('down', .7); }
  reT(id) { return (6 + UNIT[id].cost / 28); }
  // ---------- 놓기 · 거두기 ----------
  cap(id) { return this.D.many ? 99 : UNIT[id].n; }
  left(id) { return this.cap(id) - this.units.filter(u => u.id === id).length; }
  at(c, r) { return this.units.find(u => u.c === c && u.r === r); }
  /** 놓을 수 있는 칸인가: 막기·베기는 길, 비행은 비행 표시가 있는 칸, 나머지는 풀밭(책상) */
  ok(id, c, r) { if (this.at(c, r)) return 0; const on = seat(id); if (on === 'wing') return wing(c, r); return on === 'road' ? road(c, r) && onPath(cx(c), cy(r)) > 30 && onPath(cx(c), cy(r)) < TOTAL - 20 : free(c, r); }
  can(id) { return this.left(id) > 0 && !(this.cool[id] > 0) && this.has(UNIT[id].cost); }
  /** 개발자 모드에서 켜 둔 것들. 꺼져 있으면 빈 것 */
  get D() { return this.dev?.on ? this.dev : 0; }
  has(c) { return this.D.free || this.coin >= c; }
  pay(c) { if (!this.D.free) this.coin -= c; }
  put(id, c, r, dir) {
    if (!this.can(id) || !this.ok(id, c, r)) return 0; const A = ATK[id], X = cx(c), sky = UNIT[id].sky, Yy = cy(r) + 13, u = { id, kit: kit(id, this.rank[id]), c, r, sky, X, Y: Yy, role: UNIT[id].role, max: 0, lv: 1, paid: UNIT[id].cost, dir: dir ?? this.bestDir(id, c, r), face: 1, cd: .3, at: 0, n: 0, load: 0, block: A.block || 0, k: ++this.id, pd: road(c, r) ? onPath(X, cy(r)) : 0, hurt: 0, haste: 0, lt: 0, born: .5, sc: 0, sh: 0 }; const K = (this.kept[id] || []).sort((a, b) => a[0] - b[0]).pop(); if (K) { u.lv = K[0]; u.paid = K[1]; } u.max = this.maxHp(u); u.hp = u.max; this.cover(u); const e = along(max(0, (u.pd || onPath(X, cy(r))) - 60)); u.face = aims(id) && u.dir % 2 === 0 ? 1 - u.dir : e[0] < X ? -1 : 1; this.pay(UNIT[id].cost); this.cool[id] = 1.2; this.coolM = { ...this.coolM, [id]: this.cool[id] }; this.units.push(u); this.tally(); if (sky) for (let i = 0; i < 5; i++) this.bit('feather', X, Yy - 20, -PI / 2 + (i - 2) * .6, 60, .9); this.fx('dustring', X, Yy - 3); this.fx('wave', X, Yy - 3, { p: 'gold' }); this.snd('put', .8); this.snd('a_' + id, .35); return u;
  }
  remove(u) { this.units = this.units.filter(a => a !== u); for (const m of this.mobs) if (m.blk === u) m.blk = 0; this.pets = this.pets.filter(b => b.u !== u); if (this.crime && this.crime.wu === u) { this.crime.wanted = 0; this.crime = 0; }; }
  maxHp(u) { return round((u.kit.hp || 150) * this.mod.hp * LV.hp[u.lv - 1]); }
  /** 방향을 돌린다. 돈도 시간도 들지 않는다 */
  face(u, d) { if (!aims(u.id) || u.dir === d) return 0; u.dir = d; this.cover(u); if (d % 2 === 0) u.face = 1 - d; this.snd('flip', .6); return 1; }
  /** 강화: 1레벨에서 5레벨까지 */
  lvUp(u) { if (u.lv >= LV.max) { if (!this.D.on || this.t - (u.upT || -9) < .5) return 0; u.lv = 1; u.max = this.maxHp(u); u.hp = u.max; u.paid = UNIT[u.id].cost; this.cover(u); this.snd('back', .7); return 1; } u.upT = this.t; const p = lvCost(u.id, u.lv); if (!this.has(p)) return 0; this.pay(p); u.paid += p; u.lv++; this.tally(); const m = this.maxHp(u); u.hp = min(m, u.hp + (m - u.max) + m * .25); u.max = m; this.cover(u); u.born = .5; this.fx('lvup', u.X, u.Y + 4); for (let i = 0; i < 6; i++) this.bit('stars', u.X, u.Y - 16, i / 6 * PI * 2, 70, .7); this.snd(u.lv >= LV.max ? 'lvmax' : 'lvup', .85, .96 + u.lv * .04); return 1; }
  back(u) { return floor(u.paid * .5); }
  sell(u) { this.gain(this.back(u)); this.remove(u); this.cool[u.id] = max(this.cool[u.id] || 0, this.reT(u.id) * .5); this.coolM = { ...this.coolM, [u.id]: this.cool[u.id] }; this.fx('poof', u.X, u.Y - 18); this.snd('back', .7); }
  upWal() { const c = WALLET[this.wal][2]; if (!c && this.D.on) { this.wal = 0; this.snd('back', .6); return 1; } if (!c || !this.has(c)) return 0; this.pay(c); this.wal++; this.snd('purse', .9); return 1; }
  // ---------- 웨이브 ----------
  call() { // 다음 웨이브를 부른다(미리 부르면 남은 시간만큼 코인)
    if (this.wave >= this.waves) return; const b = this.bonus(); if (b) { this.gain(b); this.num('+' + b, 'coin', this.ox, this.oy - 70); } if (this.wave && this.next > 0) this.rec.skip++; this.wave++; this.q = this.q.concat(waveOf(this, this.wave).map(e => ({ ...e, at: this.t + e.at, w: this.wave }))); this.q.sort((a, b) => a.at - b.at); this.next = this.period(); this.snd('wave0', .8); this.ev = { k: this.q.some(e => e.big === 2 && e.w === this.wave) ? 'boss' : this.q.some(e => e.big && e.w === this.wave) ? 'big' : 'wave', t: 0 };
  }
  /** 웨이브를 넘길 때 받는 코인: 버틴 만큼(뒤로 갈수록 많이) + 일찍 부르면 남은 초마다 2.5 */
  bonus() { return this.wave ? 20 + this.wave * 3 + (this.next > 1.5 ? round(min(REST, this.next) * 2.5) : 0) : 0; }
  /** 웨이브를 넘길 수 있는가: 이번 웨이브의 적이 모두 나온 뒤 */
  get skip() { return !this.over && this.wave < this.waves && (!this.q.length || !!this.D.on); }
  get clear() { return !this.q.length && !this.mobs.length; }
  /** 적이 남아 있어도 이만큼 지나면 다음 웨이브가 온다 */
  period() { return 44 + min(8, this.wave * .4); }
  /** 판이 얼마나 흘렀나: 첫 웨이브 0, 마지막 웨이브 1. 무한 모드는 15웨이브를 1로 본다 */
  x(w) { return (w - 1) / ((this.endless ? 15 : this.waves) - 1); }
  /** 스테이지가 갈수록, 웨이브가 갈수록 단단해진다 */
  scale(w) { const P = TUNE, x = min(1, this.x(w)); return P.hp * (this.endless ? P.end : P.step ** this.stage * this.tough) * (this.hard ? P.hard : 1) * (1 + (P.wave - 1) * x ** P.bend) * (this.endless && w > 15 ? P.c ** (w - 15) : 1); }
  spawn({ id, big, w }) {
    const D = MOBS[id], k = this.scale(w), m = { id, wv: w, big: big || 0, elite: big === 1, boss: big === 2, on: 1, d: max(0, GATE - (big === 2 ? 44 : big ? 24 : 0)), off: (random() - .5) * (big ? 0 : 20), hp: 0, v: this.pace * (big === 2 ? TUNE.bossv : D.v * (big ? .72 : 1)) * (.94 + random() * .12), atk: D.d * TUNE.atk * (1 + TUNE.ak * (w - 1)) * (1 + TUNE.as * (this.endless ? 7 : this.stage)) * (this.hard ? 1.2 : 1) * (big === 2 ? 5 : big ? 3 : 1), r: (big === 2 ? 34 : big ? 22 : 12) * MOBK, w: big === 2 ? 4 : big ? 2 : 1, fly: D.fly, air: D.fly && big !== 2 ? 1 : 0, ai: D.ai, top: (big === 2 ? 150 : big ? 76 : ({ sikppang: 36, sibong: 39 }[id] || 50)) * MOBK, face: 1, ph: random() * 6, st: 0, stun: 0, slow: 0, slowT: 0, mark: 0, burnT: 0, fl: 0, sq: 0, acd: .4, dc: 2 + random() * 4, seen: 0, arm: id === 'bongsin' ? 1.5 : id === 'kiwi' ? 4 : 0, X: -99, Y: -99, big0: big, t0: this.t }; m.mhp = m.hp = k * (big === 2 ? TUNE.boss : big ? (D.eh || D.hp) * TUNE.elite : D.hp); this.mobs.push(m); this.place(m); if (big) { this.snd('bigin', .7); this.shake(.25); }
  }
  place(m) { const [x, y] = along(m.d); m.key = this.key(floor((x - GX) / TW), floor((y - GY) / TH)); const a = along(m.d - 5), b = along(m.d + 5), dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1; m.X = x - dy / l * m.off; m.Y = y + dx / l * m.off * .8 + 8; if (abs(dx) > 1) m.face = sign(dx); }
  // ---------- 한 걸음 ----------
  step(dt) {
    if (this.over) { this.over += dt; this.vis(dt); return; } this.t += dt; const M = this.mod;
    if (this.wave && this.wave < this.waves) { this.next -= dt; if (this.next <= 0) this.call(); else if (this.clear && this.wave && this.next > REST) this.next = REST; }
    if (this.wave && this.clear && this.wcl !== this.wave && this.wave < this.waves) { this.wcl = this.wave; this.snd('clear', .5); }
    while (this.q.length && this.q[0].at <= this.t) this.spawn(this.q.shift()); if (this.wave) { this.coin = max(this.coin, min(WALLET[this.wal][1], this.coin + WALLET[this.wal][0] * M.coin * dt)); this.gauge = min(100, this.gauge + 1.25 * dt); if (this.D.cool) this.cool = {}; } // 첫 웨이브를 누르기 전에는 코인도 게이지도 멈춰 있다
    for (const k in this.cool) if (this.cool[k] > 0) this.cool[k] -= dt;
    this.ohm = this.units.filter(u => u.lv >= LV.uniq && ATK[u.id].every); this.moveMobs(dt); for (const u of [...this.units]) this.act(u, dt); this.heroStep(dt); this.fly(dt); this.extra(dt); this.vis(dt);
    this.mobs = this.mobs.filter(m => !m.dead); if (!this.over && this.wave >= this.waves && !this.q.length && !this.mobs.length) { this.over = .001; this.won = 1; this.snd('win', .9); }
  }
  moveMobs(dt) {
    for (const m of this.mobs) {
      if (m.dead) continue; m.fl = max(0, m.fl - dt); m.sq = max(0, m.sq - dt); m.kt = max(0, (m.kt || 0) - dt); m.red = max(0, (m.red || 0) - dt); m.lu = max(0, (m.lu || 0) - dt); if (m.frailT > 0) m.frailT -= dt; if (m.spot > 0) m.spot -= dt; if (m.gaze > 0) m.gaze -= dt; if (m.jail > 0 && (m.jail -= dt) <= 0) this.unjail(m); if (m.jcd > 0) m.jcd -= dt; if (m.stop2 > 0) m.stop2 -= dt; if (m.tox > 0) { m.et = (m.et || 0) + dt; if (m.et > .5) { m.et = 0; this.hurt(m, m.tox * m.toxD * .5, { dot: 1, u: m.toxU }); if (random() < .5) this.fx('dust', m.X + random() * 12 - 6, m.Y - m.top * .6, { p: 'tox' }); if (m.dead) continue; } } if (m.slowT > 0) m.slowT -= dt; else m.slow = 0; if (m.burnT > 0) { m.burnT -= dt; m.bt = (m.bt || 0) + dt; if (m.bt > .5) { m.bt = 0; this.hurt(m, m.burn * .5); if (m.dead) continue; } } if (m.stun > 0) { m.stun -= dt; continue; } if (this.D.stop) continue; if (m.eat > 0) { m.eat -= dt; m.cast = 0; continue; } m.ph += dt;
      if (m.back > 0 || m.charm > 0) { const ch = m.charm > 0; if (ch) m.charm -= dt; else m.back -= dt; this.release(m); m.cast = 0; m.d = max(GATE + 8, m.d - m.v * (ch ? 1.7 : 1.2) * dt); this.place(m); m.face = -m.face; if (ch) { m.cht = (m.cht || 0) - dt; if (m.cht <= 0) for (const o of this.mobs) if (o !== m && this.hit(o) && !(o.charm > 0) && this.dist(o, m) < 22 + o.r) { m.cht = .35; this.hurt(o, m.chK, { hit: 'pink', stun: .3, u: m.chU, a: atan2(o.Y - m.Y, o.X - m.X) }); this.bit('heart', o.X, o.Y - 24, -PI / 2, 50, .5); break; } } continue; }
      if (m.blk) { m.held = (m.held || 0) + dt; const u = m.blk, to = u.pd - 19 - (m.big ? 10 : (m.slot % 3) * 6); m.d += max(-60 * dt, min(60 * dt, to - m.d)); m.acd -= dt; m.cast = m.acd < .22 || m.acd > 1.05 && m.hitT > 0; m.hitT -= dt; if (m.acd <= 0) { m.acd = m.big ? 1.7 : 1.25; m.hitT = .2; m.lu = .26; m.la = atan2(u.Y - m.Y, u.X - m.X); if (m.big) { this.shake(.12); this.fx('wave', m.X, m.Y - 3, { p: 'rose' }); this.shown(o => { if (o !== u && this.dist(o, m) < 62) this.wound(o, m.atk * .4, m); }); } this.wound(u, m.atk * (1 + max(0, m.held - HOLD) * .1), m); this.snd('b_' + m.id, m.big ? 1.3 : 1, m.big === 2 ? .7 : m.big ? .84 : 1); } this.place(m); m.face = u.X < m.X ? -1 : 1; continue; }
      m.cast = 0; let v = m.v * (1 - max(m.slow, 0)); m.st = 0; if (m.ai === 'dash' && !m.big) { m.dc -= dt; if (m.dc < 0) { m.st = 2; v *= 2.6; if (m.dc < -.55) m.dc = 4 + random() * 3; } } else if (m.ai === 'slide') v *= min(1.8, 1 + m.ph * .06);
      if (m.big === 2) { m.rc = (m.rc ?? 7) - dt; if (m.rc < 0) { m.rc = 8; m.stop = 1.1; m.cast = 1; this.later(.55, () => { if (m.dead) return; this.fx('wave2', m.X, m.Y - 4, { p: MOBS[m.id].p || 'rose' }); this.fx('slam', m.X, m.Y); this.shake(.3); this.snd('boom', .7); this.shown(o => { if (this.dist(o, m) < 118) this.wound(o, m.atk * .5, m); }); }); } if (m.stop > 0) { m.stop -= dt; m.cast = 1; continue; } }
      const h = this.hero, near = !h.ko && (h.on || m.d > TOTAL - 70) && !m.air && this.dist(h, m) < 26 + m.r * .4; if (near) { m.acd -= dt; if (m.acd <= 0) { m.acd = 1.3; m.cast = 1; m.lu = .26; m.la = atan2(h.Y - m.Y, h.X - m.X); if (h.dash <= 0) this.wound(h, m.atk * .9, m); } v *= .45; m.face = h.X < m.X ? -1 : 1; }
      if (m.d < GATE + 16) v = max(v, 75); /* 화면 끝을 넘어올 때는 뛰어 들어온다 */ const d1 = m.d + v * dt; if (!m.air && (this.holes.length || this.baits.length)) this.traps(m, d1); if (!m.air) for (const u of this.decoys.length ? [...this.decoys, ...this.units] : this.units) if (u.pd && u.load + m.w <= u.block && m.d <= u.pd + 4 && d1 >= u.pd - 30) { m.blk = u; m.slot = u.load; u.load += m.w; m.acd = .35; break; } m.d = d1; this.place(m);
      if (m.d >= TOTAL - 8) { m.dead = 1; { const R = this.rec; R.leak++; if (m.big) R.big++; if (m.air) R.air++; } const b = round((m.big === 2 ? 1000 : m.big ? 260 : 45 + m.atk) * (this.hard ? 1.15 : 1)); if (!this.D.orb) this.hp = max(0, this.hp - b); this.ohurt = .5; this.shake(.35); this.pause(.05); this.flash = .25; this.fx('boom', this.ox, this.oy - 24); this.fx('wave2', this.ox, this.oy, { p: 'rose' }); this.num('-' + b, 'hurt', this.ox, this.oy - 78); this.snd('hurt', .8); if (this.hp <= 0) { this.over = .001; this.won = 0; this.snd('lose', .9); } }
    }
  }
  /** 길바닥의 쥐구멍과 치즈 */
  traps(m, d1) {
    for (const h of this.holes) if (h.n > 0 && m.d <= h.d && d1 >= h.d) { this.fx('poof', m.X, m.Y - 14); this.snd('poof', .5, .7); h.n -= m.big ? 2 : 1; if (m.big) { m.d = max(GATE + 8, m.d - (m.big === 2 ? 50 : 130)); m.stun = .5; } else { m.d = GATE + 8; m.slow = 0; } this.num('IN', 'crit', h.X, h.Y - 30); }
    for (const b of this.baits) if (b.n > 0 && !b.seen.has(m) && hypot(m.X - b.X, m.Y - b.Y) < 20) { b.seen.add(m); b.n--; m.eat = b.eat * (m.big === 2 ? .3 : m.big ? .6 : 1); this.as(b.u, () => this.hurt(m, b.dmg, { hit: 'gold' })); this.bit('stars', b.X, b.Y - 12, -PI / 2, 50, .5); }
  }
  /** 고유 스킬이 나갔다: 이름과 발밑의 빛 */
  bang(u) { u.at = .36; this.say(u); this.fx('rune', u.X, u.Y - 3, { p: ATK[u.id].pal }); this.snd('u_' + u.id, .9); }
  /** 조건을 따지지 않고 고유 스킬을 바로 쓴다(개발자 모드, 구경 무대). 조건이 있어야 나가는 스킬은 그 조건을 만들어 준다(attacks.js 의 cast) */
  cast(u) { const A = ATK[u.id], D = this.dev; if (u.lv < LV.uniq) { const p = u.paid, c = this.coin; this.coin = 1e9; while (u.lv < LV.uniq) this.lvUp(u); this.coin = c; u.paid = p; } u.sayT = 0; return this.as(u, () => { this.force = 1; const d = u.kit.dmg * this.pow(u), r = A.cast ? A.cast(this, u, d) : A.uniq?.(this, u, d); this.force = 0; if (r) this.bang(u); return r; }); }
  act(u, dt) {
    const A = ATK[u.id]; u.hurt = max(0, u.hurt - dt); u.kt = max(0, (u.kt || 0) - dt); u.at = max(0, u.at - dt); u.lt = max(0, u.lt - dt); u.born = max(0, u.born - dt); u.calm = (u.calm || 0) + dt; for (const k of ['haste', 'cheerT', 'queen', 'wake', 'sc', 'rage', 'giant', 'belly', 'share', 'critT', 'hot']) if (u[k] > 0) u[k] -= dt; if (u.pd && u.calm > 4) this.cure(u, u.max * .04 * dt); if (u.hot > 0 && (u.hc = (u.hc || 0) - dt) <= 0) { u.hc = .5; const p = this.src; this.src = u.hotU; this.cure(u, u.hotK * .5, 1); this.src = p; } this.src = u; A.tick?.(this, u, dt);
    if (A.uniq && u.lv >= LV.uniq && !(u.sc > 0)) { if (A.uniq(this, u, u.kit.dmg * this.pow(u))) { u.sc = UNIT[u.id].sc; this.bang(u); } else u.sc = .5; }
    const as = (u.lv >= LV.fast ? LV.as : 1) * (1 + (u.haste > 0 ? u.hasteK || .2 : 0)) * (u.combo ? 1 + u.combo * u.kit.v['연타마다 속도(%)'] / 100 : 1) * (A.fast?.(u) || 1); u.cd -= dt * as; if (u.cd > 0) { this.src = 0; return; }
    const t = this.first(u) || (A.aid?.(this, u) ? u : 0); if (!t || t !== u && A.skip?.(this, u, t)) { u.cd = .08; this.src = 0; return; } u.cd = u.kit.cd; u.n++; u.at = .36; u.la = t === u ? undefined : line(u.id) ? u.a : atan2(t.Y - u.Y, t.X - u.X); if (t !== u && abs(t.X - u.X) > 4 && !line(u.id)) u.face = t.X < u.X ? -1 : 1; let k = 1; if (u.promo > 0 && t !== u) { u.promo--; k += u.promoK; this.fx('hit', u.X, u.Y - 46, { p: 'pink' }); } const go = q => { const e = t === u || !t.dead ? t : this.first(u); if (e && this.units.includes(u)) { if (!(u.giant > 0)) this.snd('a_' + u.id, .6); A.go(this, u, e, u.kit.dmg * this.pow(u) * q); } if (this.ohm) for (const s of this.ohm) ATK[s.id].every(this, s); }; go(k); if (u.echo) { const e = u.echo; u.echo = 0; this.later(.2, () => { u.at = .36; this.fx('wave', u.X, u.Y - 4, { p: 'wine' }); go(k * e); }); } this.src = 0;
  }
  // ---------- 불러낸 것들 ----------
  extra(dt) {
    for (const q of this.toss_) { q.t += dt; if (q.t >= q.d) this.as(q.u, q.on); } this.toss_ = this.toss_.filter(q => q.t < q.d); for (const b of this.baits) b.life -= dt; this.baits = this.baits.filter(b => b.life > 0 && b.n > 0); for (const h of this.holes) { h.life -= dt; h.t += dt; } this.holes = this.holes.filter(h => h.life > 0 && h.n > 0); for (const d of [...this.decoys]) { d.t += dt; if (d.t > 14) this.snap(d); }
    for (const b of this.pets) { // 일벌: 가까운 적 둘레를 맴돌며 쏜다
      const u = b.u, V = u.kit.v; b.t += dt; b.cd -= dt; b.ph += dt * 3.4; let X, Yy, v = 150; if (b.dive) { const e = b.dive; if (e.dead) b.dive = 0; else { X = e.X; Yy = e.Y - e.top * .5; v = 430; if (hypot(X - b.X, Yy - b.Y) < 14) { this.as(u, () => this.hurt(e, b.dd, { hit: 'honey', ef: 'sting', big: 1 })); b.dive = 0; b.cd = .5; } } }
      if (!b.dive) { if (!b.e || b.e.dead || !this.hit(b.e) || !this.sees(u, b.e)) { const L = this.near(u, 0, 12); b.e = L.length ? L[b.k % L.length] : 0; } const e = b.e; if (e) { X = e.X + cos(b.ph + b.k * 2.1) * 26; Yy = e.Y - e.top * .55 + sin(b.ph * 1.3 + b.k) * 13; if (b.cd <= 0 && hypot(e.X - b.X, e.Y - 20 - b.Y) < 48) { b.cd = V['일벌 공격 간격(초)']; b.jab = .16; this.as(u, () => this.hurt(e, u.kit.dmg * this.pow(u), { hit: 'honey' })); } } else { const q = b.ph * .4 + b.k * 1.05; X = u.X + cos(q) * 34; Yy = u.Y - 26 + sin(q) * 17; } }
      const dx = X - b.X, dy = Yy - b.Y, l = hypot(dx, dy) || 1, s = min(l, v * dt * min(1, l / 14 + .15)); b.X += dx / l * s; b.Y += dy / l * s; if (abs(dx) > 3) b.f = dx < 0; b.jab = max(0, (b.jab || 0) - dt); }
    for (const q of this.runs) { // 길을 거꾸로 달리는 것들: 배, 펭귄, 공, 제초기, 물결
      const y0 = q.Y ?? 0, x0 = q.X; q.t = (q.t || 0) + dt; q.d -= q.v * dt; const o = { d: max(0, q.d), off: q.off || 0 }; this.place(o); q.X = o.X; q.Y = o.Y; if (x0 !== undefined && abs(o.X - x0) > .05) q.face = o.X < x0 ? -1 : 1; q.vert = x0 !== undefined && abs(o.X - x0) < .05 ? (o.Y < y0 ? -1 : 1) : 0; q.fxT = (q.fxT || 0) - dt; if (q.fxT <= 0) { q.fxT = { ship: .15, tide: .1, mower: .09 }[q.k] || .06; if (q.k === 'ship') { this.fx('wave', o.X, o.Y, { p: 'sea' }); this.chips('sea', o.X, o.Y - 6, o.Y + 6, -PI / 2, 4, 150); } else if (q.k === 'tide') { this.fx('splash', o.X + random() * 40 - 20, o.Y + random() * 16); this.chips('sor', o.X, o.Y - 30, o.Y + 6, -PI / 2, 4, 170); this.light(o.X, o.Y, 110, '#8fd0ff', .3); } else if (q.k === 'mower') { this.chips('grass', o.X, o.Y - 6, o.Y + 4, -PI / 2, 4, 170); this.fx('mow', o.X, o.Y + 4); for (const z of this.zones) if (z.f === 'grass' && hypot(z.X - o.X, z.Y - o.Y) < 34) { z.t = max(z.t, z.life - .12); this.chips('grass', z.X, z.Y - 6, z.Y + 4, -PI / 2, 1, 120); } } else this.fx('dust', o.X, o.Y, { p: q.k === 'peng' ? 'ice' : 'grass', s: .8 }); }
      this.as(q.u, () => this.circle(o.X, o.Y, q.r, e => { if (q.seen.has(e)) return; q.seen.add(e); if (e.air) return; this.hurt(e, q.dmg, { hit: q.hit, stun: q.stun, push: q.push, big: 1 }); if (q.carry && !e.dead) { this.release(e); (q.load ||= []).push([e, q.carry * (e.big === 2 ? .25 : e.big ? .5 : 1)]); } }));
      for (const L of q.load || []) { const e = L[0]; if (e.dead || L[1] <= 0) continue; const s = min(L[1], q.v * dt); L[1] -= s; e.d = max(GATE + 8, e.d - s); e.stun = max(e.stun, .12); this.place(e); } }
    for (const q of this.runs) if (q.d <= (q.to || 0) && q.k === 'ball') this.fx('puff', q.X, q.Y - 10, { p: 'grass' }); this.runs = this.runs.filter(q => q.d > (q.to || 0));
  }
  // ---------- 고봉 ----------
  goat(X, Yy, a, k = 1) { const id = GOATS[this.hero.n++ % 4], [g, p] = HERO.goat[id]; this.snd('g_' + id, this.hero.on ? 1 : .8); this.goats.push({ id, X, Y: Yy, vx: cos(a) * 330, vy: sin(a) * 330 / Y, t: 0, life: .62, r: id === 'yeomdung' ? 26 : 19, dmg: HERO.dmg * g * k * (this.hero.cheerT > 0 ? 1 + this.hero.cheer : 1) * this.mod.hero * this.mod.atk * (1 + this.wave * .05), push: p, stun: id === 'yeombong' ? .6 : 0, seen: new Set(), face: cos(a) < 0 ? -1 : 1 }); }
  /** 염소 대행진: 덩어리에서 문까지 길을 거슬러 달린다 */
  march() { if (this.gauge < 100 && !this.D.free || this.over) return 0; this.gauge = 0; this.rec.mar++; this.big = 2.6; this.snd('goats', 1); this.shake(.4); for (let i = 0; i < 12; i++) this.later(i * .11, () => { const id = GOATS[i % 4]; this.goats.push({ id, back: 1, d: TOTAL, off: (i % 3 - 1) * 12, t: 0, life: 9, r: 26, dmg: HERO.march[0] * this.mod.hero * HERO.goat[id][0], pct: HERO.march[1] * (1 + (this.mod.hero - 1) * .5), push: 22, stun: .5, seen: new Set(), X: this.ox, Y: this.oy, face: -1 }); }); return 1; }
  control(on) { const h = this.hero; if (h.ko) return; h.on = on ?? !h.on; this.snd(h.on ? 'ok' : 'back', .6); }
  heroStep(dt) {
    const h = this.hero, I = this.in || {}; h.hurt = max(0, h.hurt - dt); h.kt = max(0, (h.kt || 0) - dt); h.calm = (h.calm || 0) + dt; h.at = max(0, h.at - dt); h.cd -= dt; h.dcd -= dt; if (h.cheerT > 0) h.cheerT -= dt; this.big = max(0, this.big - dt); if (h.ko > 0) { h.ko -= dt; if (h.ko <= 0) { h.ko = 0; h.hp = h.max; [h.X, h.Y] = this.home; this.fx('lvup', h.X, h.Y + 4); this.snd('rise', .9); } return; } if (h.hp <= 0) { h.ko = 12; h.on = 0; this.fx('poof', h.X, h.Y - 18); this.fx('dustring', h.X, h.Y - 2); this.snd('down', 1); return; }
    let mx = 0, my = 0; if (h.on) { mx = (I.r || 0) - (I.l || 0); my = (I.d || 0) - (I.u || 0); } else { const dx = this.home[0] - h.X, dy = this.home[1] - h.Y, l = hypot(dx, dy); if (l > 4) { mx = dx / l; my = dy / l; } else h.face = h.at > 0 ? h.face : along(TOTAL - 34)[0] < h.X ? -1 : 1; this.cure(h, h.max * .045 * dt); } if (h.on && h.calm > 4) this.cure(h, h.max * .02 * dt); const l = hypot(mx, my) || 1; mx /= l; my /= l;
    if (h.on && I.dash && h.dcd <= 0 && (mx || my)) { h.dash = .2; h.dcd = 1.3; h.dx = mx; h.dy = my; this.snd('dash', .7); } I.dash = 0; let v = HERO.v * (h.on ? 1 : 1.9); if (h.dash > 0) { h.dash -= dt; mx = h.dx; my = h.dy; v = 460; if (random() < .7) this.fx('dust', h.X, h.Y, { p: 'earth' }); }
    h.mv = mx || my ? 1 : 0; if (h.mv) { h.X = max(14, min(946, h.X + mx * v * dt)); h.Y = max(this.map === 'yard' ? 92 : 146, min(446, h.Y + my * v * dt / 1.08)); h.walk += v * dt / 1.5; if (mx && h.at <= 0) h.face = mx < 0 ? -1 : 1; }
    if (h.on) { if (I.fire && h.cd <= 0) { h.cd = .5; h.at = .36; const a = atan2((I.y - h.Y + 8) * Y, I.x - h.X); h.face = I.x < h.X ? -1 : 1; this.goat(h.X, h.Y, a, .8); } } else if (h.cd <= 0) { const t = this.first(h, HERO.r); if (t) { h.cd = HERO.cd; h.at = .36; h.face = t.X < h.X ? -1 : 1; this.goat(h.X, h.Y, atan2((t.Y - h.Y) * Y, t.X - h.X)); } }
  }
  fly(dt) {
    for (const g of this.goats) { g.t += dt; if (g.back) { g.d -= 400 * dt; if (g.d < 0) { g.t = 99; continue; } const m = { d: g.d, off: g.off }; this.place(m); g.face = m.X < g.X - .05 ? -1 : m.X > g.X + .05 ? 1 : g.face; g.X = m.X; g.Y = m.Y; } else { g.X += g.vx * dt; g.Y += g.vy * dt; } this.circle(g.X, g.Y, g.r, e => { if (e.air || g.seen.has(e)) return; g.seen.add(e); this.hurt(e, g.dmg + (g.pct ? e.mhp * g.pct * (e.big ? HERO.march[e.big + 1] : 1) : 0), { hit: 'wood', push: g.push, stun: g.stun, big: g.back, a: g.back ? (g.face < 0 ? PI : 0) : atan2(g.vy, g.vx), hero: !g.back && this.hero.on, goat: 1 }); for (const u of this.units) if (u.lv >= LV.uniq && ATK[u.id].goat && !e.dead) this.as(u, () => ATK[u.id].goat(this, u, e, UNIT[u.id].dmg * this.pow(u))); }); g.du = (g.du || 0) + dt; if (g.du > .09) { g.du = 0; this.fx('dust', g.X - g.face * 10, g.Y, { p: 'earth' }); } } this.goats = this.goats.filter(g => g.t < g.life);
    for (const s of this.shots) { s.t0 += dt; if (s.trail && (s.tt = (s.tt || 0) - dt) <= 0) { s.tt = .03; this.dots(s.trail, s.X, s.Y, s.a ?? s.r); } if (s.t) { const e = s.t; if (!e.dead) { s.tx = e.X; s.ty = e.Y - e.top * .45; } else if (s.tx === undefined) { s.gone = 1; continue; } const dx = s.tx - s.X, dy = s.ty - s.Y, l = hypot(dx, dy), v = s.v * dt; s.r = atan2(dy, dx); if (l <= v + 5) { s.gone = 1; if (s.ghost) continue; if (!e.dead) this.as(s.u, () => { if (s.dmg) this.hurt(e, s.dmg, s); if (s.snd) this.snd(s.snd, .6); if (!e.dead) s.on?.(e); }); else if (!s.ghost) this.fx('hit', s.X, s.Y, { p: s.hit }); } else { s.X += dx / l * v; s.Y += dy / l * v; if (s.wob) { s.X += sin(s.t0 * 18 + s.sX) * 50 * dt; s.Y += cos(s.t0 * 14 + s.sY) * 40 * dt; } } } else { const back = s.back && s.t0 > s.life * .5; if (back) { const u = s.back; s.a = atan2(u.Y - 12 - s.Y, u.X - s.X); if (!s.b2) { s.b2 = 1; s.seen.clear(); s.dmg *= s.bk || 1; } if (hypot(u.X - s.X, u.Y - 12 - s.Y) < 14) s.gone = 1; } if (s.leg && (s.nb || 0) < s.bounce && s.t0 > s.leg * ((s.nb || 0) + 1)) { s.nb = (s.nb || 0) + 1; s.a += PI; s.seen.clear(); this.fx('wave', s.X, s.Y, { p: s.hit }); s.s *= s.grow; s.rr *= s.grow; s.dmg *= s.grow; } s.r = s.a; s.X += cos(s.a) * s.v * dt; s.Y += sin(s.a) * s.v * dt; this.circle(s.X, s.Y, s.rr, e => { if (s.seen.has(e)) return; s.seen.add(e); this.as(s.u, () => { this.hurt(e, s.dmg, s); if (s.snd) this.snd(s.snd, .5); s.on?.(e); }); }); if (s.t0 > s.life) s.gone = 1; } } this.shots = this.shots.filter(s => !s.gone);
    for (const z of this.zones) { z.t += dt; z.k -= dt; if (z.k <= 0) { z.k = z.every; this.circle(z.X, z.Y, z.r, e => { if (z.on) return this.as(z.u, () => z.on(e, z)); if (z.frail) this.frail(e, z.frail, z.every + .15); this.hurt(e, z.dmg, { slow: [z.slow, z.every + .15], u: z.u, dot: 1 }); }); } if (z.t >= z.life) z.end?.(z); } this.zones = this.zones.filter(z => z.t < z.life); for (const d of this.drops) { d.t += dt; if (d.t >= d.d) this.as(d.u, d.on); } this.drops = this.drops.filter(d => d.t < d.d); const L = this.lat; this.lat = []; for (const l of L) { l.d -= dt; if (l.d <= 0) this.as(l.u, l.f); else this.lat.push(l); }
  }
  /** 코어의 길: 튀어나와 두 번 튀고, 잠깐 반짝이다가, 화면 위의 표시(sack)로 날아간다 */
  pickup(dt) { for (const q of this.loot) { const was = q.t, t = q.t += dt; if (was < .384 && t >= .384 || was < .62 && t >= .62) this.snd('clink', t < .5 ? .7 : .45); if (t < .62) { const u = t / .62, [a, h] = u < .62 ? [u / .62, 46] : [(u - .62) / .38, 12]; q.x = q.X0 + (q.X - q.X0) * u; q.y = (u < .62 ? q.Y0 + (q.Y - q.Y0) * a * a : q.Y) - 4 * h * a * (1 - a); } else if (t < 1.25) { q.x = q.X; q.y = q.Y; } else { const u = min(1, (t - 1.25) / .55), e = u * u * (2.2 - 1.2 * u), [sx, sy] = this.sack || [790, 24]; q.x = q.X + (sx - q.X) * e; q.y = q.Y + (sy - q.Y) * e - sin(u * PI) * 34; if (u >= 1) { q.t = 99; this.got++; this.snd('sweet', .7); } } } this.loot = this.loot.filter(q => q.t < 90); }
  vis(dt) { this.pickup(dt); this.dusk = max(0, this.dusk - dt); for (const r of this.ups) r.t += dt; this.ups = this.ups.filter(r => r.t < 1.1); for (const s of this.says) s.t += dt; this.says = this.says.filter(s => s.t < 1.5); for (const f of this.fxs) f.t += dt; this.fxs = this.fxs.filter(f => f.t < f.d); for (const n of this.nums) n.t += dt; this.nums = this.nums.filter(n => n.t < (n.k === 'coin' ? .95 : .62)); for (const l of this.lts) l.t += dt; this.lts = this.lts.filter(l => l.t < l.d); for (const b of this.beams) b.t += dt; this.beams = this.beams.filter(b => b.t < .32); for (const b of this.bits) { b.t += dt; b.X += b.vx * dt; b.Y += b.vy * dt; b.vy += (b.gy ? 520 : 260) * dt; if (b.gy && b.Y > b.gy && b.vy > 0) { b.Y = b.gy; b.vy *= -.34; b.vx *= .5; } } this.bits = this.bits.filter(b => b.t < b.life); this.trauma = max(0, this.trauma - dt * 1.8); this.flash = max(0, this.flash - dt); this.ohurt = max(0, this.ohurt - dt); this.hhurt = max(0, this.hhurt - dt); if (this.ev) { this.ev.t += dt; if (this.ev.t > 2.4) this.ev = 0; } }
}
