// 2막 무인 WWE룸: 흰 매트의 링, 남색 앞치마와 금테, 심판석, 계단식 관객석, 검은 간판. 색과 도구는 로비(lobby.js) 것을 쓴다.
import { C } from './px.js';
import { vnoise as vn, hash as H } from './art/world.js';
import { S, R, T, tone, edge } from './scenery.js';
import { K, N, G, FLOOR, RUG, put, shade, trim, mould, panel, say, crest, door, glint, ART } from './lobby.js';
import { WWE } from './art/wweart.js';
import { TW, TH } from './field.js';
import { RING, WT, post, ropes } from './ring.js';
const { abs, round, hypot, sqrt, min } = Math, hs = a => a.map(C), pm = (a, n) => ((a % n) + n) % n;
Object.assign(ART, WWE);

const inRing = (x, y, m = 0) => x >= RING.x0 - m && x < RING.x1 + m && y >= RING.y0 - m && y < RING.y1 + m;

// ---------- 바닥 ----------
const FA = hs(['#f2e6d6', '#f5ebdd']), FB = hs(['#eaddcb', '#eee2d1']), FF = hs(['#dccdb8', '#e0d2be']), LN = C('#cdbaa2'), LNF = C('#bfac94'), HI = C('#faf2e6'), HIF = C('#e8dbc8');
const MA = hs(['#f6f7fa', '#fbfbfd']), MB = hs(['#edeff4', '#f1f3f7']), ML = C('#d5d9e4'), MH = C('#ffffff');
const RD = C('#3b4c81'), GO = hs(['#8d6428', '#e0b654', '#c4963f']), DOT = C('#6c82c0');
/** 입장 통로: 남색 카펫에 금실, 가운데 점선 */
const aisle = (x, y, e) => {
  if (e > -1.1) return GO[0]; if (e > -2.9) return H(x, y, 8) > .16 ? GO[1] : GO[2]; if (e > -5) return RD;
  if (e < -9 && abs(pm(x, 25) - 12) + abs(pm(y + 11, 22) - 11) < 2.4) return DOT; return tone(x, y, RUG);
};
export const wwePx = (x, y, e, put, chk, u, w) => {
  if (e < 0) return aisle(x, y, e); const m = inRing(x, y);
  if (e < 1) return C('#4a3b3a'); if (e < 3.2) return m ? C(e < 2 ? '#b4bacb' : '#d2d6e2') : C(e < 2 ? '#b09c85' : '#c9b69f');
  if (m) { if (u < 1 || w < 1) return ML; if (u < 2 || w < 2) return MH; const P = chk ? MA : MB; return P[vn(x * .02, y * .035, 42) > .58 ? 1 : 0]; }
  const a = min(u, TW - u), b = min(w, TH - w); if (a + b <= 4) return C(a + b === 4 ? '#1f2a52' : u >= TW - 4 && w > 4 || a + b < 2 && w ? '#4a5f9c' : '#33447a');
  if (u < 1 || w < 1) return put ? LN : LNF; if (u < 2 || w < 2) return put ? HI : HIF;
  return (put ? chk ? FA : FB : FF)[vn(x * .02, y * .034, 42) > .6 ? 1 : 0];
};

// ---------- 벽 ----------
const WAIST = 92, WL = ['#e6dccd', '#ede4d7'], LAMPS = [90, 268, 475, 674, 880];
/** 도트로 찍은 간판 글자 */
const BIG = {
  2: '.######.,########,##....##,......##,......##,.....###,....###.,...###..,..###...,.###....,###.....,########,########', 4: '.....###.,....####.,...#####.,..###.##.,.###..##.,###...##.,##....##.,#########,#########,......##.,......##.,......##.,......##.',
  시: '....##....##,....##....##,....##....##,....##....##,....##....##,...####...##,...####...##,..##..##..##,..##..##..##,.##....##.##,##......####,#........###,..........##',
  무: '..#########..,..#########..,..##.....##..,..##.....##..,..##.....##..,..#########..,..#########..,.............,#############,#############,.....###.....,.....###.....,.....###.....',
  인: '..####....##,.######...##,##....##..##,##....##..##,##....##..##,.######...##,..####....##,..........##,..##......##,..##........,..##........,..##########,..##########',
  W: '##....##....##,##....##....##,##....##....##,##....##....##,##...####...##,.##..####..##.,.##..####..##.,.##.##..##.##.,.##.##..##.##.,.####....####.,..###....###..,..###....###..,..###....###..',
  E: '########,########,##......,##......,##......,#######.,#######.,##......,##......,##......,##......,########,########', ' ': '....',
};
const big = (s, x, y, q, hi, lo) => { const L = [...s].map(k => BIG[k].split(',')), w = L.reduce((a, l) => a + l[0].length + 2, -2); let X = round(x - w / 2); for (const l of L) { l.forEach((t, j) => [...t].forEach((v, i) => { if (v === '#') S(X + i, y + j, l[j - 1]?.[i] !== '#' ? hi : l[j + 1]?.[i] !== '#' ? lo : q); })); X += l[0].length + 2; } };
/** 검은 간판: 금테 두 겹, 문장, 24시 무인 WWE, 학원 이름 */
function plaque(x, y, w = 160, h = 75) {
  mould(x - 4, y - 4, w + 8, h + 8); R(x - 2, y - 2, w + 4, h + 4, G[1]); R(x - 1, y - 1, w + 2, h + 2, K); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) S(x + a, y + b, pm(a + b * .7, 96) < 20 ? '#20222c' : '#15161e');
  R(x + 3, y + 3, w - 6, 1, G[1]); R(x + 3, y + h - 4, w - 6, 1, G[1]); R(x + 3, y + 3, 1, h - 6, G[1]); R(x + w - 4, y + 3, 1, h - 6, G[1]); for (const a of [3, w - 4]) for (const b of [3, h - 4]) S(x + a, y + b, G[3]);
  const c = x + w / 2; crest(c, y + 24, 1, { Wt: G[2], Sd: G[1], In: '#15161e', Ch: '#f6f2ea' }); big('24시 무인 WWE', c, y + 42, G[2], G[3], G[1]); R(x + 16, y + 58, w - 32, 1, G[0]); R(c - 4, y + 58, 9, 1, G[2]); say('BONGCHIDONG', c - 24, y + 65.5, G[2], { hi: G[3] }); say('ACADEMY', c + 36, y + 65.5, G[2], { hi: G[3] });
}
/** 금빛 세로살 벽장식 */
const slat = (x, y, w, h) => { mould(x - 2, y - 2, w + 4, h + 4); R(x, y, w, h, '#f4ecdf'); T(x, y, w, 3, '#6a5348', .22); for (let a = 3; a < w - 5; a += 6) { T(x + a + 4, y, 1, h, '#6a5348', .3); R(x + a, y, 4, h, G[1]); R(x + a, y, 1, h, G[3]); R(x + a + 1, y, 1, h, G[2]); R(x + a + 3, y, 1, h, G[0]); } };
/** 경기 사진 */
function photo(n, x, y) { const { rows } = ART[n], w = rows[0].length, h = rows.length; mould(x - 5, y - 5, w + 10, h + 10); R(x - 3, y - 3, w + 6, h + 6, G[1]); R(x - 2, y - 2, w + 4, h + 4, G[2]); R(x - 1, y - 1, w + 2, h + 2, K); put(n, x, y); }

// ---------- 관객석과 심판석 ----------
const Q = ['#2f3358', '#434a7c', '#565e96', '#7780b8'];
/** 앞에서 본 남색 의자 등받이 */
const seat = (x, y, w = 15, h = 18) => { R(x + 1, y, w - 2, h, K); R(x, y + 1, w, h - 1, K); R(x + 1, y + 1, w - 2, h - 2, Q[1]); R(x + 2, y + 1, w - 4, 1, Q[3]); R(x + 1, y + 2, 1, h - 4, Q[2]); R(x + w - 2, y + 2, 1, h - 3, Q[0]); R(x + 2, y + h - 6, w - 4, 1, Q[0]); R(x + 2, y + h - 5, w - 4, 3, Q[2]); };
/** 금테 두른 남색 앞판 */
const front = (x, y, w, h, n) => { R(x, y, w, h, K); R(x + 1, y + 1, w - 2, h - 2, N[1]); R(x + 1, y + 1, w - 2, 1, N[4]); R(x + 1, y + 2, w - 2, 1, N[2]); const p = (w - 6) / n; for (let i = 0; i < n; i++) panel(round(x + 5 + i * p), y + 6, round(p) - 4, h - 11); R(x + 1, y + h - 3, w - 2, 2, N[0]); };
const GL = ['#eef3f7', '#d3dce5', '#b5c1cf', '#8d9bb0'];
function stands() {
  const x = 598, w = 184; for (let i = 0; i < 6; i++) seat(x + 6 + i * 30, 70); R(x, 87, w, 1, K); R(x, 88, w, 3, GL[0]); R(x, 91, w, 14, GL[1]); for (let a = 0; a < w; a++) for (let b = 0; b < 14; b++) if (pm(a - b, 58) < 9) S(x + a, 91 + b, GL[0]);
  for (let i = 0; i < 6; i++) seat(x + 6 + i * 30, 88); T(x, 127, w + 28, 4, '#4a3540', .3); front(x, 104, w, 24, 4);
  for (let i = 0; i < 5; i++) { const y = 88 + i * 8; R(x + w, y, 26, 9, K); R(x + w, y + 1, 25, 3, GL[0]); R(x + w, y + 4, 25, 4, GL[2]); R(x + w, y + 7, 25, 1, GL[3]); } R(x + w + 25, 88, 1, 40, K);
}
/** 심판석: 흰 윗판, 종 셋과 마이크 셋 */
function desk(x, y, w = 176) {
  const h = 28; shade(x + w / 2, y + h + 4, w * .5, 3.4); for (const a of [.2, .5, .8]) seat(round(x + w * a) - 9, y - 17, 18, 19);
  front(x + 2, y + 5, w - 4, h - 1, 3); for (let b = 0; b < 8; b++) { const d = b < 5 ? round((4 - b) * .8) : 0; R(x + d, y + b - 1, w - d * 2, 1, K); if (b && b < 7) R(x + d + 1, y + b - 1, w - d * 2 - 2, 1, b > 4 ? '#c6c1c4' : b === 1 ? '#ffffff' : '#f3f1ef'); }
  for (const a of [.2, .5, .8]) { const c = round(x + w * a); R(c - 14, y - 2, 9, 5, K); R(c - 13, y + 1, 7, 1, '#4a4a58'); R(c - 12, y - 3, 5, 1, K); R(c - 13, y - 2, 7, 3, G[2]); R(c - 12, y - 2, 2, 1, G[3]); R(c - 10, y - 4, 1, 1, K); R(c + 9, y - 7, 1, 9, K); R(c + 8, y - 10, 3, 4, K); S(c + 8, y - 9, '#6a6a7c'); R(c + 7, y + 1, 5, 2, K); }
}
export function wweTop() {
  R(-20, -40, 1005, 43, '#d9cfc0'); R(-20, 3, 1005, FLOOR - 3, WL[0]);
  R(-20, 3, 1005, 8, N[1]); R(-20, 3, 1005, 1, N[4]); R(-20, 5, 1005, 1, N[2]); R(-20, 9, 1005, 1, G[1]); R(-20, 10, 1005, 1, K); T(-20, 11, 1005, 4, '#6a5348', .3);
  for (const x of LAMPS) { [[7, 3.6, 70, .3], [5, 2.7, 52, .34], [3, 1.8, 34, .42]].forEach(([w, g, h, k]) => T(x - 40, 11, 81, h, '#fffdf6', k, (a, b) => abs(a - 40) < w + sqrt(b) * g * (b > h - 7 ? 1 - ((b - h + 7) / 7) ** 2 : 1))); R(x - 6, 0, 13, 1, '#ffffff'); R(x - 5, 1, 11, 1, '#ffffff'); R(x - 3, 2, 7, 1, '#fff6dc'); }
  R(-20, WAIST, 1005, FLOOR - WAIST, N[1]); R(-20, WAIST - 2, 1005, 1, K); R(-20, WAIST - 1, 1005, 2, N[3]); R(-20, WAIST + 1, 1005, 1, G[1]); R(-20, WAIST + 2, 1005, 1, K); for (let x = -28; x < 985; x += 70) panel(x, 98, 62, 16);
  R(-20, 118, 1005, 6, N[0]); R(-20, 118, 1005, 1, N[3]); R(-20, 123, 1005, 1, K);
  slat(16, 18, 34, 66); slat(130, 18, 34, 66); plaque(188, 12); photo('down', 409, 35); photo('match', 608, 14); door(828);
  for (let b = 0; b < 16; b++) T(-20, FLOOR + b, 1005, 1, '#33447a', .2 * (1 - b / 16)); T(-20, FLOOR, 1005, 4, '#4a3540', .3); T(-20, FLOOR + 4, 1005, 4, '#4a3540', .12);
  stands(); desk(606, 143);
}

// ---------- 링 ----------
function ring() {
  const { x0, y0, x1, y1, foot } = RING, w = x1 - x0;
  // 링이 바닥에 지는 그늘
  T(x1 + 6, y0 + 20, 7, foot - y0 - 20, '#4a3a4e', .26, (a, b) => edge(x1 + 6 + a, y0 + 20 + b) > 0); T(x0 - 6, foot, w + 18, 4, '#4a3a4e', .32); T(x0 - 6, foot + 4, w + 18, 3, '#4a3a4e', .14);
  // 매트 가장자리
  R(x0 - 6, y0 - 5, w + 12, 5, K); R(x0 - 5, y0 - 4, w + 10, 3, N[2]); R(x0 - 5, y0 - 4, w + 10, 1, N[4]); T(x0, y0, w, 3, '#5a6080', .2);
  for (const [x, l] of [[x0 - 6, 0], [x1, 1]]) for (let y = y0 - 4; y < foot; y++) { if (edge(x + 3, y) < 3.2) continue; R(x, y, 6, 1, N[1]); S(x + (l ? 5 : 0), y, K); S(x + (l ? 0 : 5), y, y < y1 ? K : N[1]); S(x + 1, y, l ? N[2] : N[3]); }
  // 앞치마: 금테 남색 판 넷, 모서리마다 금 못
  R(x0 - 6, y1, w + 12, foot - y1, K); R(x0 - 5, y1, w + 10, 5, N[2]); R(x0 - 5, y1, w + 10, 1, N[4]); R(x0 - 5, y1 + 5, w + 10, 1, K); R(x0 - 5, y1 + 6, w + 10, foot - y1 - 7, N[1]); const n = 4, p = (w + 8) / n;
  for (let i = 0; i < n; i++) { const X = round(x0 - 3 + i * p), W = round(p) - 3; trim(X, y1 + 9, W, foot - y1 - 13); T(X + 1, y1 + 10, W - 2, foot - y1 - 15, N[3], .3, (a, b) => pm(a + b, 104) < 16); for (const a of [4, W - 6]) R(X + a, y1 + 12, 2, 2, G[2]); if (i) R(X - 2, y1 + 6, 1, foot - y1 - 7, K); }
  // 뒤쪽 로프와 기둥, 양옆 로프. 왼쪽은 통로가 지나가는 만큼 비운다
  for (const q of ropes(y0)) R(...q); for (const q of [...post(x0 + 1, y0 + 2, 1), ...post(x1 - 2, y0 + 2, -1)]) R(...q);
  const rope = (x, a, b) => { R(x - 1, a, 3, b - a, K); R(x, a, 2, b - a, WT[0]); R(x + 1, a, 1, b - a, WT[1]); }, pad = (x, y) => { R(x - 4, y, 10, 11, K); R(x - 3, y + 1, 8, 9, N[2]); R(x - 3, y + 1, 8, 2, N[4]); R(x - 3, y + 1, 2, 9, N[3]); };
  rope(x0, y0 + 3, 166); rope(x0, 226, y1); pad(x0, 162); pad(x0, 220); rope(x1 - 2, y0 + 3, y1);
  // 통로에서 링으로 올라가는 디딤판
  for (let i = 0; i < 4; i++) { const X = x0 - 36 + i * 10; for (let y = 170; y < 224; y++) { if (edge(X, y) > -3) continue; S(X, y, G[2]); S(X + 1, y, G[1]); for (let a = 2; a < 5; a++) T(X + a, y, 1, 1, '#1a2146', .5 - a * .08); } }
}
/** 뒤에서 본 링 앞 의자 */
function chair(x, y) { for (const a of [2, 15]) { R(x + a, y - 9, 3, 9, K); S(x + a + 1, y - 8, '#8a8fa6'); R(x + a + 1, y - 7, 1, 6, '#5d6280'); } R(x - 1, y - 14, 22, 6, K); R(x, y - 13, 20, 4, Q[0]); R(x, y - 13, 20, 1, Q[1]); R(x + 1, y - 34, 18, 22, K); R(x, y - 33, 20, 20, K); R(x + 1, y - 33, 18, 20, Q[1]); R(x + 2, y - 33, 16, 1, Q[3]); R(x + 1, y - 32, 1, 18, Q[2]); R(x + 18, y - 32, 1, 18, Q[0]); R(x + 4, y - 28, 12, 1, Q[0]); R(x + 4, y - 27, 12, 8, Q[2]); R(x + 4, y - 19, 12, 1, Q[0]); }
export function wweAfter() {
  ring(); for (const [x, y] of [[240, 150], [480, 224], [655, 240], [780, 210], [80, 160], [255, 372], [505, 372], [755, 372]]) glint(x, y, .5);
  for (const x of [105, 355, 605, 855]) { shade(x, 433, 62, 3.4); for (const a of [-60, -29, 2, 33]) chair(x + a + 3, 434); }
}
