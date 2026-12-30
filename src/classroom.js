// 2막 봉치동 교실: 흰 바닥, 남색 허리판, 앞벽의 흰 스크린과 액자 둘, 교탁, 의자 둘씩 달린 2인용 책상. 색과 도구는 로비(lobby.js) 것을 쓴다.
import { C, mix } from './px.js';
import { vnoise as vn, hash as H } from './art/world.js';
import { S, R, T, tone, edge } from './scenery.js';
import { CLASS } from './art/classart.js';
import { K, N, G, FLOOR, RUG, ART, put, shade, trim, mould, panel, say, crest, door, glint } from './lobby.js';
const { floor, abs, round, hypot, sqrt } = Math, hs = a => a.map(C), pm = (a, n) => ((a % n) + n) % n;
Object.assign(ART, CLASS);

// ---------- 바닥 ----------
const FA = hs(['#f0eae0', '#f3eee5']), FB = hs(['#e7e0d5', '#eae4da']), FF = hs(['#d6cec2', '#d9d1c6']), LN = C('#c6bcae'), LNF = C('#b9ae9f'), HI = C('#f8f4ec'), HIF = C('#e1d9cd'), CR = C('#a3988c');
const RD = C('#3b4c81'), RL = C('#5a70ad'), GO = hs(['#8d6428', '#e0b654', '#c4963f']);
/** 남색 카펫: 금실 한 줄, 안쪽은 가는 빗금 격자 */
const rug = (x, y, e) => {
  if (e > -1.1) return GO[0]; if (e > -2.9) return H(x, y, 8) > .16 ? GO[1] : GO[2]; if (e > -6) return RD; if (e > -7.1) return RL;
  return pm(x + y, 16) === 0 || pm(x - y, 16) === 0 ? RD : tone(x, y, RUG);
};
/** 흰 바닥 타일: 가는 줄눈만 두어 깔끔하게. 놓을 수 있는 칸은 더 밝다 */
export const classPx = (x, y, e, put, chk, u, w) => {
  if (e < 0) return rug(x, y, e); if (e < 1) return C('#4a3b3a'); if (e < 3.2) return C(e < 2 ? '#b3a797' : '#cbc1b3');
  if (u < 1 && w < 3 || w < 1 && u < 3) return CR; if (u < 1 || w < 1) return put ? LN : LNF; if (u < 2 || w < 2) return put ? HI : HIF;
  const n = vn(x * .018, y * .03, 42), P = put ? chk ? FA : FB : FF; return P[n > .6 ? 1 : 0];
};

// ---------- 앞벽 ----------
/** 허리판이 시작하는 높이 */
const WAIST = 92, WL = ['#ede5d7', '#f3ecdf'], LAMPS = [52, 128, 272, 376, 480, 584, 679, 802, 946];
/** 벽 기둥: 앞으로 조금 나온 벽 */
const pillar = (x, w) => { T(x + w, 11, 5, FLOOR - 11, '#6a5348', .22); R(x, 11, w, WAIST - 11, WL[1]); R(x, 11, 1, WAIST - 11, '#fbf6ec'); R(x + w - 2, 11, 2, WAIST - 11, '#d3c8b6'); R(x - 1, 3, w + 2, 8, N[2]); R(x - 1, 3, w + 2, 1, N[4]); R(x - 1, 9, w + 2, 1, G[1]); R(x - 1, 10, w + 2, 1, K); T(x, 11, w, 4, '#6a5348', .3); R(x - 1, WAIST - 2, w + 2, FLOOR - WAIST + 2, K); R(x, WAIST - 1, w, 2, N[4]); R(x, WAIST + 1, w, 1, G[1]); R(x, WAIST + 2, w, FLOOR - WAIST - 3, N[2]); R(x, WAIST + 2, 1, FLOOR - WAIST - 3, N[3]); R(x, 118, w, 5, N[1]); R(x, 118, w, 1, N[3]); };
/** 흰 스크린: 얇은 남색 틀, 아래쪽 봉 */
function screen(x, y, w, h) {
  T(x + 2, y + 3, w + 2, h + 3, '#5a4a4e', .3); R(x - 1, y - 1, w + 2, h + 2, K); R(x, y, w, h, N[2]); R(x, y, w, 1, N[4]); R(x, y, 1, h, N[3]); R(x + 3, y + 3, w - 6, h - 7, K);
  for (let b = 0; b < h - 9; b++) for (let a = 0; a < w - 8; a++) { const k = (a + b * 1.3) % 178; S(x + 4 + a, y + 4 + b, b === 0 ? '#aeb7c6' : k > 40 && k < 74 || k > 82 && k < 88 ? '#d6dde6' : '#cbd3de'); }
  R(x - 3, y + h - 3, w + 6, 5, K); R(x - 2, y + h - 2, w + 4, 3, N[2]); R(x - 2, y + h - 2, w + 4, 1, N[4]);
}
/** 봉치동 액자: 남색 문장과 큰 글자 */
function sign(x, y) {
  const w = 58, h = 71; mould(x - 3, y - 3, w + 6, h + 6); R(x - 1, y - 1, w + 2, h + 2, K); R(x, y, w, h, '#fbf8f1'); T(x, y, w, 2, '#6a5348', .22); T(x, y, 2, h, '#6a5348', .14);
  crest(x + 29, y + 23, 1, { Wt: '#222e55', Sd: '#6f7fae', In: '#222e55', Ch: '#fbf8f1' }); say('ㅂ치동', x + 29, y + 51.5, '#1c2440', { g: 2 }); R(x + 9, y + 64, 41, 1, '#c9a878'); S(x + 29, y + 63, '#b08a50'); S(x + 29, y + 65, '#b08a50');
}
/** 원장님 초상화 */
function portrait(x, y) { const { rows } = ART.chief, w = rows[0].length, h = rows.length; T(x + 1, y + 2, w + 7, h + 7, '#5a4a4e', .3); R(x - 5, y - 5, w + 10, h + 10, K); trim(x - 4, y - 4, w + 8, h + 8, 3); R(x - 1, y - 1, w + 2, h + 2, K); put('chief', x, y); }
/** 나무 색: 어두운 데부터 밝은 데까지 */
const W = ['#3f2623', '#553329', '#6a4236', '#744a3c', '#835646', '#a97760'];
/** 교탁: 앞에서 본 넓은 나무 책상 */
function lectern(x, y, w = 148) {
  const x0 = round(x - w / 2), t = y - 41; shade(x, y - 1, w * .49, 3.4);
  R(x0 + 3, t + 11, w - 6, 30, K); R(x0 + 4, t + 12, w - 8, 28, W[2]); T(x0 + 4, t + 12, w - 8, 3, K, .45);
  for (const [a, b] of [[8, 40], [50, 48], [100, 40]]) { R(x0 + a, t + 18, b, 18, W[0]); R(x0 + a + 1, t + 19, b - 2, 16, W[1]); R(x0 + a, t + 36, b, 1, W[4]); T(x0 + a + 1, t + 19, b - 2, 2, K, .3); } R(x0 + 4, t + 39, w - 8, 1, W[0]);
  for (let b = 0; b < 13; b++) { const d = b < 8 ? round((7 - b) * .8) : 0; R(x0 + d, t + b, w - d * 2, 1, K); if (b && b < 12) for (let a = d + 1; a < w - d - 1; a++) S(x0 + a, t + b, b > 8 ? W[1] : b === 8 ? W[5] : b === 1 ? W[4] : vn(a * .05, b * .8, 47) > .62 ? W[4] : W[3]); }
  // 출석부와 분필 대신 놓인 종이
  R(x - 11, t + 1, 17, 6, K); R(x - 10, t + 2, 15, 4, '#fbf8f1'); R(x - 8, t + 3, 9, 1, '#a8a2b4'); R(x + 14, t - 1, 13, 8, K); R(x + 15, t, 11, 6, N[3]); R(x + 15, t, 11, 1, N[4]); R(x + 15, t + 5, 11, 1, '#f3ecdf'); R(x + 23, t, 1, 5, G[2]);
}
export function classTop() {
  R(-20, -40, 1005, 43, '#ddd4c5'); R(-20, 3, 1005, FLOOR - 3, WL[0]);
  R(-20, 3, 1005, 8, N[1]); R(-20, 3, 1005, 1, N[4]); R(-20, 5, 1005, 1, N[2]); R(-20, 9, 1005, 1, G[1]); R(-20, 10, 1005, 1, K); T(-20, 11, 1005, 4, '#6a5348', .3);
  for (const x of LAMPS) { if (x < 176 && x > 20) [[7, 3.6, 72, .3], [5, 2.7, 54, .34], [3, 1.8, 34, .42]].forEach(([w, g, h, k]) => T(x - 40, 11, 81, h, '#fffdf6', k, (a, b) => abs(a - 40) < w + sqrt(b) * g * (b > h - 7 ? 1 - ((b - h + 7) / 7) ** 2 : 1))); R(x - 6, 0, 13, 1, '#ffffff'); R(x - 5, 1, 11, 1, '#ffffff'); R(x - 3, 2, 7, 1, '#fff6dc'); }
  R(-20, WAIST, 1005, FLOOR - WAIST, N[1]); R(-20, WAIST - 2, 1005, 1, K); R(-20, WAIST - 1, 1005, 2, N[3]); R(-20, WAIST + 1, 1005, 1, G[1]); R(-20, WAIST + 2, 1005, 1, K); for (const x of [-32, 38, 108, 204, 274, 344, 554, 624, 694, 932]) panel(x, 98, 62, 16);
  R(-20, 118, 1005, 6, N[0]); R(-20, 118, 1005, 1, N[3]); R(-20, 123, 1005, 1, K);
  pillar(176, 22); pillar(762, 22); door(820);
  screen(346, 14, 268, 74); sign(243, 16); portrait(651, 19);
  for (let b = 0; b < 16; b++) T(-20, FLOOR + b, 1005, 1, '#33447a', .2 * (1 - b / 16)); T(-20, FLOOR, 1005, 4, '#4a3540', .3); T(-20, FLOOR + 4, 1005, 4, '#4a3540', .12);
  lectern(480, 142);
}

// ---------- 책상 줄 ----------
/** 의자: 정면에서 본 납작한 모양. 둥근 등받이, 짙은 방석, 곧은 다리 둘. (x, y) 는 바닥에 닿는 가운데 */
function chair(x, y) {
  const x0 = x - 12, t = y - 38; for (const a of [2, 17]) { R(x0 + a, t + 4, 5, 34, K); R(x0 + a + 1, t + 4, 3, 33, W[2]); R(x0 + a + 1, t + 4, 1, 33, W[4]); }
  for (let b = 0; b < 11; b++) { const d = [3, 1, 1, 0, 0, 0, 0, 0, 1, 2, 4][b]; R(x0 + d, t + b, 24 - d * 2, 1, K); if (b && b < 10) R(x0 + d + 1, t + b, 22 - d * 2, 1, b === 1 ? '#c08a68' : b < 4 ? W[5] : b > 7 ? W[2] : '#8f5f4c'); }
  R(x0 + 1, t + 15, 22, 7, K); S(x0 + 1, t + 15, W[2]); S(x0 + 22, t + 15, W[2]); R(x0 + 2, t + 16, 20, 5, '#34333f'); R(x0 + 2, t + 16, 20, 1, '#5b5a69'); R(x0 + 2, t + 20, 20, 1, '#272630'); R(x0 + 2, t + 22, 20, 3, K); R(x0 + 3, t + 22, 18, 2, W[3]); R(x0 + 3, t + 22, 18, 1, W[5]);
}
/** 2인용 책상: 교탁과 같은 시점의 납작한 앞모습에 의자 둘 */
function pair(x, y, w = 92) {
  const x0 = x - w / 2, t = y - 43; shade(x, y + 1, w * .47, 3.4); for (const a of [3, w - 9]) { R(x0 + a, t + 9, 6, 32, K); R(x0 + a + 1, t + 9, 4, 31, W[2]); R(x0 + a + 1, t + 9, 1, 31, W[4]); }
  R(x0 + 9, t + 9, w - 18, 21, K); R(x0 + 9, t + 9, w - 18, 20, W[0]); T(x0 + 9, t + 9, w - 18, 3, K, .45); R(x0 + w / 2 - 1, t + 9, 2, 20, W[1]);
  for (let b = 0; b < 10; b++) { const d = b < 6 ? round((5 - b) * .6) : 0; R(x0 + d, t + b, w - d * 2, 1, K); if (b && b < 9) for (let a = d + 1; a < w - d - 1; a++) S(x0 + a, t + b, b > 6 ? W[1] : b === 6 ? W[5] : b === 1 ? W[4] : a === w / 2 ? W[2] : vn(a * .05 + x, b * .8, 47) > .62 ? W[4] : W[3]); }
  chair(x - 21, y + 2); chair(x + 21, y + 2);
}
export function classAfter() {
  for (const [x, y] of [[230, 172], [480, 262], [705, 196], [205, 350], [430, 372], [655, 372], [880, 350]]) glint(x, y, .6);
  for (const [x, y] of [[105, 214], [905, 302], [105, 433], [305, 433], [505, 433], [705, 433], [905, 433]]) pair(x, y);
}
