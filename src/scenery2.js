// 2~5막의 땅과 뒤 풍경: 봉치동 밤거리(city) · 봉치동 로비(lobby, 그림은 lobby.js) · 봉치동 교실(class, 그림은 classroom.js) · 무인 WWE룸(wwe, 그림은 wwe.js) · 고봉리 마을(town) · 봉따정 숲(wood) · 봉우리 설산(peak). 도구는 scenery.js 것을 쓴다.
import { C, mix } from './px.js';
import { vnoise as vn, hash as H } from './art/world.js';
import { S, R, T, disc, txt, tone, edge } from './scenery.js';
import { along, TOTAL, cx, cy, GX, GY, HW } from './field.js';
import { lobbyPx, lobbyTop, lobbyAfter } from './lobby.js';
import { classPx, classTop, classAfter } from './classroom.js';
import { wwePx, wweTop, wweAfter } from './wwe.js';
const { min, max, floor, abs, round, sin, hypot } = Math, hs = a => a.map(C), pm = (a, n) => ((a % n) + n) % n;
/** 길을 따라 step 마다 f(x, y, 가로인가). 굽은 곳은 건너뛴다 */
const steps = (step, f, from = 0) => { for (let d = from; d < TOTAL - 30; d += step) { const [x, y] = along(d), [a, b] = along(d - 9), [p, q] = along(d + 9); if (abs(b - q) < .5) f(round(x), round(y), 1); else if (abs(a - p) < .5) f(round(x), round(y), 0); } };
const lines = (x, y, u, w) => (u < 1 || w < 1) && H(x >> 1, y >> 1, 6) > .12;

// ---------- 2막 봉치동 ----------
const RD = hs(['#66628a', '#5e5a80', '#6f6b94']), P1 = hs(['#b7adcf', '#aea4c6', '#c0b7d6']), P2 = hs(['#a69cc0', '#9d93b7', '#afa5c8']), P3 = hs(['#8d84a8', '#857ca0', '#958cb0']), PJ = C('#8b81a6'), PG = C('#736991'), CB = C('#dcd6ea'), CB1 = C('#b0a7c8'), CB2 = C('#4b4668');
const cityPx = (x, y, e, put, chk, u, w) => {
  if (e < 0) { const s = H(x, y, 7); if (HW + e > HW - 5 && HW + e < HW - 3.2 && H(x, y, 8) > .12) return C('#cfcbe4'); return s > .975 ? RD[2] : s < .03 ? C('#534f74') : tone(x, y, RD); }
  if (e < 4) return e < 1 ? CB1 : pm(x, 17) === 0 || pm(y, 15) === 0 ? CB1 : CB; if (e < 5) return CB2;
  if (put && (u < 1 || w < 1)) return PG; const h = H(floor((x - GX) / 10), floor((y - GY) / 11), 3); if (pm(u, 10) === 0 || pm(w, 11) === 0) return put ? PJ : C('#786f94'); const P = put ? chk ? P1 : P2 : P3; return h > .9 ? C(put ? '#c9b3c0' : '#998aa6') : P[h < .3 ? 1 : h > .72 ? 2 : 0];
};
const SIGNQ = [['#e2483e', '#fff6e0'], ['#2f7fd8', '#ffffff'], ['#ffc42e', '#5a2a1a'], ['#3fa060', '#ffffff'], ['#8a56d0', '#fff0ff'], ['#ff7eae', '#5a1a3a'], ['#f6f0e2', '#c2342c'], ['#20304f', '#ffd84a']];
/** 간판: 테두리 안쪽이 밝게 빛난다 */
const sign = (x, y, w, h, s, k, v) => { const [q, t] = SIGNQ[k % 8]; R(x - 1, y - 1, w + 2, h + 2, '#2b2444'); R(x, y, w, h, q); R(x, y, w, 1, mix(q, '#ffffff', .55)); R(x, y + h - 1, w, 1, mix(q, '#1b1024', .3)); T(x - 3, y + h + 1, w + 6, 4, q, .22); if (v) [...s].forEach((c, i) => txt(c, x + w / 2, y + 8 + i * 12, 10, 'Gal', t)); else txt(s, x + w / 2, y + h / 2, 10, 'Gal', t); };
/** 건물 하나: 층마다 창과 간판, 아래는 가게 */
function block(x, w, top, q, N, sd, food) {
  const y1 = 119, d = mix(q, '#2b2444', .3), l = mix(q, '#fff0dc', .28); for (let y = top; y < y1; y++) for (let a = 0; a < w; a++) S(x + a, y, vn((x + a) * .06, y * .07, sd) > .62 ? mix(q, l, .25) : q); R(x, top, w, 4, l); R(x, top + 4, w, 1, d); R(x, top, 1, y1 - top, l); R(x + w - 2, top, 2, y1 - top, d); T(x + w, top + 4, 3, y1 - top, '#1b1024', .3);
  const lit = ['#ffe6a0', '#ffd67c', '#cfeaff', '#7f7aa8', '#6b6694'], nx = max(2, floor((w - 12) / 19)), gx = (w - 10) / nx; let k = 0; for (let y = top + 11; y < 80; y += 31) { for (let i = 0; i < nx; i++) { const X = round(x + 6 + i * gx), W = round(gx - 4), h = H(i, floor(y), sd + 3), c = lit[h < .3 ? 0 : h < .48 ? 1 : h < .6 ? 2 : h < .8 ? 3 : 4]; if (y + 13 > 84) continue; R(X - 1, y - 1, W + 2, 14, '#3a3458'); R(X, y, W, 12, c); R(X, y, W, 1, mix(c, '#ffffff', .4)); R(X + (W >> 1), y, 1, 12, '#3a3458'); if (h < .48 && H(i, y, 5) > .5) { R(X + 2, y + 6, 4, 6, mix(c, '#5a3a4a', .55)); disc(X + 3, y + 5, 1, mix(c, '#5a3a4a', .55)); } R(X - 1, y + 12, W + 2, 2, l); } const s = N[k % N.length]; if (s && y + 29 < 76) { const sw = min(w - 14, s.length * 11 + 12); sign(x + round((w - sw) * (.25 + .5 * H(k, sd, 2))), y + 16, sw, 12, s, sd + k * 3); } k++; }
  const F = food || N[N.length - 1], Y = 90; R(x + 3, Y, w - 6, 29, '#3a3458'); R(x + 4, Y + 1, w - 8, 27, '#ffe9b0'); for (let a = 0; a < w - 8; a++) for (let b = 0; b < 27; b++) if ((a + b) % 23 < 3) S(x + 4 + a, Y + 1 + b, '#fff8dc'); for (let a = 24; a < w - 14; a += 24) R(x + 4 + a, Y + 1, 2, 27, '#5a4a6a'); for (let i = 0; i < floor((w - 34) / 11); i++) { const X = x + 28 + i * 11, z = H(i, sd, 9); R(X, Y + 20, 8, 8, ['#c96a4a', '#5f86c0', '#7fae5a', '#d9a03c'][floor(z * 4)]); R(X + 1, Y + 16, 6, 5, mix(['#c96a4a', '#5f86c0', '#7fae5a', '#d9a03c'][floor(z * 4)], '#ffffff', .4)); } R(x + 7, Y + 5, 15, 23, '#6a4a5a'); R(x + 8, Y + 6, 13, 22, '#bfe4f4'); R(x + 14, Y + 6, 1, 22, '#6a4a5a');
  const a0 = SIGNQ[(sd + 2) % 8][0]; for (let a = -2; a < w + 2; a++) { const q2 = floor((a + 2) / 7) % 2 ? '#fff6e6' : a0; for (let b = 0; b < 7; b++) S(x + a, Y - 1 + b, b === 0 ? mix(q2, '#ffffff', .5) : b > 5 ? mix(q2, '#3a1a3a', .35) : q2); } T(x + 2, Y + 6, w - 4, 3, '#1b1024', .35); sign(x + 5, Y - 15, w - 10, 13, F, sd + 5);
}
function cityTop(M) {
  for (let y = -40; y < 110; y++) for (let x = -20; x < 985; x++) S(x, y, H(x, y, 21) > .996 ? '#fff3c8' : y < 20 ? '#3b3568' : '#4a4078'); for (let i = 0; i < 30; i++) { const x = -20 + i * 34, h = 30 + floor(H(i, 1, 22) * 34); R(x, 70 - h, 32, h + 40, '#332d5c'); for (let b = 0; b < h; b += 7) for (let a = 4; a < 28; a += 6) if (H(i * 9 + a, b, 23) > .5) R(x + a, 74 - h + b, 3, 3, '#8f7f9c'); }
  const A = { city2: [['노래방', '당구장'], ['치킨', '맥주'], ['만화방', '오락실'], ['국밥', '만두'], ['고깃집', '곱창'], ['회식', '포차'], ['카페', '빙수']], city3: [['봉치은행', '증권'], ['안과', '치과'], ['고봉빌딩', '공인중개'], ['헬스장', '필라테스'], ['영화관', '볼링장'], ['백화점', '서점'], ['호텔', '뷔페']] }[M.id] || [], B = { city2: ['떡볶이', '치킨집', '붕어빵', '24시 국밥', '삼겹살', '포장마차', '와플'], city3: ['은행', '약국', '부동산', '편의점', '팝콘', '화장품', '카페'] }[M.id] || [];
  const W = [148, 126, 158, 118, 146, 132, 160], Q = ['#c98a7a', '#8f9ac8', '#d8bc94', '#9a82b8', '#b8c0d0', '#c97f96', '#86a8b0'], TP = [-14, 8, -20, 14, -8, 4, -18]; let x = -18; for (let i = 0; i < 7; i++) { const k = (i + (M.id === 'city2' ? 2 : M.id === 'city3' ? 4 : 0)) % 7; block(x, W[i], TP[k], Q[k], A[i], i * 3 + k, B[i]); if (i % 2) sign(x + W[i] - 15, 22, 13, 12 * A[i][0].length + 5, A[i][0], k + i, 1); x += W[i] + 1; }
  T(-20, 119, 1005, 7, '#2b1f44', .36); for (let i = 0; i < 7; i++) T(-10 + i * 146, 119, 120, 14, '#ffe0a0', .16, (a, b) => abs(a - 60) < 58 - b * 2);
}
const cityAfter = M => {
  steps(28, (x, y, h) => h ? R(x - 7, y - 1, 14, 2, '#ffd45a') : R(x - 1, y - 7, 2, 14, '#ffd45a'), 10); const zebra = (x, y, h) => { for (let k = -2; k < 3; k++) h ? R(x - 13, y + k * 8 - 2, 26, 5, '#eae6f6') : R(x + k * 8 - 2, y - 13, 5, 26, '#eae6f6'); };
  for (const [q, r, h] of { city2: [[13, 6, 1], [8.5, 3, 1], [15, 4.5, 0]], city3: [[4, 6, 1], [6.5, 3, 1], [11, 4.5, 0], [13, 6, 1]] }[M.id] || []) zebra(round(cx(q)), round(cy(r)), h);
  for (const [q, r] of { city2: [[17, 3], [6, 4.4]], city3: [[2, 4.6], [9, 3]] }[M.id] || []) { const x = round(cx(q)), y = round(cy(r)) + 12; disc(x, y, 7, '#474266', 5); disc(x, y, 6, '#7f7aa0', 4); for (let a = -4; a < 5; a += 2) R(x + a, y - 2, 1, 5, '#5a5578'); }
};

// ---------- 3막 고봉리 ----------
const DT = hs(['#dfb984', '#d3ab75', '#e9c795']), GA = hs(['#b0d86c', '#a5cf60', '#bbe07a']), GB = hs(['#9fca5a', '#95c150', '#aad467']), GF = hs(['#94c054', '#8ab64b', '#9dc85e']), GR = C('#86b046');
const townPx = (x, y, e, put, chk, u, w) => {
  const n = vn(x * .22, y * .22, 13) * 3.4 - 1.4, f = e + n; if (f < 0) { const h = HW + e, s = H(x >> 1, y >> 1, 7); if (s > .982) return C('#b48a58'); if (s < .012) return C('#f3dcb2'); if (h > 7 && h < 10.5) return tone(x, y, [DT[1], C('#c9a06a'), DT[0]]); return tone(x, y, DT); } if (f < 1.6) return C('#a67c48'); if (f < 3) return C('#7fa63e');
  if (put && lines(x, y, u, w)) return GR; const s = H(x, y >> 1, 5); if (s > .955) return put ? GA[2] : GF[2]; if (s < .045) return put ? GR : C('#7ea843'); return tone(x, y, put ? chk ? GA : GB : GF);
};
/** 밭: 이랑마다 채소. 논이면 물 위에 모 */
const farm = (x, y, w, h, k) => { R(x - 2, y - 2, w + 4, h + 4, '#7a5432'); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const j = b % 13; S(x + a, y + b, k === 'rice' ? vn((x + a) * .07, (y + b) * .2, 31) > .58 ? '#a4dbe6' : '#84c4d6' : j < 2 ? '#8d6038' : j < 5 ? '#c3935c' : vn(a * .2, b * .3, 32) > .5 ? '#b48250' : '#a97747'); } for (let b = k === 'rice' ? 4 : 8; b < h - 3; b += k === 'rice' ? 9 : 13) for (let a = 5; a < w - 4; a += k === 'rice' ? 8 : 12) { const X = x + a + (b % 2), Y = y + b; if (k === 'rice') { for (const [i, j] of [[0, 0], [0, -1], [0, -2], [-1, -3], [1, -3], [-2, -4], [2, -4]]) S(X + i, Y + j, j < -2 ? '#8fce58' : '#5f9e3c'); } else if (k === 'cab') { disc(X, Y - 2, 4, '#3f7a34', 3); disc(X, Y - 3, 3, '#86c65a', 2); disc(X - 1, Y - 3, 1, '#cdeea0', 1); } else { disc(X, Y - 2, 3, '#4f8f3a', 2); R(X - 1, Y - 3, 3, 3, '#ee6a3a'); S(X - 1, Y - 3, '#ffb088'); } } T(x, y, w, 2, '#4a2a1a', .3); };
const FLW = ['#ffffff', '#ffd23c', '#ff9cb8', '#a8b8ff'], bloom = (n, ok) => { for (let i = 0; i < n; i++) { const x = floor(H(i, 1, 41) * 960), y = floor(H(i, 2, 41) * 440), q = FLW[floor(H(i, 3, 41) * 4)]; if (edge(x, y) < 6 || ok && !ok(x, y)) continue; S(x - 1, y, q); S(x + 1, y, q); S(x, y - 1, q); S(x, y + 1, q); S(x, y, q === '#ffd23c' ? '#c9661f' : '#ffc21f'); S(x, y + 2, '#5f8c34'); } };
function townTop(M) {
  const A = { town1: [[96, 440, 300, 80, 'cab'], [560, 440, 330, 80, 'car']], town2: [[420, 34, 210, 74, 'rice'], [90, 440, 620, 80, 'rice']], town3: [[90, 444, 780, 70, 'cab']] }[M.id] || []; for (const a of A) farm(...a);
  for (const [x, w] of { town1: [[118, 144], [310, 126], [488, 146], [676, 128]], town2: [[70, 116], [206, 124], [728, 146]], town3: [[388, 186], [200, 124], [636, 128], [48, 120], [828, 116]] }[M.id] || []) { T(x, 116, w, 14, '#5f7d30', .5, (a, b) => hypot((a - w / 2) / (w / 2), (b - 6) / 8) < 1); }
  if (M.id === 'town3') for (let y = 128; y < 142; y++) for (let x = 440; x < 524; x++) if (edge(x, y) > 4) S(x, y, tone(x, y, DT)); bloom(260);
}

// ---------- 4막 봉따정 ----------
const MD = hs(['#b39a74', '#a68d68', '#bfa782']), WA = hs(['#8ec084', '#84b77b', '#99ca8e']), WB = hs(['#7cb077', '#73a66e', '#87ba81']), WF = hs(['#639a69', '#5a9060', '#6ca472']), WR = C('#639163');
const woodPx = (x, y, e, put, chk, u, w) => {
  const f = e + vn(x * .2, y * .2, 17) * 3.6 - 1.4; if (f < 0) { const s = H(x >> 1, y >> 1, 7); if (s > .98) return C('#d3bd98'); if (s < .02) return C('#866d4e'); return tone(x, y, MD); } if (f < 1.6) return C('#7c6245'); if (f < 3.2) return C('#588a56');
  if (put && lines(x, y, u, w)) return WR; const s = H(x, y >> 1, 5); if (s > .95) return put ? WA[2] : WF[2]; if (s < .05) return put ? WR : C('#4f8357'); return tone(x, y, put ? chk ? WA : WB : WF);
};
const shroom = (x, y, q) => { R(x - 1, y - 2, 2, 4, '#fff0dc'); for (const [a, b, v] of [[-3, -3, 7], [-2, -4, 5], [-1, -5, 3]]) R(x + a, y + b, v, 1, q); S(x - 1, y - 4, '#ffffff'); S(x + 2, y - 3, '#ffffff'); T(x - 3, y + 2, 7, 1, '#2f5a3c', .5); }, fern = (x, y) => { for (const [a, b] of [[0, 0], [0, -1], [0, -2], [0, -3], [-1, -4], [1, -4], [-2, -2], [-3, -3], [2, -2], [3, -3], [-3, -1], [3, -1], [-4, -2], [4, -2]]) S(x + a, y + b, b < -2 ? '#a5d890' : '#4f8c55'); };
function woodAfter() {
  steps(72, (x, y, h) => { const L = 38; if (h) { R(x - 3, y - L / 2, 7, L, '#5f4229'); R(x - 2, y - L / 2 + 1, 5, L - 2, '#a5784a'); R(x - 2, y - L / 2 + 1, 2, L - 2, '#c79a66'); disc(x, y + L / 2 - 2, 2, '#e2bd88'); T(x + 4, y - L / 2 + 2, 2, L - 3, '#4a3020', .3); } else { R(x - L / 2, y - 3, L, 7, '#5f4229'); R(x - L / 2 + 1, y - 2, L - 2, 5, '#a5784a'); R(x - L / 2 + 1, y - 2, L - 2, 2, '#c79a66'); T(x - L / 2 + 1, y + 4, L - 2, 2, '#4a3020', .34); } }, 18);
  for (let i = 0; i < 300; i++) { const x = floor(H(i, 1, 51) * 960), y = floor(H(i, 2, 51) * 440), z = H(i, 3, 51); if (edge(x, y) < 7) continue; if (z < .12) shroom(x, y, z < .06 ? '#e2584a' : '#c98ae0'); else if (z < .42) fern(x, y); else { const q = ['#cfe88a', '#e8c86a', '#9fd8b0'][i % 3]; S(x, y, q); S(x + 1, y, q); S(x, y + 1, mix(q, '#3a5a3a', .4)); } }
}

// ---------- 5막 봉우리 ----------
const SA = hs(['#f2f6ff', '#e9effc', '#fbfdff']), SB = hs(['#e2eaf9', '#d8e2f5', '#eaf1fc']), SF = hs(['#d5dff3', '#ccd7ef', '#dee7f7']), SL = C('#c2cfeb'), IA = hs(['#c6ebf8', '#b8e2f4', '#d5f3fc']), IB = hs(['#b4def0', '#a7d5eb', '#c2e7f6']), IL = C('#90c0dc'), KO = hs(['#b3b8d2', '#a8adc9', '#bec3da']), KJ = C('#868bab');
const icy = (q, r) => q > 4 && q < 14 && r > 3 && r < 7;
const peakPx = (x, y, e, put, chk, u, w, q, r, M) => {
  const lake = M.id === 'peak2'; if (e < 0) { if (lake) { const c = abs(vn(x * .035, y * .045, 61) - .5) < .012 || abs(vn(x * .05 + 40, y * .04, 62) - .5) < .009; return c ? C('#f4fcff') : tone(x, y, [C('#86c0e2'), C('#78b3d9'), C('#98cfeb')]); } const j = floor(y / 11), o = floor(H(j, 0, 63) * 40), i = floor((x + o) / 17), a = pm(x + o, 17), b = pm(y, 11), h = H(i, j, 64); if (a === 0 || b === 0) return h > .5 ? C('#dfe6f6') : KJ; return h > .82 && b < 5 ? C('#e8eefb') : KO[h < .3 ? 1 : h > .62 ? 2 : 0]; }
  if (e < 1) return C(lake ? '#7fb4d6' : '#8088ac'); if (e < 4) return C(e < 2 ? '#ffffff' : '#f5f9ff'); if (e < 5.4) return C('#b9c7e6'); const ice = lake && put && icy(q, r); if (put && lines(x, y, u, w)) return ice ? IL : SL; const s = H(x, y, 5); if (ice) return abs(vn(x * .05, y * .06, 65) - .5) < .014 ? C('#f0fbff') : tone(x, y, chk ? IA : IB); if (s > .985) return C('#ffffff'); if (s < .012) return SL; return tone(x, y, put ? chk ? SA : SB : SF);
};
/** 뒤로 겹친 산줄기: 밤하늘, 먼 산, 눈 덮인 바위산 */
function peakTop(M) {
  for (let y = -40; y < 118; y++) for (let x = -20; x < 985; x++) { const k = (y + 40) / 150, a = vn(x * .012, y * .03, 71), g = max(0, 1 - abs(y - 14 - sin(x * .012) * 14) / 26) * max(0, a - .3) * 1.1; let q = mix('#3a3f7c', '#8f94d0', min(1, k * 1.05)); if (g > .05) q = mix(q, a > .6 ? '#9ff0d0' : '#c8a8f4', min(.6, g)); if (H(x, y, 72) > .9965 && y < 60) q = '#ffffff'; S(x, y, q); }
  const range = (y0, am, f, sd, C0, C1, C2, snow) => { for (let x = -20; x < 985; x++) { const p = abs(pm(x * f + sd * 13, 2) - 1), p2 = abs(pm(x * f * 2.3 + sd * 7, 2) - 1), t = y0 - (p * .72 + p2 * .28) * am - vn(x * .13, sd, 73) * 7, dir = pm(x * f + sd * 13, 2) < 1 ? 1 : 0; for (let y = floor(t); y < 124; y++) { const d = y - t, z = vn(x * .16 + y * .1, y * .13, sd + 74), cap = snow + z * 26 - 8; S(x, y, d < 1.4 ? '#ffffff' : d < cap ? dir ? '#f7faff' : '#ccd8f2' : z > .55 ? C2 : dir ? C1 : C0); } } };
  range(92, 74, .0092, 1, '#7f86ba', '#959cca', '#8b92c2', 18); range(120, M.id === 'peak3' ? 88 : 62, .0135, M.id === 'peak2' ? 5 : 3, '#686e9c', '#8389b4', '#7379a6', 24); for (let y = 108; y < 130; y++) for (let x = -20; x < 985; x++) if (y > 113 + vn(x * .05, 3, 75) * 12) S(x, y, tone(x, y, SF)); T(-20, 126, 1005, 3, '#ffffff', .4);
}
const peakAfter = () => { for (let i = 0; i < 90; i++) { const x = floor(H(i, 1, 81) * 960), y = 130 + floor(H(i, 2, 81) * 306), z = H(i, 3, 81); if (edge(x, y) < 7) continue; if (z < .4) { R(x - 2, y, 5, 1, '#c3cfea'); R(x - 1, y - 1, 3, 1, '#ffffff'); } else { S(x, y, '#ffffff'); S(x - 1, y + 1, '#ffffff'); S(x + 1, y + 1, '#ffffff'); S(x, y + 2, '#ffffff'); S(x, y + 1, '#a8c8f4'); } }  };

/** 막마다: 칸 하나의 색, 덩어리 받침 색, 뒤 풍경 */
export const LANDS = {
  city: { px: cityPx, sh: ['#241d40', .5, .26], pad: ['#6a5f92', '#e9e2f6', '#6a5f92', '#a79ac6', '#8f82b2', '#9b8ebc', '#fff0b4'], top: cityTop, after: cityAfter },
  lobby: { px: lobbyPx, sh: ['#1a2146', .3, .14], pad: ['#1f2950', '#e3b956', '#2a3765', '#465a94', '#3a4c82', '#40538b', '#ffe49a'], top: lobbyTop, after: lobbyAfter },
  class: { px: classPx, sh: ['#1a2146', .3, .14], pad: ['#1f2950', '#e3b956', '#2a3765', '#465a94', '#3a4c82', '#40538b', '#ffe49a'], top: classTop, after: classAfter },
  wwe: { px: wwePx, sh: ['#1a2146', .3, .14], pad: ['#1f2950', '#e3b956', '#2a3765', '#465a94', '#3a4c82', '#40538b', '#ffe49a'], top: wweTop, after: wweAfter },
  town: { px: townPx, sh: ['#5a3a20', .34, .16], pad: ['#8f8a86', '#e6e0d2', '#8f8a86', '#d2cab8', '#beb5a2', '#c8bfac', '#fff6d8'], top: townTop },
  wood: { px: woodPx, sh: ['#3a2418', .4, .2], pad: ['#5f7466', '#cfd8c4', '#5f7466', '#a9b8a0', '#94a58c', '#9eae96', '#f2ffd0'], top: () => { }, after: woodAfter },
  peak: { px: peakPx, sh: ['#4a5288', .4, .2], pad: ['#7a86b8', '#ffffff', '#7a86b8', '#cfdcf4', '#b6c6e8', '#c2d0ee', '#ffffff'], top: peakTop, after: peakAfter, V: [['#8fd8ff', '#e2f7ff', '#ffffff'], ['#b8a4ff', '#ece4ff', '#ffffff'], ['#ffb0dc', '#ffe4f4', '#ffffff'], ['#7ff0e0', '#dcfff8', '#ffffff'], ['#a8c4ff', '#eaf1ff', '#ffffff']] },
};
