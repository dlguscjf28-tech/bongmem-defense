// 첫 화면: 봉멤 열 명 남짓과 적 열 마리 남짓이 맞붙는 장면. 여섯 가지 구도 가운데 하나가 무작위로 뜨고(바로 앞 장면은 피한다), 사람도 그때그때 다르게 나온다.
//   1 정면충돌(맑은 낮) 2 포위(노을) 3 공중전(높은 하늘) 4 우두머리 토벌(달밤) 5 추격전(이른 아침) 6 일대일(비바람)
// 640×360 도트 화판을 화면에 꽉 차게 키운다(1920×1080 에서 도트 하나가 3픽셀). 지도는 assets/title/bg.png, 사람·적·효과는 게임에서 쓰는 그림 그대로다. 주소 뒤에 ?t=1~6 을 붙이면 그 장면만 나온다.
import { BG } from './art/pack.js';
import { bigSet } from './art/mobs.js';
import { heroSet } from './art/heroes.js';
import { goatSet, GOATS } from './art/goats.js';
import { CP, PALS } from './data.js';
import { W, H, HZ, cv, dith, hx, mix, paint, strip, flat, eff, drop, glow, rays, land, clip, loop } from './titlekit.js';
const { sin, cos, PI, hypot, floor, round, min, max, abs, random, sign } = Math, T2 = PI * 2, rnd = v => (random() - .5) * 2 * v, pick = L => L[floor(random() * L.length)], lerp = (a, b, k) => a + (b - a) * k;
const mixL = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k;

// ---------- 누가 나오나 ----------
const AIR = ['mikaela', 'mikaelin', 'bia', 'qupi'], MEL = ['gangja', 'gaho', 'haetnyang', 'hazel', 'tesmer', 'ihyeong', 'pakkang', 'yeool', 'luciel', 'nezumi', 'kano', ...GOATS], RNG = ['cecilia', 'gekos', 'haesoo', 'anna', 'omae', 'temur', 'bongsik', 'shopshop', 'heiyo', 'sora', 'myoyeon', 'harua', 'haeparin', 'rir', 'songpan', 'reuni'];
/** 제자리에서 달리는 그림이 없는 봉멤은 추격전에 나오지 않는다 */
const still = id => !GOATS.includes(id) && !heroSet(id).walk;
const FM = ['bongsin', 'neugeu', 'sikppang', 'sibong', 'josu', 'mikki', 'kiwi', 'ppanyang', 'sodung', 'akbo', 'multteok'], FA = ['rijel', 'haepari', 'nalgae', 'ilbeol'];
// 공격 방식. m 달려들어 치기 / r 쏘기 / b 광선 / c 상대 발밑에 터뜨리기 / s 둘레로 퍼뜨리기. [방식, 효과, 색(없으면 그 사람 색), 던지는 것]
const HOW = {
  gobong: ['m', 'slash'], gangja: ['m', 'ink'], gaho: ['m', 'slash'], haetnyang: ['m', 'claw'], hazel: ['m', 'stab', , 'petal'], tesmer: ['m', 'cut'], ihyeong: ['m', 'bite'], pakkang: ['m', 'hitb'], yeool: ['m', 'slash'], luciel: ['m', 'slash'], nezumi: ['m', 'bite'], kano: ['m', 'cut'], yeomsik: ['m', 'hitb', 'wood'], yeomdung: ['m', 'hitb', 'wood'], yeomgal: ['m', 'hitb', 'wood'], yeombong: ['m', 'hitb', 'wood'],
  cecilia: ['r', 'hit', , 'jewel'], anna: ['r', 'hit', , 'knife'], bongsik: ['r', 'hit', , 'coin'], qupi: ['r', 'hit', , 'arrow'], mikaelin: ['r', 'hitb', , 'chess'], bia: ['r', 'hit', , 'bee'], harua: ['r', 'hitb', , 'star'], reuni: ['r', 'hitb', , 'ball'], omae: ['r', 'ring', , 'note'], rir: ['r', 'hit', , 'orb1'], gekos: ['b', 'hit'], haeparin: ['b', 'hitb'], myoyeon: ['b', 'booms'], sora: ['b', 'hit'],
  mikaela: ['c', 'pillar'], haesoo: ['c', 'splash'], temur: ['c', 'vortex'], songpan: ['c', 'gavel', , 'gavel'], heiyo: ['c', 'nam'], shopshop: ['s', 'rune'],
  bongsin: ['m', 'hit', 'dark'], neugeu: ['m', 'slash', 'violet'], sikppang: ['m', 'cut', 'hit'], sibong: ['m', 'stab', 'gold'], josu: ['m', 'claw', 'wood'], mikki: ['m', 'slash', 'rose'], kiwi: ['m', 'hitb', 'grass'], ppanyang: ['m', 'claw', 'orange'], sodung: ['c', 'booms', 'sor'], akbo: ['r', 'hit', 'rose', 'enote'], multteok: ['c', 'splash', 'sea'], rijel: ['r', 'hit', 'ice', 'orb1'], haepari: ['c', 'bolt', 'jel'], nalgae: ['r', 'hit', 'gold', 'feather'], ilbeol: ['m', 'stab', 'honey'],
};
// ---------- 여섯 장면. 자리 [발끝 x, 발끝 y, 종류, 높이, 보는 쪽]. 종류 G 고봉 m 가까이 r 멀리 a 나는 봉멤 / 적은 1 기본 2 정예, 뒤에 f 가 붙으면 나는 적 ----------
const SC = [
  { // 1 맑은 낮. 두 무리가 쐐기꼴로 부딪친다
    land: { sky: ['#4a90d2', '#559cd8', '#64aede', '#78c4e4', '#92d8ea', '#b4e6ee', '#dcf4ee'], cl: ['#fbf6ec', '#bcdce2'], lit: [250, 250, '#d8f07a', .5, 330], dark: .34 }, g: { mul: '#ffffff', rim: '#fff6d2', rx: -1, ry: -1, rk: .42 }, sh: ['#2c6a35', .5, .55, -.1], glow: .34, sun: [-30, -60, '#fff3b8', .16, [[.34, .05], [.52, .035], [.68, .06], [.86, .03], [1.02, .045]]], cloud: 1, wx: 'leaf', rate: .3, reach: 210,
    us: [[258, 304, 'G'], [214, 266, 'm'], [206, 344, 'm'], [160, 300, 'r'], [152, 250, 'm'], [140, 352, 'r'], [104, 276, 'r'], [84, 330, 'r'], [182, 268, 'a', 78], [92, 262, 'a', 60]],
    foe: [[384, 306, 2], [430, 262, 1], [436, 346, 1], [488, 312, 2], [486, 252, 1], [508, 354, 1], [548, 284, 1], [572, 336, 2], [448, 268, '1f', 82], [558, 266, '2f', 74]],
    beat: 6.4, go(B) { const [a, b] = [B.us[0], B.foe[0]]; B.clash(a, b, 322, 306, 'gold'); },
  },
  { // 2 노을. 한가운데 등을 맞댄 봉멤을 적이 양쪽에서 죈다
    land: { sky: ['#4a3a72', '#7d4b80', '#b85f78', '#e2805f', '#f6a958', '#ffd27a', '#ffe9a6'], cl: ['#ffd9a0', '#d9788a'], mul: '#e8b08e', fog: ['#e88a6a', .5], lit: [96, 236, '#ffc060', .62, 300], dark: .5, win: '#ffe28a', sun: (x, y) => { const d = hypot(x - 168, y - 176); return d < 33 ? hx('#fffbe0') : d < 38 ? hx('#fff0ac') : d < 62 && dith(x, y) < (62 - d) / 26 ? hx('#ffe08c') : 0; } },
    g: { mul: '#f2cdb4', rim: '#ffd884', rx: -1, ry: 0, rk: .6 }, sh: ['#4a2340', .52, 1.15, .24], glow: .5, sun: [168, 176, '#ffc468', .2, [[-.5, .05], [-.2, .035], [.12, .05], [.42, .04], [.74, .05], [1.1, .04], [-.95, .05], [-1.6, .05], [-2.4, .06]]], wx: 'ember', rate: .27, reach: 190,
    us: [[366, 326, 'G', 0, 1], [414, 300, 'm', 0, 1], [420, 352, 'm', 0, 1], [386, 264, 'r', 0, 1], [338, 288, 'r', 0, 1], [288, 324, 'm', 0, -1], [240, 300, 'm', 0, -1], [230, 352, 'm', 0, -1], [262, 262, 'r', 0, -1], [318, 254, 'a', 62, 1]],
    foe: [[154, 286, 1, 0, 1], [148, 344, 2, 0, 1], [92, 310, 1, 0, 1], [94, 262, 1, 0, 1], [40, 344, 2, 0, 1], [500, 328, 2, 0, -1], [466, 262, 1, 0, -1], [566, 296, 1, 0, -1], [604, 348, 1, 0, -1], [556, 262, '2f', 72, -1]],
    beat: 7, go(B) { B.burst(B.us[0], 'orange', 150); },
  },
  { // 3 높은 하늘. 날개들이 위에서 맞붙고 땅에서는 위로 쏘아 올린다
    land: { sky: ['#2f6fc4', '#3f86d6', '#58a0e4', '#7cc0ee', '#a6dcf2', '#d8f2f0', '#fdf6da'], cl: ['#ffffff', '#c4e2f2'], mul: '#fbfff0', lit: [470, 300, '#e6f58a', .5, 330], dark: .3, dy: 72, sun: (x, y) => { const d = hypot(x - 566, y - 62); return d < 24 ? hx('#fffdf0') : d < 28 ? hx('#fff2b0') : d < 60 && dith(x, y) < (60 - d) / 36 ? hx('#f4f6d8') : 0; } },
    g: { mul: '#ffffff', rim: '#fff8d8', rx: 1, ry: -1, rk: .5 }, sh: ['#2c6a35', .44, -.5, -.1], glow: .4, sun: [566, 62, '#fff6cc', .24, [[2.0, .05], [2.28, .035], [2.52, .055], [2.78, .03], [3.0, .05], [1.66, .05], [1.3, .04]]], drift: 1, wx: 'feather', rate: .24, reach: 400, air: 1,
    us: [[206, 318, 'a', 120], [118, 316, 'a', 164], [92, 318, 'a', 74], [250, 318, 'a', 48], [186, 350, 'G'], [32, 352, 'r'], [72, 332, 'r'], [116, 354, 'r'], [150, 326, 'r'], [226, 334, 'r']],
    foe: [[424, 318, '2f', 128], [508, 316, '1f', 176], [486, 318, '1f', 82], [566, 318, '2f', 138], [398, 318, '1f', 50], [580, 318, '1f', 62], [440, 346, 1], [500, 334, 2], [556, 354, 1], [610, 340, 1]],
    beat: 6.6, go(B) { const L = B.us.filter(u => u.fly); for (let i = 0; i < 3; i++) B.later(i * .22, () => { const t = B.foe[i]; if (t) B.pillar(t, i ? 'pink' : 'holy'); }); if (L[0]) B.say(L[0]); },
  },
  { // 4 달밤. 달을 등진 10봉신을 봉멤이 둘러싼다
    land: { sky: ['#0b1030', '#101a44', '#172a5e', '#21407a', '#315a92', '#4a7aa8'], cl: ['#6f8fc0', '#36508a'], mul: '#5470b0', fog: ['#2f4f88', .55], lit: [320, 262, '#a8c8f0', .5, 250], dark: .55, win: '#ffd257', sun: (x, y) => { const d = hypot(x - 320, y - 166), q = hypot(x - 306, y - 136), e = hypot(x - 330, y - 158), f = hypot(x - 306, y - 190); return d < 66 ? hx(q < 9 || e < 13 || f < 6 || hypot(x - 338, y - 128) < 5 || hypot(x - 276, y - 158) < 6 ? '#d3dcee' : x + y > 540 ? '#dfe6f2' : '#f8f5e2') : d < 69 ? hx('#c3d2ea') : d < 112 && dith(x, y) < (112 - d) / 58 ? hx('#3a5f96') : (x * 7919 + y * 104729) % 977 < 1.2 && y < 150 ? hx((x + y) % 3 ? '#a9c2ea' : '#ffffff') : 0; } },
    g: { mul: '#a9b6e0', rim: '#dcecff', rx: 0, ry: -1, rk: .62 }, sh: ['#070b24', .6, 0, .5], glow: .75, sun: [320, 166, '#9fc0f0', .12, [[1.2, .07], [1.57, .09], [1.94, .07], [.8, .06], [2.34, .06]]], wx: 'fly', rate: .28, reach: 230,
    us: [[212, 324, 'G', 0, 1], [172, 284, 'm', 0, 1], [124, 318, 'r', 0, 1], [160, 354, 'm', 0, 1], [76, 290, 'r', 0, 1], [112, 266, 'a', 66, 1], [444, 328, 'm', 0, -1], [496, 292, 'r', 0, -1], [494, 354, 'm', 0, -1], [544, 268, 'a', 68, -1]],
    foe: [[322, 300, 'B', 0, -1], [258, 272, 1, 0, -1], [386, 268, 1, 0, 1], [276, 326, 1, 0, -1], [366, 326, 2, 0, 1], [552, 330, 1, 0, -1], [44, 344, 1, 0, 1], [598, 306, 2, 0, -1], [420, 262, '1f', 74, 1], [216, 256, '1f', 76, -1]],
    beat: 7.2, go(B) { B.stomp(B.foe[0]); },
  },
  { // 5 이른 아침. 달아나는 적을 봉멤이 길 위에서 뒤쫓는다. 땅이 뒤로 흐른다
    land: { sky: ['#6a7fd0', '#8f8fdc', '#b79fe0', '#e0b0d8', '#f8c4c4', '#ffdcb8', '#fff1c8'], cl: ['#fff4ea', '#e8b4d0'], mul: '#f6ecdc', fog: ['#f0b8cc', .46], dark: 0, only: 1, win: '#ffe9a0', sun: (x, y) => { const d = hypot(x - 262, y - 140); return d < 30 ? hx('#fffdee') : d < 34 ? hx('#fff0bc') : d < 66 && dith(x, y) < (66 - d) / 34 ? hx('#ffe9c4') : 0; } },
    g: { mul: '#fff2ea', rim: '#ffeeb0', rx: 0, ry: -1, rk: .55 }, sh: ['#3f5a3c', .46, .5, .34], glow: .34, sun: [262, 140, '#ffe6a8', .2, [[.12, .04], [.4, .05], [.72, .045], [1.05, .055], [1.4, .05], [1.78, .045], [2.12, .055], [2.5, .045], [2.86, .05]]], run: 1, wx: 'wind', rate: .26, reach: 260,
    us: [[258, 312, 'G', 0, 1], [204, 276, 'm', 0, 1], [196, 338, 'm', 0, 1], [148, 304, 'r', 0, 1], [138, 350, 'm', 0, 1], [138, 258, 'r', 0, 1], [86, 284, 'm', 0, 1], [78, 334, 'r', 0, 1], [186, 264, 'a', 86, 1], [84, 262, 'a', 76, 1]],
    foe: [[388, 316, 2, 0, 1], [430, 272, 1, 0, 1], [440, 346, 1, 0, 1], [488, 306, 1, 0, 1], [484, 256, 1, 0, 1], [548, 338, 2, 0, 1], [540, 276, 1, 0, 1], [602, 310, 1, 0, 1], [452, 262, '1f', 84, 1], [572, 262, '2f', 80, 1]],
    beat: 6, go(B) { B.leap(B.us[0], B.foe[0], 'gold'); },
  },
  { // 6 비바람. 고봉과 정예 느그봉신의 일대일을 모두가 지켜본다
    land: { sky: ['#1c2230', '#252e3e', '#303c4e', '#3d4d5e', '#4f6470', '#6a8288'], cl: ['#6d7f8c', '#3a4856'], mul: '#7e96a0', fog: ['#5f7a84', .6], lit: [322, 304, '#a8c8b8', .4, 190], dark: .62, win: '#ffcf6a' },
    g: { mul: '#bccad6', rim: '#e4f6ff', rx: 0, ry: -1, rk: .5 }, sh: ['#141c26', .5, .1, .16], glow: .62, wx: 'rain', rate: .95, reach: 0, duel: 1,
    us: [[248, 318, 'G', 0, 1], [40, 270, 's'], [86, 254, 's'], [130, 272, 's'], [174, 254, 's'], [30, 318, 's'], [78, 306, 's'], [36, 356, 's'], [92, 352, 's'], [150, 344, 's']],
    foe: [[394, 320, 'N', 0, -1], [600, 270, 1], [552, 254, 1], [508, 272, 1], [462, 254, 1], [610, 316, 2], [556, 308, 1], [604, 356, 1], [546, 354, 1], [492, 344, 1]],
    beat: 9.5, go(B) { B.duel(); },
  },
];
const LAST = 'bongdd-title', memo = v => { try { if (v === undefined) return +(sessionStorage.getItem(LAST) ?? -1); sessionStorage.setItem(LAST, v); } catch { return -1; } };
const only = () => { const n = +new URLSearchParams(location.search).get('t'); return n >= 1 && n <= SC.length ? n - 1 : -1; };
/** 이번에 나올 장면: 바로 앞에 나온 것만 빼고 고르게 */
const choose = () => { const o = only(); if (o >= 0) return o; const l = memo(), n = pick(SC.map((_, i) => i).filter(i => i !== l)); memo(n); return n; };

/** 자리마다 사람을 앉힌다. 고봉은 늘 나온다 */
const cast = c => {
  const ok = id => !c.run || !still(id), a = mixL(AIR.filter(ok)), m = mixL(MEL.filter(ok)), r = mixL(RNG.filter(ok)), used = new Set(['gobong']), take = L => { let id; while (L.length) { id = L.pop(); if (!used.has(id)) { used.add(id); return id; } } return take([...MEL, ...RNG].filter(q => ok(q) && !used.has(q))); }; let goats = 0;
  const go = L => { let id = take(L); if (GOATS.includes(id) && ++goats > 1) id = take(mixL(MEL.filter(q => ok(q) && !GOATS.includes(q) && !used.has(q)))); return id; };
  const us = c.us.map(([x, y, k, z = 0, d = 1]) => ({ id: k === 'G' ? 'gobong' : k === 'a' ? take(a) : k === 'r' ? take(r) : k === 's' ? pick([1, 0]) ? go(m) : take(r) : go(m), L: 1, x, y, z, d, fly: k === 'a' }));
  const g = mixL(FM), f = mixL(FA), n = new Set(c.duel ? ['neugeu'] : []), one = L => { let id; do id = L.pop() || pick(FM); while (n.has(id) && n.size < FM.length); n.add(id); return id; };
  const foe = c.foe.map(([x, y, k, z = 0, d = -1]) => { const s = String(k), air = s.endsWith('f'), q = s[0] === 'B' ? 2 : s[0] === 'N' || s[0] === '2' ? 1 : 0; if (air && !f.length) f.push(...mixL(FA)); return { id: s[0] === 'B' ? 'bongsin' : s[0] === 'N' ? 'neugeu' : air ? f.pop() : one(g), k: q, L: 0, x, y, z, d, fly: air }; });
  return { us, foe };
};
/** 한 장면의 그림을 모두 만드는 일감. 다음 장면을 미리 만들 때는 한 화면에 하나씩만 해서 멈칫거리지 않게 한다 */
const plan = i => {
  const c = SC[i], P = { i, c, K: {}, ...cast(c) }, J = [], img = BG.title[0];
  J.push(() => { const L = land(img, c.land); P.bg = L.bg; P.land = L.land; });
  if (c.sun) J.push(() => { P.r1 = rays(c.sun[0], c.sun[1], c.sun[4].filter((_, i) => i % 2 === 0), c.sun[2]); }, () => { P.r2 = rays(c.sun[0], c.sun[1], c.sun[4].filter((_, i) => i % 2), c.sun[2]); });
  if (c.cloud) J.push(() => { P.cl = [0, 1, 2].map(k => paint(230, 54, (x, y) => { let v = 0; for (let q = 0; q < 6; q++) v = max(v, 1 - hypot((x - 38 - q * 31) / (30 + (q * 7 + k * 5) % 13), (y - 27 - sin(q * 2.1 + k) * 9) / (13 + (q * 5 + k * 3) % 8))); return v > .16 + dith(x, y) * .16 ? hx('#1f5a34') : 0; })); });
  if (c.drift) J.push(() => { P.dr = clip(P.bg, 100, 94, 184, 66, q => (q[0] === 255 && q[1] === 255) || (q[0] === 196 && q[2] === 242)); });
  if (c.run) J.push(() => ground(P));
  J.push(() => { const m = hx(c.land.mul || '#ffffff'); P.tuft = clip(img, 574, 326, 66, 34, q => q[0] * .3 + q[1] * .6 + q[2] * .1 < 92, () => [0, 1, 2].map(i => round([22, 58, 46][i] * m[i] / 255))); });
  for (const o of [...P.us, ...P.foe]) J.push(() => { const S = o.L ? GOATS.includes(o.id) ? goatSet(o.id) : heroSet(o.id) : bigSet(o.id, o.k), n = (a, L) => { if (L?.length) P.K[o.id + (o.k || 0) + a] = strip(L, o.d < 0, c.g); }; n('go', o.L ? c.run ? S.walk : S.idle : S.go); n('hit', o.L ? S.atk : S.cast); if (o.L) { n('hurt', S.hurt); n('joy', S.joy); } else n('rush', S.rush); });
  P.J = J; return P;
};
/** 추격전의 흐르는 땅: 먼 산은 천천히, 풀밭과 길은 빠르게 */
const ground = P => {
  const G = P.land, a = 268, w = W - a; P.hill = loop(clip(G, a, 92, w, HZ + 24 - 92, (q, x, y) => q[0] + q[1] + q[2] > 0 && y < 146)); const has = cv(W, H)[1]; has.drawImage(G, 0, 0);
  // 하늘 자리는 비워 두어야 뒤의 구름이 보인다
  { const x = P.hill.getContext('2d'), D = has.getImageData(a, 92, w, HZ + 24 - 92).data, I = x.getImageData(0, 0, w * 2, P.hill.height); for (let y = 0; y < P.hill.height; y++) for (let i = 0; i < w; i++) if (!D[(y * w + i) * 4 + 3]) { I.data[(y * w * 2 + i) * 4 + 3] = 0; I.data[(y * w * 2 + w * 2 - 1 - i) * 4 + 3] = 0; } x.putImageData(I, 0, 0); }
  P.turf = loop(clip(G, a, HZ + 24, w, H - HZ - 24, () => 1)); const m = hx(P.c.land.mul), C = Object.fromEntries(Object.entries({ e: '#569637', d: '#996b42', b: '#e1af72', l: '#f9d9a4' }).map(([k, v]) => [k, hx(v).map((q, i) => round(q * m[i] / 255))])), PW = 480;
  const wv = (x, s) => round(sin(x / PW * T2 * 3 + s) * 2 + sin(x / PW * T2 * 7 + s * 2) * 1.6 + sin(x / PW * T2 * 19 + s) * .9), st = Array.from({ length: 26 }, (_, i) => [(i * 137) % PW, 14 + (i * 53) % 46, 3 + i % 4 * 2, 1 + i % 2]);
  P.road = paint(PW, 78, (x, y) => { const t = 5 + wv(x, 1), b = 71 + wv(x, 4); if (y < t - 2 || y > b + 2) return 0; if (y < t || y > b) return C.e; if (y < t + 2 || y > b - 2) return C.d; for (const [X, Y, r, h] of st) { const d = abs(((x - X + PW * 1.5) % PW) - PW / 2); if (abs(y - Y) <= h && d < r + (y - Y) * .6) return C.d; } return (x * 13 + y * 29) % 211 < 2 || y > b - 9 && dith(x, y) > .8 ? C.l : C.b; });
};

export class Battle {
  constructor(c) {
    this.c = c; c.width = W; c.height = H; this.x = c.getContext('2d', { alpha: false }); this.x.imageSmoothingEnabled = false; [this.shc, this.shx] = cv(W, H); this.fix = only() >= 0; this.wake = 0;
    const P = plan(choose()); for (const j of P.J) j(); this.set(P);
    let last = 0; const loop = n => { if (!c.isConnected && this.t) return; requestAnimationFrame(loop); const d = min(.05, (n - last) / 1000 || .016); last = n; if (!globalThis.G?.stop) this.frame(d); }; requestAnimationFrame(loop);
  }
  /** 장면을 무대에 올린다 */
  set(P) {
    this.P = P; this.t = this.in = this.sh = this.flash = this.stop = this.dim = this.bolt = 0; this.at = 1.1; this.bt = 2.6; this.fxs = []; this.shots = []; this.bits = []; this.lit = []; this.beams = []; this.lat = []; this.decal = []; this.old = 0; this.next = null;
    const make = (o, i) => { const K = P.K[o.id + (o.k || 0) + 'go'], r = o.k === 2 ? 44 : o.k ? 27 : 20; return { ...o, hx: o.x, hy: o.y, X: o.x, Y: o.y, Z: o.z, r, top: K.ay, an: 'go', fr: null, ph: random() * 9, sp: .9 + random() * .25, q: [], qt: 0, fl: 0, cd: random() * 1.5, i, ent: P.c.duel ? 0 : (P.c.run ? -1 : o.x < W / 2 ? -1 : 1) * (150 + random() * 90) * (P.i === 1 && o.L ? 0 : 1) }; };
    this.us = P.us.map(make); this.foe = P.foe.map(make); this.all = [...this.us, ...this.foe]; this.beatAt = P.c.duel ? 1.6 : P.c.beat * .45;
    for (let i = 0; i < 26; i++) this.wx(1);
  }
  later(s, f) { this.lat.push({ s, f }); }
  // ---------- 효과 넣기 ----------
  play(n, x, y, o = {}) { const E = eff(n, o.p, o.f); this.fxs.push({ E, x, y, t: 0, life: o.life || E.f.length / (o.rate || 20), z: o.z ?? y, low: o.low, dim: n.startsWith('crack') }); }
  light(x, y, r, col, life = .3, a = 1) { this.lit.push({ x, y, r, col, t: 0, life, a }); }
  spark(x, y, p, n = 6, v = 120) { const C = PALS[p]; for (let i = 0; i < n; i++) { const a = random() * T2, s = v * (.45 + random() * .8); this.bits.push({ x, y, vx: cos(a) * s, vy: sin(a) * s * .7 - 50, g: 300, t: 0, life: .28 + random() * .3, c: C[1 + floor(random() * 3)], s: random() < .4 ? 2 : 1 }); } }
  dust(x, y, n = 3) { for (let i = 0; i < n; i++) this.play('dust', x + rnd(9), y - 1 + rnd(3), { p: 'earth', rate: 12 + random() * 6, z: y + 2 }); }
  shake(v) { this.sh = max(this.sh, v); }
  // ---------- 움직임 ----------
  run(u, ...q) { u.q = q; u.qt = 0; }
  step(u, d) { if (u.fl > 0) u.fl -= d; if (!u.q.length) return; const s = u.q[0]; if (!u.qt) s.on?.(); u.qt += d; const k = min(1, u.qt / s.d); s.f?.(k); if (k >= 1 && u.q[0] === s) { s.end?.(); if (u.q[0] === s) { u.q.shift(); u.qt = 0; } if (!u.q.length) this.rest(u); } }
  rest(u) { u.X = u.hx; u.Y = u.hy; u.Z = u.z; u.an = 'go'; u.fr = null; u.gh = 0; }
  pose(u, an, k) { u.an = this.P.K[u.id + (u.k || 0) + an] ? an : an === 'rush' ? 'hit' : 'go'; u.fr = k; }
  mid(u) { return u.Y - u.Z - u.top * .45; }
  /** 맞았다: 하얗게 번쩍, 밀렸다가 돌아온다 */
  ouch(t, d, p = 8, hop = 5) { t.fl = .055; if (t.q.length || t.k === 2) return; this.run(t, { d: .1, f: k => { t.X = t.hx + d * p * out(k); t.Z = t.z + hop * sin(k * PI / 2); this.pose(t, 'hurt', 0); } }, { d: .3, f: k => { t.X = t.hx + d * p * (1 - out(k)); t.Z = t.z + hop * cos(k * PI / 2); this.pose(t, 'hurt', .9); } }); if (!t.fly) this.dust(t.X, t.Y, 1); }
  hit(u, t, big) { const A = HOW[u.id], p = A[2] || CP[u.id] || 'hit', d = sign(t.X - u.X) || u.d, x = t.X - d * 4, y = this.mid(t); this.spark(x, y, p, big ? 14 : 7, big ? 190 : 130); this.light(x, y, big ? 90 : 54, PALS[p][1], big ? .36 : .24); this.ouch(t, d, big ? 14 : 8); return { p, d, x, y }; }
  attack(u) {
    const c = this.P.c, A = HOW[u.id], E = u.L ? this.foe : this.us, side = o => c.run || (o.X - u.X) * u.d > -10, near = E.filter(o => !o.gone && side(o) && (A[0] !== 'm' || (u.fly || !o.fly) && abs(o.hy - u.hy) < 74 && abs(o.hx - u.hx) < c.reach) && (!c.air || u.fly || !o.fly || A[0] !== 'm')).sort((a, b) => hypot(a.X - u.X, (a.Y - a.Z - u.Y + u.Z) * 1.3) - hypot(b.X - u.X, (b.Y - b.Z - u.Y + u.Z) * 1.3)); if (!near.length) return 0;
    const t = c.air && !u.fly && A[0] !== 'm' ? pick(near.filter(o => o.fly).length ? near.filter(o => o.fly) : near) : near[floor(random() * min(near.length, A[0] === 'm' ? 2 : 4))]; ({ m: this.melee, r: this.shoot, b: this.beam, c: this.spell, s: this.aid })[A[0]].call(this, u, t, A); return 1;
  }
  melee(u, t, A) {
    const d = sign(t.X - u.X) || u.d, w = u.k ? 'rush' : 'hit'; let x0, y0, z0, x1, y1, z1, hit;
    this.run(u, { d: .17, f: k => { u.X = u.hx - d * 6 * out(k); this.pose(u, 'hit', 0); } },
      { d: .13, on: () => { x0 = u.X; y0 = u.Y; z0 = u.Z; x1 = t.X - d * (t.r + u.r - 5); y1 = t.Y + (t.Y >= u.hy ? -1 : 1); z1 = u.fly ? max(0, t.Z + (t.fly ? 0 : 14)) : 0; if (!u.fly) this.dust(u.X, u.Y, 2); u.gh = u.L ? PALS[CP[u.id] || 'gold'][1] : '#ffffff'; }, f: k => { const q = inn(k); u.X = lerp(x0, x1, q); u.Y = lerp(y0, y1, q); u.Z = lerp(z0, z1, q); this.pose(u, w, .2); } },
      { d: .32, on: () => { u.gh = 0; hit = 0; }, f: k => { u.X = x1 + d * 5 * sin(min(1, k * 1.6) * PI); this.pose(u, 'hit', .2 + k * .79); if (k > .16 && !hit) { hit = 1; const h = this.hit(u, t); this.play(A[1], A[1] === 'slash' || A[1] === 'stab' || A[1] === 'ink' ? u.X + d * 6 : h.x, A[1] === 'slash' || A[1] === 'stab' ? h.y + 2 : h.y, { p: h.p, f: d < 0, z: t.Y + 3, rate: 22 }); if (A[1] !== 'hitb' && A[1] !== 'hit') this.play('hit', h.x, h.y, { p: h.p, z: t.Y + 4 }); if (A[3] === 'petal') for (let i = 0; i < 5; i++) this.leaf(h.x, h.y, 'petal', rnd(60), -50 - random() * 40); if (u.id === 'pakkang') this.play('kkang', h.x, h.y - 30, { p: 'pen', z: t.Y + 5, rate: 14 }); } } },
      { d: .4, on: () => { x0 = u.X; y0 = u.Y; z0 = u.Z; }, f: k => { u.X = lerp(x0, u.hx, out(k)); u.Y = lerp(y0, u.hy, out(k)); u.Z = lerp(z0, u.z, k) + (u.fly ? 0 : sin(k * PI) * 15); u.an = 'go'; u.fr = null; }, end: () => { if (!u.fly) this.dust(u.hx, u.hy, 1); } });
  }
  /** 제자리에서 힘을 모았다가 놓는 동작. at 에 이르면 fire */
  cast(u, fire, col, sec = .62, at = .46) { let ok = 0; this.run(u, { d: sec, f: k => { this.pose(u, 'hit', k * .99); if (k > at && !ok) { ok = 1; fire(); } if (!ok && random() < .3) this.bits.push({ x: u.X + rnd(22), y: this.mid(u) + rnd(20), tx: u.X + u.d * 12, ty: this.mid(u), t: 0, life: .22, c: col, s: 1 }); } }); }
  shoot(u, t, A) { const p = A[2] || CP[u.id], C = PALS[p]; this.cast(u, () => { const d = sign(t.X - u.X) || u.d, n = A[3], E = n === 'orb1' ? { f: [drop(C, 4)], w: 9, h: 9, ax: 4, ay: 4 } : n === 'ball' ? { f: [drop(['', '#1b1024', '#d8dce4', '#ffffff'], 6)], w: 13, h: 13, ax: 6, ay: 6 } : eff(n, n === 'star' ? 'har' : '', d < 0), k = u.id === 'bia' ? 3 : 1; for (let i = 0; i < k; i++) this.later(i * .09, () => { const x = u.X + d * 14, y = this.mid(u) - 2; this.shots.push({ E, x0: x, y0: y, t, u, d, p, n: A[1], s: 0, T: max(.16, hypot(t.X - x, this.mid(t) - y) / 380), up: n === 'coin' || n === 'ball' || n === 'chess' ? 26 : n === 'bee' ? rnd(20) : 4 }); this.light(x, y, 30, C[1], .16); }); }, C[1]); }
  beam(u, t, A) { const p = CP[u.id], C = PALS[p], big = u.id === 'haeparin' || u.id === 'myoyeon'; this.cast(u, () => { const x = u.X + u.d * 14, y = this.mid(u) - 3; this.beams.push({ x, y, X: t.X, Y: this.mid(t), t: 0, life: big ? .34 : .22, C, w: big ? 7 : 4 }); const h = this.hit(u, t, big); this.play(A[1], h.x, h.y, { p, z: t.Y + 4 }); this.light(x, y, 48, C[1], .3); if (big) this.shake(1.2); }, C[1], .6, .42); }
  spell(u, t, A) {
    const p = A[2] || CP[u.id], C = PALS[p]; this.cast(u, () => {
      const n = A[1], X = t.X, Y = t.Y, boom = (big) => this.hit(u, t, big); if (n === 'pillar') return this.pillar(t, p, u); if (n === 'bolt') { this.play('bolt', X, Y - t.Z, { p, z: Y + 3 }); this.light(X, Y - 40, 96, C[1], .26); this.later(.06, () => boom(1)); return; }
      if (n === 'gavel') { const E = eff('gavel'); this.shots.push({ E, x0: X, y0: Y - t.Z - 120, t, u, d: 1, p, n: 'ring', s: 0, T: .2, up: 0, fall: 1 }); return; }
      if (n === 'nam') { this.play('nam', X, Y - t.Z - 10, { p, z: Y + 5, rate: 13 }); this.light(X, Y - 30, 84, C[2], .4); this.later(.08, () => { boom(1); this.shake(1.6); if (!t.fly) this.play('crack', X, Y, { p: 'earth', low: 1, rate: 3 }); }); return; }
      if (n === 'vortex') { this.play('vortex', X, Y - 4, { p, low: 1, rate: 13 }); this.light(X, Y - 10, 70, C[1], .5); this.later(.14, () => boom()); return; } this.play(n, X, Y - t.Z - (n === 'booms' ? 16 : 0), { p, z: Y + 3, rate: 16 }); this.later(.06, () => boom());
    }, C[1], .7, .5);
  }
  pillar(t, p, u) { const C = PALS[p]; this.play('rune', t.X, t.Y - (t.fly ? 0 : 1), { p, low: 1, rate: 15 }); this.play('pillar', t.X, t.Y - t.Z * .55 + 3, { p, z: t.Y + 3, rate: 15 }); this.light(t.X, t.Y - t.Z - 24, 110, C[1], .5); this.later(.12, () => { this.spark(t.X, this.mid(t), p, 9, 130); this.ouch(t, t.X > (u?.X ?? 0) ? 1 : -1, 9, 8); }); for (let i = 0; i < 4; i++) this.leaf(t.X, this.mid(t) - 20, 'feather', rnd(50), -30 - random() * 40); }
  /** 숍숍: 가까운 봉멤들의 발밑에 치유진을 편다 */
  aid(u) { this.cast(u, () => { const L = this.us.filter(a => a !== u && hypot(a.X - u.X, a.Y - u.Y) < 150).slice(0, 3); for (const a of [u, ...L]) { this.light(a.X, a.Y - 14, 60, '#6fd06a', .5); for (let i = 0; i < 6; i++) this.bits.push({ x: a.X + rnd(18), y: a.Y - a.Z - random() * 20, vx: 0, vy: -46 - random() * 30, g: 0, t: 0, life: .7, c: i % 2 ? '#c8ff9a' : '#6fd06a', s: 2 }); } this.play('rune', u.X, u.Y - 2, { p: 'heal', low: 1, rate: 12 }); }, '#c8ff9a', .7, .4); }
  // ---------- 장면마다의 큰 한 방 ----------
  say(u) { this.light(u.X, this.mid(u), 70, PALS[CP[u.id] || 'gold'][2], .5); }
  /** 두 대장이 한가운데서 정면으로 부딪친다. 충격이 퍼지며 둘레가 밀린다 */
  clash(a, b, X, Y, p) {
    const wind = (u, d) => { let x0; return [{ d: .5, on: () => { this.pose(u, 'hit', 0); x0 = u.hx; }, f: k => { u.X = x0 - d * 12 * out(k); u.Y = u.hy; this.pose(u, 'hit', .1); if (random() < .35) this.dust(u.X, u.Y, 1); } }, { d: .15, on: () => { u.gh = d > 0 ? '#ffd84a' : '#a06af0'; this.dust(u.X, u.Y, 3); }, f: k => { u.X = lerp(x0 - d * 12, X - d * 30, inn(k)); u.Y = lerp(u.hy, Y, k); this.pose(u, 'hit', .3); } }, { d: .5, on: () => { u.gh = 0; }, f: k => { u.X = X - d * (30 - 3 * sin(k * 40)); this.pose(u, 'hit', .55); } }, { d: .5, f: k => { u.X = lerp(X - d * 30, u.hx, out(k)); u.Y = lerp(Y, u.hy, k); u.Z = sin(k * PI) * 22; this.pose(u, 'hurt', .5); }, end: () => this.dust(u.hx, u.hy, 3) }]; };
    this.run(a, ...wind(a, 1)); this.run(b, ...wind(b, -1)); this.later(.66, () => { const y = Y - 28; this.stop = .1; this.flash = .22; this.shake(4); this.play('impb', X, y, { p, z: Y + 8, rate: 16 }); this.play('ringb', X, Y - 2, { p, low: 1, rate: 15 }); this.play('crack', X, Y, { p: 'earth', low: 1, rate: 1.4 }); this.light(X, y, 190, PALS[p][1], .7); this.spark(X, y, p, 26, 250); for (let i = 0; i < 9; i++) this.dust(X + rnd(80), Y + rnd(14), 1); for (const u of this.all) if (u !== a && u !== b) this.ouch(u, sign(u.hx - X), max(2, 12 - abs(u.hx - X) / 22), 4); for (const u of this.all) u.fl = 0; });
    for (let i = 0; i < 4; i++) this.later(.76 + i * .1, () => { this.spark(X + rnd(8), Y - 28 + rnd(8), i % 2 ? 'violet' : p, 7, 170); this.light(X, Y - 28, 80, PALS[i % 2 ? 'violet' : p][1], .14); });
  }
  /** 고봉이 한 바퀴 휘둘러 둘레의 적을 모두 밀어낸다 */
  burst(u, p, R) {
    this.run(u, { d: .5, f: k => { this.pose(u, 'hit', 0); u.Z = 26 * out(k); if (random() < .5) this.bits.push({ x: u.X + rnd(40), y: this.mid(u) + rnd(34), tx: u.X, ty: this.mid(u), t: 0, life: .24, c: PALS[p][2], s: 2 }); } }, { d: .1, f: k => { u.Z = 26 * (1 - k); this.pose(u, 'hit', .4); } }, { d: .5, f: k => this.pose(u, 'hit', .4 + k * .59) });
    this.later(.6, () => { this.stop = .08; this.flash = .16; this.shake(3.4); this.play('sweep', u.X, u.Y - 18, { p, z: u.Y + 6, rate: 20 }); this.play('ringb', u.X, u.Y - 2, { p, low: 1, rate: 13 }); this.play('ring', u.X, u.Y - 2, { p: 'gold', low: 1, rate: 13 }); this.light(u.X, u.Y - 20, 210, PALS[p][1], .8); this.spark(u.X, u.Y - 20, p, 24, 260); for (const t of this.foe) this.later(abs(t.X - u.X) / 900, () => { t.fl = .055; t.q = []; this.run(t, { d: .42, f: k => { t.X = t.hx + sign(t.hx - u.X) * 20 * sin(k * PI * .5); t.Z = t.z + 14 * sin(k * PI); this.pose(t, 'hurt', 0); } }, { d: .5, f: k => { t.X = lerp(t.hx + sign(t.hx - u.X) * 20, t.hx, out(k)); } }); this.dust(t.X, t.Y, 2); }); });
  }
  /** 10봉신이 땅을 내리찍고, 이어서 봉멤의 공격이 한꺼번에 쏟아진다 */
  stomp(b) {
    this.run(b, { d: .7, f: k => { this.pose(b, 'hit', .1); b.Z = 14 * out(k); if (random() < .6) this.bits.push({ x: b.X + rnd(90), y: b.Y - 40 + rnd(60), tx: b.X, ty: b.Y - 60, t: 0, life: .3, c: '#c08aff', s: 2 }); } }, { d: .09, f: k => { b.Z = 14 * (1 - k); this.pose(b, 'hit', .5); } }, { d: .8, f: k => this.pose(b, 'hit', .5 + k * .49) }); this.light(b.X, b.Y - 50, 120, '#7a35d6', .8, .7);
    this.later(.78, () => { this.stop = .09; this.shake(5); this.flash = .12; this.play('crackb', b.X, b.Y + 4, { p: 'earth', low: 1, rate: 1.2 }); this.play('ringb', b.X, b.Y, { p: 'dark', low: 1, rate: 13 }); this.light(b.X, b.Y - 10, 200, '#a06af0', .7); for (let i = 0; i < 12; i++) this.dust(b.X + rnd(110), b.Y + rnd(16), 1); for (const u of this.us) this.later(abs(u.X - b.X) / 700, () => { u.q = []; this.run(u, { d: .46, f: k => { u.Z = u.z + 20 * sin(k * PI); this.pose(u, 'hurt', k * .9); } }); }); });
    this.us.forEach((u, i) => this.later(1.75 + i * .07, () => { u.q = []; const p = CP[u.id] || 'wood', E = { f: [drop(PALS[p], 4)], w: 9, h: 9, ax: 4, ay: 4 }; this.cast(u, () => this.shots.push({ E, x0: u.X + u.d * 14, y0: this.mid(u), t: b, u, d: u.d, p, n: 'hitb', s: 0, T: .3, up: 10 + random() * 24, high: 12 }), PALS[p][1], .56, .4); }));
    this.later(2.75, () => { this.stop = .06; this.shake(3); b.fl = .1; this.play('boom', b.X, b.Y - 62, { p: 'gold', z: b.Y + 6, rate: 15 }); this.light(b.X, b.Y - 60, 190, '#ffd84a', .7); this.spark(b.X, b.Y - 60, 'gold', 26, 240); });
  }
  /** 달리다 뛰어올라 앞의 적을 내리찍는다 */
  leap(u, t, p) {
    let x1, y1; this.run(u, { d: .52, on: () => { x1 = t.hx - 30; y1 = t.hy + 1; u.gh = '#ffd84a'; this.dust(u.X, u.Y, 4); }, f: k => { u.X = lerp(u.hx, x1, k); u.Y = lerp(u.hy, y1, k); u.Z = 92 * sin(min(1, k * .94 + .02) * PI); this.pose(u, 'hit', k < .6 ? 0 : .3); } }, { d: .5, on: () => { u.gh = 0; u.Z = 0; this.stop = .09; this.flash = .16; this.shake(4); this.hit(u, t, 1); this.play('slashb', x1 + 6, y1 - 26, { p, z: y1 + 8, rate: 20 }); this.play('ring', x1 + 26, y1, { p, low: 1, rate: 14 }); this.light(x1 + 26, y1 - 20, 170, PALS[p][1], .6); this.spark(x1 + 30, y1 - 16, p, 22, 240); for (let i = 0; i < 8; i++) this.dust(x1 + 20 + rnd(60), y1 + rnd(10), 1); for (const o of this.foe) if (o !== t && !o.fly && abs(o.hx - x1) < 130) this.ouch(o, 1, 10, 9); }, f: k => { u.X = x1 - 10 * k; this.pose(u, 'hit', .3 + k * .69); } }, { d: .7, f: k => { u.X = lerp(x1 - 10, u.hx, k * k * (3 - 2 * k)); u.Y = lerp(y1, u.hy, k); u.Z = 0; u.an = 'go'; u.fr = null; } });
  }
  /** 마주 서서 숨을 고르다가 번개와 함께 엇갈려 베고, 잠깐의 정적 뒤에 상처가 터진다 */
  duel() {
    const a = this.us[0], b = this.foe[0], X = (a.hx + b.hx) / 2, Y = a.hy + 1, cross = (u, d, x1) => ({ d: .11, on: () => { u.gh = d > 0 ? '#ffd84a' : '#c08aff'; this.dust(u.X, u.Y, 4); }, f: k => { u.X = lerp(u.hx, x1, k); this.pose(u, 'hit', .4); }, end: () => { u.gh = 0; } }), wait = (u, s, an, k) => ({ d: s, f: () => this.pose(u, an, k) }), home = (u, x1) => ({ d: .55, on: () => this.dust(u.X, u.Y, 2), f: k => { u.X = lerp(x1, u.hx, k); u.Z = 64 * sin(k * PI); u.an = 'go'; u.fr = null; u.turn = 0; }, end: () => { this.dust(u.hx, u.hy, 3); this.shake(1.2); } });
    this.thunder(1); this.later(.05, () => { this.dim = 1.7; }); this.run(a, wait(a, .45, 'hit', 0), cross(a, 1, b.hx + 6), wait(a, 1.05, 'hit', .95), home(a, b.hx + 6)); this.run(b, wait(b, .45, 'hit', 0), cross(b, -1, a.hx - 6), wait(b, .78, 'hit', .9), { d: .27, on: () => { const y = this.mid(b); this.play('hitb', b.X, y, { p: 'gold', z: b.Y + 6 }); this.play('slash', b.X - 4, y, { p: 'gold', z: b.Y + 7, f: 1 }); this.spark(b.X, y, 'gold', 24, 220); this.light(b.X, y, 150, '#ffd84a', .5); this.shake(3); b.fl = .09; }, f: k => { b.X = a.hx - 6 - 8 * sin(k * PI); this.pose(b, 'hurt', 0); } }, home(b, a.hx - 6));
    this.later(.53, () => { this.stop = .22; this.flash = .3; this.shake(5); this.play('slashb', X, Y - 28, { p: 'gold', z: Y + 9, rate: 13 }); this.play('cut', X, Y - 30, { p: 'holy', z: Y + 10, rate: 9 }); this.play('ringb', X, Y, { p: 'blue', low: 1, rate: 13 }); this.light(X, Y - 28, 230, '#dff0ff', .7); this.spark(X, Y - 28, 'gold', 20, 260); this.spark(X, Y - 28, 'violet', 14, 240); });
    // 그다음은 한가운데서 세 번 맞부딪친다
    for (let i = 0; i < 3; i++) this.later(3.5 + i * .72, () => { const x = X + (i - 1) * 14, go = (u, d) => { let x0; return [{ d: .13, on: () => { x0 = u.X; u.gh = d > 0 ? '#ffd84a' : '#c08aff'; this.dust(u.X, u.Y, 2); }, f: k => { u.X = lerp(x0, x - d * 30, inn(k)); u.Z = i === 1 ? 34 * k : 0; this.pose(u, 'hit', .2); } }, { d: .24, on: () => { u.gh = 0; }, f: k => this.pose(u, 'hit', .3 + k * .6) }, { d: .26, f: k => { u.X = lerp(x - d * 30, u.hx, out(k)); u.Z = (i === 1 ? 34 : 10) * (1 - k) * (i === 1 ? 1 : 1); this.pose(u, 'hit', .95); } }]; }; this.run(a, ...go(a, 1)); this.run(b, ...go(b, -1)); this.later(.14, () => { const y = Y - 28 - (i === 1 ? 34 : 0); this.stop = .05; this.play('hitb', x, y, { p: i % 2 ? 'violet' : 'gold', z: Y + 9 }); this.play('slash', x - 8, y, { p: 'gold', z: Y + 10, rate: 22 }); this.play('slash', x + 8, y, { p: 'violet', z: Y + 10, f: 1, rate: 22 }); this.spark(x, y, 'gold', 14, 210); this.light(x, y, 120, i % 2 ? '#c08aff' : '#ffd84a', .3); this.shake(2); }); });
    this.later(5.9, () => { for (const u of this.us.slice(1)) if (random() < .6) this.later(random() * .5, () => this.run(u, { d: .9, f: k => { u.Z = abs(sin(k * T2)) * 9; this.pose(u, 'joy', k); } })); });
  }
  /** 하늘을 가르는 번개의 점들 [x, y, 굵기] */
  fork(X) { const L = [], go = (x, y, r, to, v) => { let d = v; while (y < to) { if (random() < .16) d = v + rnd(1.7); x += d; const n = max(1, abs(round(d))); for (let i = 0; i < n; i++) L.push([round(x) - i * sign(d), y, r]); y++; if (r > 1 && random() < .022) go(x, y, 1, min(to, y + 24 + random() * 40), sign(rnd(1)) * (.8 + random() * .7)); } }; go(X, 0, 2, 176, 0); return L; }
  thunder(big) { this.zig = null; this.bolt = .34; this.bx = big ? 60 + random() * 90 + (random() < .5 ? 0 : 420) : 40 + random() * 560; this.flash = max(this.flash, big ? .2 : .12); }
  // ---------- 날씨와 떠다니는 것 ----------
  leaf(x, y, n, vx, vy) { this.bits.push({ x, y, vx, vy, g: n === 'feather' ? 26 : 40, sw: 1, n, ph: random() * 9, t: 0, life: 1.4 + random() * .8 }); }
  wx(pre) {
    const k = this.P.c.wx, B = this.bits, r = random, any = { t: pre ? r() * 2 : 0, ph: r() * 9 }; if (k === 'rain') return;
    if (k === 'leaf') B.push({ ...any, x: pre ? r() * W : -10 + r() * 400, y: pre ? r() * 330 : r() * 150 + 60, vx: 34 + r() * 26, vy: 14 + r() * 12, g: 0, sw: 1, n: r() < .7 ? 'leaf' : 'petal', life: 8 });
    if (k === 'ember') B.push({ ...any, x: r() * W, y: pre ? 200 + r() * 160 : 330 + r() * 34, vx: 10 + r() * 16, vy: -22 - r() * 26, g: 0, sw: .6, c: pick(['#ffd27a', '#ff9a4a', '#fff0ac']), s: r() < .3 ? 2 : 1, life: 4 + r() * 3 });
    if (k === 'feather') B.push({ ...any, x: r() * W, y: pre ? r() * 280 : -6, vx: -26 - r() * 20, vy: 16 + r() * 12, g: 0, sw: 1, n: 'feather', life: 9 });
    if (k === 'fly') B.push({ ...any, x: r() * W, y: 214 + r() * 140, vx: rnd(9), vy: rnd(5), g: 0, sw: .5, c: '#d8ff8a', s: 1, gl: 1, life: 3 + r() * 4 });
    if (k === 'wind') B.push({ ...any, x: W + 10 + (pre ? -r() * W : 0), y: 226 + r() * 130, vx: -190 - r() * 120, vy: rnd(8), g: 0, sw: .4, n: r() < .7 ? 'leaf' : 'petal', life: 5 });
  }
  // ---------- 그리기 ----------
  back(d) {
    const { x, P } = this, c = P.c, t = this.t; x.drawImage(P.bg, 0, 0);
    if (this.bolt > 0 && c.duel) { x.globalAlpha = min(1, this.bolt * 5); this.zig ||= this.fork(this.bx); for (const [w, C] of [[2, '#5f8fd0'], [1, '#bfe0ff'], [0, '#ffffff']]) { x.fillStyle = C; for (const [X, Y, r] of this.zig) if (r >= w - (w ? 0 : 0) || !w) x.fillRect(X - (r > 1 ? w : w > 1 ? 1 : 0), Y, 1 + (r > 1 ? w : w > 1 ? 1 : 0) * 2, 1); } x.globalAlpha = 1; x.drawImage(P.land, 0, 0); }
    if (P.dr) for (const [k, y, v] of [[0, 64, 9], [1, 176, 15], [2, 118, 12]]) { const X = W + 40 - (t * v + k * 290 + 150) % (W + 260); x.drawImage(P.dr, round(X), y); }
    if (c.run) { const s = (I, y, v) => { const w = I.width, X = -round(t * v % w); for (let q = X; q < W; q += w) x.drawImage(I, q, y); }; s(P.hill, 92, 30); s(P.turf, HZ + 24, 104); s(P.road, 268, 190); }
    if (P.cl) { x.save(); x.beginPath(); x.rect(0, HZ + 4, W, H); x.clip(); x.globalAlpha = .2; P.cl.forEach((I, i) => x.drawImage(I, round((t * (9 + i * 2) + i * 300) % (W + 260) - 240), 226 + i * 42)); x.restore(); }
  }
  shade() {
    const { shc, shx: s, x, P } = this, [col, a, kx, ky] = P.c.sh; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W, H); s.imageSmoothingEnabled = false;
    for (const u of this.all) {
      const K = this.K(u), n = this.fn(u, K), X = round(u.X + u.ox), Y = round(u.Y); if (u.fly || u.Z > 8) { const r = max(6, round(u.r * (1 - u.Z / 420))); s.setTransform(1, 0, 0, 1, X + round(u.Z * kx * .3), Y); s.fillStyle = col; for (let j = -3; j <= 3; j++) { const w = round(Math.sqrt(1 - (j / 3.7) ** 2) * r); s.fillRect(-w, j - 1, w * 2, 1); } continue; }
      s.setTransform(1, 0, 0, 1, X, Y); s.fillStyle = col; for (let j = -2; j <= 2; j++) { const w = round(Math.sqrt(1 - (j / 2.8) ** 2) * u.r * .9); s.fillRect(-w, j - 1, w * 2, 1); }
      // 빛의 반대쪽으로 길게 눕는 그림자. 줄 단위로만 밀어서 도트가 흐려지지 않는다
      const F = flat(K, col), S = ky < 0 ? -1 : 1, L = abs(ky) || .1, rows = floor(K.ay * L); for (let j = 0; j < rows; j++) { const v = floor(j / L), sy = K.ay - v; s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(F, n * K.w, sy, K.w, 1, X - K.ax + round(v * kx), Y + S * j, K.w, 1); }
    }
    x.globalAlpha = a; x.drawImage(shc, 0, 0); x.globalAlpha = 1;
  }
  K(u) { return this.P.K[u.id + (u.k || 0) + u.an]; }
  fn(u, K) { if (u.fr != null) return min(K.n - 1, floor(u.fr * K.n)); const v = u.L ? this.P.c.run ? 11 : 6.5 : u.k === 2 ? 5 : this.P.c.run ? 12 : 8; return floor((this.t * v * u.sp + u.ph * 3)) % K.n; }
  man(u) {
    const x = this.x, K = this.K(u), n = this.fn(u, K), bob = u.fly ? sin(this.t * 2.2 + u.ph) * 3 : 0, X = round(u.X + u.ox - K.ax), Y = round(u.Y - u.Z + bob - K.ay);
    if (u.gh) { u.tr ||= []; u.tr.push([X, Y, n, u.an]); if (u.tr.length > 5) u.tr.shift(); } else if (u.tr?.length) u.tr.shift(); if (u.tr?.length) { const F = flat(K, u.gh || u.gl_ || '#ffffff'); if (u.gh) u.gl_ = u.gh; u.tr.forEach(([a, b], i) => { x.globalAlpha = .1 + i * .08; x.drawImage(F, n * K.w, 0, K.w, K.h, a, b, K.w, K.h); }); x.globalAlpha = 1; }
    if (u.L && K.n === 1 && u.fr == null) { const m = K.h >> 1, s = sin(this.t * 3.2 + u.ph) > .1 ? 1 : 0; x.drawImage(K.c, 0, m + s, K.w, K.h - m - s, X, Y + m + s, K.w, K.h - m - s); x.drawImage(K.c, 0, 0, K.w, m, X, Y + s, K.w, m); return; }
    x.drawImage(u.fl > 0 ? flat(K, '#ffffff') : K.c, n * K.w, 0, K.w, K.h, X, Y, K.w, K.h);
  }
  fx(f) { const E = f.E, n = min(E.f.length - 1, floor(f.t / f.life * E.f.length)); const x = this.x; if (f.dim) x.globalAlpha = .55 * min(1, (1 - f.t / f.life) * 3); x.drawImage(E.f[n], round(f.x - E.ax), round(f.y - E.ay)); if (f.dim) x.globalAlpha = 1; }
  frame(dt) {
    const c = this.P.c, x = this.x, ld = document.getElementById('load'); if (!ld || ld.classList.contains('out')) this.wake = 1; this.old += dt; if (this.wake) this.up = (this.up || 0) + dt;
    if (!this.fix && this.wake) { if (this.up > 17 && !this.next) this.next = plan(choose()); if (this.next?.J.length && dt < .035) this.next.J.shift()(); if (this.up > 24 && this.next && !this.next.J.length) { this.go = (this.go || 0) + dt / .5; if (this.go >= 1) { this.go = 0; this.set(this.next); this.up = 0; this.veil = 1; } } }
    if (this.veil > 0) this.veil -= dt / .6; if (this.wake) this.in = min(1, this.in + dt / 1.2);
    let d = dt; if (this.stop > 0) { this.stop -= dt; d = dt * .06; } this.t += d; this.at -= d; this.beatAt -= d;
    // 누가 언제 싸우나
    for (const l of [...this.lat]) if ((l.s -= d) <= 0) { this.lat.splice(this.lat.indexOf(l), 1); l.f(); }
    if (this.in >= 1 && this.beatAt <= 0) { this.beatAt = c.beat; this.hold = c.duel ? 9 : c.sh[0] === '#070b24' ? 3 : 1.3; c.go(this); } this.hold = max(0, (this.hold || 0) - d);
    if (this.in >= 1 && this.at <= 0 && !this.hold && c.reach) { this.at = c.rate * (.7 + random() * .7); const L = mixL(this.all.filter(u => !u.q.length && u.cd <= 0)), n = this.all.filter(u => u.q.length).length; if (n < 7) for (const u of L) if (this.attack(u)) { u.cd = 1.5 + random() * 2; break; } }
    for (const u of this.all) { u.cd -= d; this.step(u, d); u.ox = u.ent * (1 - out(this.in)); } if (c.duel && this.in >= 1 && random() < d * .35) this.thunder();
    const age = L => { for (let i = L.length; i--;) if ((L[i].t += d) >= L[i].life) L.splice(i, 1); }; age(this.fxs); age(this.lit); age(this.beams); age(this.bits); if (this.flash > 0) this.flash -= dt; if (this.bolt > 0) this.bolt -= dt; if (this.dim > 0) this.dim -= dt; if (c.wx !== 'rain' && random() < dt * ({ leaf: 2.4, ember: 9, feather: 2, fly: 2.4, wind: 7 })[c.wx]) this.wx();
    if (c.run) for (const u of this.all) if (!u.fly && u.Z < 2 && random() < d * 4) this.play('dust', u.X - 14 + rnd(6), u.Y, { p: 'earth', rate: 13, z: u.Y - 1 });
    // 그리기: 하늘과 땅 → 그림자 → 바닥 자국 → 사람과 효과(발끝이 먼 쪽부터) → 빛 → 날씨 → 앞 풀숲
    this.sh = max(0, this.sh - dt * 11); const ox = round(sin(this.old * 71) * this.sh), oy = round(sin(this.old * 53) * this.sh * .7); x.setTransform(1, 0, 0, 1, 0, 0); if (ox || oy) x.drawImage(this.P.bg, 0, 0); x.translate(ox, oy); this.back(d); for (const f of this.fxs) if (f.low) this.fx(f); this.shade();
    if (c.duel) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .3 + sin(this.t * 3) * .06; for (const [u, q] of [[this.us[0], '#a0521a'], [this.foe[0], '#4a2080']]) { const g = glow(54, q, .36); x.drawImage(g, round(u.X + u.ox - 54), round(u.Y - g.height / 2)); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    const D = [...this.all.map(u => [u.Y, u, 0]), ...this.fxs.filter(f => !f.low).map(f => [f.z, f, 1])].sort((a, b) => a[0] - b[0]); const star = c.duel && this.dim > 0; if (star) { for (const q of D) if (q[1] !== this.us[0] && q[1] !== this.foe[0] && !q[2]) this.man(q[1]); x.globalAlpha = min(.62, this.dim * 1.6, (1.7 - this.dim) * 4); x.fillStyle = '#0a0f18'; x.fillRect(-9, -9, W + 18, H + 18); x.globalAlpha = 1; } for (const [, o, k] of D) if (k) this.fx(o); else if (!star || o === this.us[0] || o === this.foe[0]) this.man(o);
    // 날아가는 것
    for (let i = this.shots.length; i--;) { const s = this.shots[i]; s.s += d; const k = min(1, s.s / s.T), X = lerp(s.x0, s.t.X, k), Y = lerp(s.y0, this.mid(s.t) - (s.high || 0), s.fall ? k * k : k) - sin(k * PI) * s.up, E = s.E; if (k >= 1) { this.shots.splice(i, 1); const big = s.fall, h = this.hit(s.u, s.t, big); this.play(s.n, h.x, s.n === 'ring' ? s.t.Y - s.t.Z - 2 : h.y - (s.high || 0), { p: s.p, z: s.t.Y + 4, low: s.n === 'ring' }); if (s.fall) { this.play('crack', s.t.X, s.t.Y, { p: 'earth', low: 1, rate: 3 }); this.shake(1.6); this.dust(s.t.X, s.t.Y, 3); } continue; } if (!s.fall && random() < .8) this.bits.push({ x: X - s.d * 5, y: Y + rnd(2), vx: rnd(8), vy: rnd(8), g: 0, t: 0, life: .22, c: PALS[s.p][1 + floor(random() * 2)], s: 2 }); x.drawImage(E.f[floor(s.s * 14) % E.f.length], round(X - E.ax), round(Y - E.ay)); }
    for (const b of this.beams) { const k = b.t / b.life, n = max(abs(b.X - b.x), abs(b.Y - b.y)) | 0, w = max(1, round(b.w * (1 - k * k))); for (const [q, e] of [[1, 2], [2, 0], [3, -2]]) { const h = w + e; if (h < 1) continue; x.fillStyle = b.C[q]; for (let i = 0; i <= n; i += 2) x.fillRect(round(lerp(b.x, b.X, i / n)), round(lerp(b.y, b.Y, i / n) - h / 2 + (q === 1 ? sin(i * .3 + this.old * 40) : 0)), 2, h); } }
    // 빛
    x.globalCompositeOperation = 'lighter'; for (const l of this.lit) { const k = 1 - l.t / l.life, g = glow(l.r, l.col); x.globalAlpha = min(1, c.glow * l.a * k * 1.5); x.drawImage(g, round(l.x - g.width / 2), round(l.y - g.height / 2)); }
    if (this.P.r1) { const v = c.sun[3]; x.globalAlpha = v * (.75 + .25 * sin(this.old * .7)); x.drawImage(this.P.r1, 0, 0); x.globalAlpha = v * (.75 + .25 * sin(this.old * .53 + 2)); x.drawImage(this.P.r2, 0, 0); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    for (const b of this.bits) {
      const k = b.t / b.life; if (b.tx != null) { x.fillStyle = b.c; x.fillRect(round(lerp(b.x, b.tx, k * k)), round(lerp(b.y, b.ty, k * k)), b.s, b.s); continue; } b.vy += (b.g || 0) * d; b.x += (b.vx + (b.sw ? sin(this.old * 2.4 + b.ph) * 16 * b.sw : 0)) * d; b.y += b.vy * d;
      if (b.n) { const E = eff(b.n), I = E.f[floor((this.old * 5 + b.ph) % E.f.length)]; x.drawImage(I, round(b.x - E.ax), round(b.y - E.ay)); } else { if (b.gl) { const v = sin(this.old * 2 + b.ph); if (v < -.2) continue; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .35 + v * .25; const g = glow(9, '#8fcc4a'); x.drawImage(g, round(b.x) - 9, round(b.y) - 9); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } x.fillStyle = b.c; x.fillRect(round(b.x), round(b.y), b.s, k > .7 ? 1 : b.s); }
    }
    if (c.wx === 'rain') { for (let i = 0; i < 150; i++) { const v = 1 + i % 3, sp = 380 + v * 130, y = (i * 97.3 + this.old * sp) % (H + 40) - 30, X = ((i * 53.7 - this.old * sp * .24) % (W + 60) + W + 60) % (W + 60) - 20, h = 5 + v * 4; x.fillStyle = v === 3 ? 'rgba(214,236,244,.62)' : v === 2 ? 'rgba(170,200,214,.5)' : 'rgba(130,162,180,.42)'; for (let j = 0; j < h; j += 4) x.fillRect(round(X - j * .24), round(y + j), 1, 4); } for (let i = 0; i < 26; i++) { const q = (this.old * 3.1 + i * .37) % 1, n = floor(this.old * 3.1 + i * .37), X = (n * 173 + i * 97) % W, Y = 226 + (n * 59 + i * 41) % 130, r = 1 + floor(q * 4); x.fillStyle = q < .6 ? 'rgba(214,236,244,.6)' : 'rgba(170,200,214,.4)'; x.fillRect(X - r, Y, 2, 1); x.fillRect(X + r - 1, Y, 2, 1); if (q < .3) x.fillRect(X, Y - 2, 1, 2); } }
    if (c.run) { x.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 9; i++) { const v = 520 + i * 47, X = W + 120 - (this.old * v + i * 211) % (W + 320), Y = 128 + (i * 61 + floor((this.old * v + i * 211) / (W + 320)) * 37) % 220; x.fillRect(round(X), Y, 40 + i * 9 % 50, 1); } }
    this.front(); x.setTransform(1, 0, 0, 1, 0, 0); if (this.flash > 0) { x.globalAlpha = min(.42, this.flash * 1.7); x.fillStyle = c.duel ? '#dcecff' : '#fffbe6'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } const v = max(this.go || 0, this.veil || 0); if (v > 0) { x.globalAlpha = min(1, v); x.fillStyle = '#0a0810'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  }
  /** 화면 앞쪽 모서리의 풀숲: 깊이를 만든다. 추격전에서는 빠르게 지나간다 */
  front() { const { x, P } = this, I = P.tuft, w = I.width, h = I.height; if (P.c.run) { for (let i = 0; i < 3; i++) x.drawImage(I, round(W + 60 - (this.t * 330 + i * 290) % (W + 260)), H - h + 9); return; } const put = (X, f, k) => { for (let j = 0; j < h; j += 4) { const s = round(sin(this.old * 1.6 + k + j * .02) * (1 - j / h) * 1.6); x.save(); if (f) { x.translate(X * 2 + w, 0); x.scale(-1, 1); } x.drawImage(I, 0, j, w, 4, X + s, H - h + j + 6, w, 4); x.restore(); } }; put(W - w + 4, 0, 0); put(W - w - 34, 0, 1.4); put(-4, 1, .7); put(34, 1, 2.2); }
}
