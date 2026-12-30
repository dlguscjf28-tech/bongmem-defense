// 자리 아이콘 한 벌(13×13): 길 위는 보도블록, 길 옆은 풀 덮인 땅, 비행은 날개. 카드와 도감에 쓴다. 10×8 작은 날개는 전투 중 체력바 옆에, 16×16 날개는 땅에 찍힌 비행 표시에 쓴다.
import { Px, C } from '../px.js'; import { PAL } from './roles.js';
export const WMAP = ['................', 'kk..........kkk.', 'kwkk......kkwwwk', 'kwwwkkkkkkwwwwwk', '.kwwwwwwwwwwwwwk', '.kbwwwwwwwwwwwwk', '..kkbwwwwwwwwwwk', '..kwkbwwwwwwwwbk', '..kbwwbwwwwwwwbk', '...kbbwwbwwwwbk.', '....kkbwwbwwbbk.', '....kbwwbwwbbk..', '.....kbbwwbbk...', '......kkbbbk....', '........kkk.....', '................'];
/** k 외곽선, w 밝은 색, b 그늘, d·e 흙, h 돌 모서리 빛 */
const SEATS = {
  road: ['.............', '.............', '..kkkkkkkkk..', '.khhehhhhehk.', '.khwewwwwewk.', 'keeeeeeeeeeek', 'khhhehhhehhhk', 'khwwewwwewwwk', 'kwwwewwwewwwk', 'kbbbbbbbbbbbk', 'kbbdbbbdbbbdk', 'kdddddddddddk', '.kkkkkkkkkkk.'],
  lawn: ['.............', '..k...k...k..', '.kwk.kwk.kwk.', '.kwwkwwwkwwk.', 'kwwwwwwwwwwwk', 'kwbwwbwwwbwwk', 'kbbbwbbbwbbbk', 'kebbebbbebbek', 'keeeeeeeeeeek', 'kedeeeedeeeek', 'kdddddddddddk', '.kkkkkkkkkkk.', '.............'],
  wing: ['.............', 'kk.......kkk.', 'kwkk...kkwwwk', 'kwwwkkkwwwwwk', '.kwwwwwwwwwwk', '.kbwwwwwwwwwk', '..kkbwwwwwwbk', '..kwwbwwwwwbk', '..kbbwwbwwbk.', '...kkbwwbbbk.', '....kbbwbbk..', '.....kkkkk...', '.............'],
};
const TONE = { road: { k: 0xff3a2420, h: 0xfffffcf8, w: 0xffeedcd4, e: 0xffa8887c, b: 0xffb09086, d: 0xff84645c }, lawn: { k: 0xff14284e, w: 0xff9cf4c8, b: 0xff4cb464, e: 0xff62a0dc, d: 0xff3c74b4 }, wing: { k: 0xff4e2618, w: 0xffffffff, b: 0xffffc48a } };
const draw = (L, C) => { const w = L[0].length, P = new Px(w, L.length); L.forEach((r, y) => [...r].forEach((c, x) => { if (C[c]) P.c[y * w + x] = C[c]; })); return P; };
export const seat13 = k => draw(SEATS[k], TONE[k]);
/** 때리는 적 표시(16×16): 땅 위의 적은 장화, 비행 적은 날개. 픽셀랩 후보 64장씩에서 고른 그림(장화 9번, 날개 0번)을 몇 가지 색으로 모으고, 끊긴 외곽선을 포지션 아이콘과 같은 한 색으로 이었다 */
const HITS = {
  land: ['................', '...KKKKKK.......', '..KabKKabK......', '..KfeecddK......', '..KfeeccdK......', '...KeeccK.......', '...KdccbK.......', '...KeKWKbK......', '..KcKWKqKKKK....', '..KdeKqKabbcK...', '..KddefcbbbbbK..', '..KfddedddddcK..', '..KfffKffeeefK..', '...KKK.KKKKKK...', '................', '................'],
  sky: ['................', '.............KK.', '............KWK.', '..........KKWWK.', '......KKKKWWPK..', '.....KWWWWWPMWK.', '....KWWWWLMMPWK.', '...KWWWLMWWPDK..', '...KWWLPWPMDDK..', '...KWLWWLMWWPK..', '...KWLPMMWWLK...', '..KWWMMPWLKK....', '.KPWDLPWMMK.....', '.KLKKKLMKK......', '..K...KK........', '................'],
};
const HIT = Object.fromEntries(Object.entries({ K: PAL.K, a: '#f2a552', b: '#d97f36', c: '#b05c2e', d: '#8f452a', e: '#703122', f: '#521f24', q: '#dcc3b4', W: '#ffffff', P: '#dcf7ff', L: '#8adcff', M: '#4bbdf0', D: '#2b7fbd' }).map(([k, v]) => [k, C(v)]));
export const hit16 = k => draw(HITS[k], HIT);
/** 체력바와 키를 맞춘 작은 날개 */
const MINI = ['kk.....kkk', 'kwkkkkkwwk', '.kwwwwwwwk', '.kbwwwwwwk', '..kwbwwwbk', '..kbwbwbk.', '...kkbbk..', '.....kk...'];
export const wingS = () => draw(MINI, TONE.wing);
