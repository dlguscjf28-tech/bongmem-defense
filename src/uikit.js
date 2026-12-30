// 화면 조각을 만드는 도구. 크기는 모두 도트(--u), 화면은 960×540 도트(1920×1080).
import { heroSet } from './art/heroes.js';
import { mini } from './art/mini.js';
import { icon } from './art/ui.js';
import { roleIcon } from './art/roles.js';
import { plate, slab, rim, sheet, board, hem, horn, big, cloth, banner, CREAM } from './art/frame.js';
import { seat13, hit16 } from './art/wing.js';
import { aura, hue, SCENE } from './art/aura.js';
import { ART, shrink } from './art/pack.js';
import { UNIT, ROLE, seat } from './units.js';
import { MEM } from './members.js';
import { liveSet, bossMini, bigSet } from './art/mobs.js';
import { cursors } from './art/cursor.js'; import { riceBig, riceMini } from './art/rice.js'; import { coreBig, coreMini, corePips } from './art/core.js';
import { SKILL_ART } from './art/skillart.js';
import { VP } from './vp.js';
import { Px } from './px.js';
const SK = SKILL_ART.indexOf('ul_gobong'), C0 = {}, { max } = Math;
export const u = P => (P.canvas ? P.canvas() : P).toDataURL();
/** 그림 한 장. key 로 기억해 두고 다시 쓴다 */
export const pic = (key, f, c = '', s = '', q = 'u') => { const e = C0[key] ||= (P => [u(P), P.w ?? P.width, P.h ?? P.height])(f()); return `<img class="${c}" draggable="false" src="${e[0]}" style="width:calc(${e[1]}*var(--${q}));height:calc(${e[2]}*var(--${q}));${s}">`; };
/** 도트 크기. --u 는 창에 맞춘 값이라 소수가 될 수 있다(--U 는 바뀌지 않는 사본). 칸·틀은 --k, 아이콘은 --ki(작아지지 않게 올림), 칸 이름은 --f 로 화면 픽셀에 딱 떨어지게 그린다. --p 는 그림 속 전장·적처럼 크게 보는 도트, --dp 는 화면 픽셀 하나 */
export const setU = () => { const d = devicePixelRatio || 1, u = VP.w / 960, k = max(1, Math.round(u * d)) / d, S = document.documentElement.style; for (const [n, v] of Object.entries({ u, U: u, k, p: max(1, Math.round(u * d * 1.2)) / d, ki: max(1, Math.ceil(u * d - .2)) / d, f: max(k, u), dp: 1 / d })) S.setProperty('--' + n, v + 'px'); cursors(); };
/** 도감 칸 나누기: 한 줄 5칸, 한 화면 4줄. 틈·테·그림 창·도트 크기(p 봉멤, q 적)를 모두 화면 픽셀의 정수로 정해서 어떤 창에서도 칸 크기가 같고 도트가 잘리지 않는다. 얼굴이 늘 비슷하게 보이도록 창 폭이 42도트에 가까운 배율을 고른다 */
export const ROWS = 4, COLS = 5;
export const cells = (w = 448) => {
  const d = devicePixelRatio || 1, u = VP.w / 960 * d, { round, floor, ceil } = Math, k = max(1, round(u)), W = w * u, g0 = round(u * 4), in0 = floor((W - (COLS - 1) * g0) / COLS) - 8 * k, p = max(1, round(in0 / 42)), q = max(1, round(in0 / 60));
  const n = floor(in0 / p), c = n * p + 8 * k, g = floor((W - c * COLS) / (COLS - 1)), T = c * COLS + g * (COLS - 1), h = floor((T - g * (ROWS - 1)) / ROWS), m = floor((h - 9 * k - round(14 * max(k, u))) / p);
  return { d, fw: ceil(n * p / q), fh: ceil(m * p / q), pitch: (h + g) / d, css: { c, ch: h, g, p, q, pw: n * p, ph: m * p, fx: (floor(n / 2) - 32) * p, T, TH: h * ROWS + g * (ROWS - 1), ls: 64 * max(k, u) > n * p - 4 * k ? -max(k, u) : 0 } };
};
const face = (P, x0, y0, w, h) => { const Q = new Px(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + x0, Y = y + y0; if (X >= 0 && Y >= 0 && X < P.w && Y < P.h) Q.c[y * w + x] = P.c[Y * P.w + X]; } return Q; };
const top = P => { for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (P.c[y * P.w + x]) return y; return 0; }, mid = (P, a, b) => { let x0 = 99, x1 = 0; for (let y = a; y < b; y++) for (let x = 0; x < P.w; x++) if (P.c[y * P.w + x]) { x0 = Math.min(x0, x); x1 = max(x1, x); } return (x0 + x1) >> 1; };
export const bust = (id, w, h, c = '') => pic(`b${id}${w}x${h}`, () => { const P = heroSet(id).idle[0], t = top(P); return face(P, mid(P, t + 8, t + 26) - (w >> 1), max(0, t - 1), w, h); }, c);
/** 빈 가장자리를 잘라 낸 적. 발이 맨 아래에 온다. 전투에서 보는 크기 그대로이고, 도트는 화면 픽셀에 딱 떨어진다(--k) */
export const foe = (id, c = '') => pic('f' + id, () => { const P = liveSet(id).go[0]; let x0 = 99, x1 = 0, y0 = 99, y1 = 0; P.c.forEach((v, i) => { if (v) { const x = i % P.w, y = i / P.w | 0; x0 = Math.min(x0, x); x1 = max(x1, x); y0 = Math.min(y0, y); y1 = max(y1, y); } }); return face(P, x0, y0, x1 - x0 + 1, y1 - y0 + 1); }, c, '', 'k');
/** 빈 가장자리를 잘라 낸 우두머리. 발이 그림 맨 아래에 온다 */
/** q 도트 크기: k 창 안, p 크게 보는 그림 */
export const chief2 = (id, c = '', q = 'k') => pic('c2' + id, () => { const q = bossMini(id, 52), P = q.canvas ? q.canvas() : q, D = P.getContext('2d').getImageData(0, 0, P.width, P.height).data; let x0 = P.width, x1 = 0, y0 = P.height, y1 = 0; for (let i = 3; i < D.length; i += 4) if (D[i]) { const n = i >> 2, x = n % P.width, y = n / P.width | 0; x0 = Math.min(x0, x); x1 = max(x1, x); y0 = Math.min(y0, y); y1 = max(y1, y); } const e = document.createElement('canvas'); e.width = x1 - x0 + 1; e.height = y1 - y0 + 1; e.getContext('2d').drawImage(P, -x0, -y0); return e; }, c, '', q);
/** 여러 장을 이어 붙여 CSS 로 넘기는 그림. n 장, 한 장 w×h 도트. --s 로 키운다. 날개 끝이 칸에 꼭 붙으면 잘려 보이므로 한 장마다 양옆을 PAD 만큼 비운다 */
const PAD = 3;
const ST = {}, strip = (key, L, c = '') => { const [src, n, w, h] = ST[key] ||= (() => { const [a] = L(), P = L(), e = document.createElement('canvas'); const w = a.w + PAD * 2; e.width = w * P.length; e.height = a.h; const x = e.getContext('2d'); P.forEach((p, i) => x.drawImage(p.canvas(), i * w + PAD, 0)); return [e.toDataURL(), P.length, w, a.h]; })(); return `<i class="idl ${c}" style="background-image:url(${src});--n:${n};--w:${w};--h:${h};animation-timing-function:steps(${n})"></i>`; };
/** 서 있는 온몸: 숨쉬는 그림 */
export const idle = (id, c = '') => strip(id, () => heroSet(id).idle, c);
/** 도감에 세우는 적: 걷는 그림. k 0 보통, 1 정예, 2 우두머리. 빈 가장자리를 잘라 발이 맨 아래에 온다 */
export const march = (id, k = 0, c = '') => strip(`m${k}${id}`, () => { const L = bigSet(id, k).go; let x0 = 999, x1 = 0, y0 = 999, y1 = 0; for (const P of L) for (let i = 0; i < P.c.length; i++) if (P.c[i]) { const x = i % P.w, y = i / P.w | 0; x0 = Math.min(x0, x); x1 = max(x1, x); y0 = Math.min(y0, y); y1 = max(y1, y); } return L.map(P => face(P, x0, y0, x1 - x0 + 1, y1 - y0 + 1)); }, c);
/** 도감 칸에 넣는 적: 도트 크기는 모두 같고, 큰 적은 얼굴이 보이게 오려 낸다. FOC 는 66×51 창으로 볼 때의 왼쪽 위(여백을 뺀 그림 기준)이고, 칸이 커지거나 작아지면 같은 가운데를 본다 */
const FOC = { nalgae0: [, 0], bongsin0: [, 8], sikppang1: [6, 5], sibong1: [10, 2], bongsin1: [-7, 19], neugeu1: [2, 0], josu1: [5, -1], akbo1: [, 1], mikki1: [15, -1], kiwi1: [11, 9], sodung1: [-2, 7], rijel1: [2, -1], haepari1: [5, 0], nalgae1: [7, 1], imugi2: [6, 0], akbo2: [4, 20], ilbeol2: [31, 2], philotos2: [38, 2], bongsin2: [30, 40], ilbeol0: [, 3], ilbeol1: [11, 1], akbo0: [, 0], multteok1: [, 0] };
export const foeCut = (id, k = 0, w = 66, h = 51) => pic(`fc${k}${id}.${w}.${h}`, () => { const P = bigSet(id, k).go[0]; let x0 = 999, x1 = 0, y0 = 999, y1 = 0; for (let i = 0; i < P.c.length; i++) if (P.c[i]) { const x = i % P.w, y = i / P.w | 0; x0 = Math.min(x0, x); x1 = max(x1, x); y0 = Math.min(y0, y); y1 = max(y1, y); } const W = x1 - x0 + 1, H = y1 - y0 + 1, [fx, fy] = FOC[id + k] || [], ox = fx == null ? W - w >> 1 : fx + (66 - w >> 1), oy = fy ? fy + (51 - h >> 1) : 0; return face(P, x0 + (W > w ? max(0, Math.min(W - w, ox)) : ox), y0 + Math.min(H - h, max(0, oy)), w, h); });
/** 자리 표시: 길 위는 길, 길 옆은 땅, 비행은 날개. wing 은 비행 적에게도 붙는다 */
export const mark = (k, c = '') => pic('st' + k, () => seat13(k), 'wg ' + c), seatI = (id, c = '') => mark(seat(id), c);
/** 때리는 적 표시: 땅 위의 적은 장화, 비행 적은 날개. 비행 적까지 때릴 수 있는 봉멤에게만 둘 다 붙는다. t 를 주면 옆에 이름도 적는다 */
export const hit = (k, c = '') => pic('ht' + k, () => hit16(k), c), hits = (id, t) => `<span class="hts">${['land', 'sky'].map(k => { const no = k === 'sky' && !UNIT[id]?.air; return no && !t ? '' : t ? `<span class="${no ? 'no' : ''}">${hit(k)}<small>${k === 'sky' ? '비행' : '땅'}</small></span>` : hit(k); }).join('')}</span>`;
/** 발밑 그림자 */
/** 캐릭터를 놓을 자리에 뜨는 금빛 고리 */
export const ring = () => pic('ring', () => { const w = 76, h = 24, e = document.createElement('canvas'), x = e.getContext('2d'); e.width = w; e.height = h; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = Math.hypot((i + .5 - w / 2) / (w / 2), (j + .5 - h / 2) / (h / 2)); if (r >= 1) continue; x.fillStyle = r > .9 ? '#fff0b0' : r > .78 ? '#ffc52e' : 'rgba(255,197,46,.28)'; x.fillRect(i, j, 1, 1); } return e; }, 'rng');
export const shade = (w, h, c = '') => pic(`sh${w}x${h}`, () => { const e = document.createElement('canvas'), x = e.getContext('2d'); e.width = w; e.height = h; x.fillStyle = '#1a0d22'; for (let j = 0; j < h; j++) { const v = (j + .5 - h / 2) / (h / 2), n = Math.round(Math.sqrt(1 - v * v) * w / 2); x.fillRect((w >> 1) - n, j, n * 2, 1); } return e; }, 'shd2 ' + c);
/** 게임 이름. 두 줄 글씨 양옆에 뿔이 돋는다 */
export const logo = (c = '', z = 1) => pic('logo' + z, () => { const r = n => Math.round(n * z), a = big('봉멤', r(86), undefined, z > 1 ? { ln: 3, d: 6 } : {}), b = big('드디어 디펜스', r(43), ['#ffffff', '#ffe2ba', '#a8603a'], z > 1 ? { ln: 3, d: 5 } : {}), L = horn(1.3 * z, -1), R = horn(1.3 * z, 1), w = max(a.width + L.width * 2 - r(34), b.width), h = a.height + b.height - r(22), e = document.createElement('canvas'), x = e.getContext('2d'), m = w >> 1; e.width = w; e.height = h; x.drawImage(L, m - (a.width >> 1) - L.width + r(17), r(12)); x.drawImage(R, m + (a.width >> 1) - r(17), r(12)); x.drawImage(a, m - (a.width >> 1), 0); x.drawImage(b, m - (b.width >> 1), a.height - r(22)); return e; }, c);
/** 게시판 창은 크기에 꼭 맞춰 그린다 */
export const fit = root => { const U = VP.w / 960; for (const e of root.querySelectorAll('[data-w]')) { const w = Math.round(e.offsetWidth / U), h = Math.round(e.offsetHeight / U), k = w + 'x' + h; if (!w || e.dataset.w === k) continue; e.dataset.w = k; e.style.backgroundImage = `url(${(C0['w' + k] ||= [board(w, h).toDataURL()])[0]})`; } };
/** 작은 그림: 배속과 강화. spd·spdo·stp 는 판 없이 서 있는 전투 화면 버튼 */
const RI = { stp: ['wwwwww....wwwwww', 'wwwwww....wwwwww', 'wwwwww....wwwwww', 'wwwwww....wwwwww', 'wwwwww....wwwwww', 'wwwwww....wwwwww', 'wwwwww....wwwwww', 'wwwwww....wwwwww', 'wwwwww....wwwwww', 'eeeeee....eeeeee', 'eeeeee....eeeeee', 'eeeeee....eeeeee', 'eeeeee....eeeeee', 'eeeeee....eeeeee', 'eeeeee....eeeeee', 'eeeeee....eeeeee', 'eeeeee....eeeeee'], spd: ['w........w........', 'ww.......ww.......', 'www......www......', 'wwww.....wwww.....', 'wwwww....wwwww....', 'wwwwww...wwwwww...', 'wwwwwww..wwwwwww..', 'wwwwwwww.wwwwwwww.', 'wwwwwwwwwwwwwwwwww', 'eeeeeeee.eeeeeeee.', 'eeeeeee..eeeeeee..', 'eeeeee...eeeeee...', 'eeeee....eeeee....', 'eeee.....eeee.....', 'eee......eee......', 'ee.......ee.......', 'e........e........'], spdo: ['R........R........', 'RR.......RR.......', 'RRR......RRR......', 'RRRR.....RRRR.....', 'RRRRR....RRRRR....', 'RRRRRR...RRRRRR...', 'RRRRRRR..RRRRRRR..', 'RRRRRRRR.RRRRRRRR.', 'RRRRRRRRRRRRRRRRRR', 'OOOOOOOO.OOOOOOOO.', 'OOOOOOO..OOOOOOO..', 'OOOOOO...OOOOOO...', 'OOOOO....OOOOO....', 'OOOO.....OOOO.....', 'OOO......OOO......', 'OO.......OO.......', 'O........O........'],
  fast: ['w....w....', 'ww...ww...', 'www..www..', 'wwww.wwww.', 'wwwwwwwwww', 'wwww.wwww.', 'www..www..', 'ww...ww...', 'w....w....'], up: ['...n...', '..nNn..', '.nNNNn.', 'nNNNNNn', '..nNn..', '..nNn..', '..nnn..'] };
const RC = { w: '#fff6e4', e: '#ecd3ac', O: '#f2a32c', B: '#a8d4ff', b: '#4f8fe8', s: '#c9cfe0', o: '#ffc933', d: '#8a5433', r: '#e0453a', R: '#ffd23c', v: '#d9a0ff', n: '#4fae4a', N: '#e8ffd8' };
export const ricon = (r, c) => pic('r' + r, () => { const M = RI[r], W = M[0].length + 2, H = M.length + 2, e = document.createElement('canvas'), x = e.getContext('2d'), on = (i, j) => M[j]?.[i] && M[j][i] !== '.'; e.width = W; e.height = H; for (let j = -1; j < H - 1; j++) for (let i = -1; i < W - 1; i++) { const f = on(i, j); if (!f && !on(i - 1, j) && !on(i + 1, j) && !on(i, j - 1) && !on(i, j + 1)) continue; x.fillStyle = f ? RC[M[j][i]] : '#2a1530'; x.fillRect(i + 1, j + 1, 1, 1); } return e; }, c);
export const ico = (n, c = '', s = '') => n === 'coin' ? coin(20, c) : pic('i' + n, () => icon(n), c, s), mi0 = k => `<i class="mi" style="background-image:url(${(C0['m' + k] ||= [mini(k).toDataURL()])[0]})"></i>`;
export const mi = k => k === 'coin' ? coin(12, 'mc') : mi0(k);
/** 덩어리 그림을 세 칸씩 묶어 줄인 아이콘 */
export const mini3 = P => { const k = 3, w = Math.ceil(P.w / k), h = Math.ceil(P.h / k), Q = new Px(w + 2, h + 2), W = w + 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let n = 0, r = 0, g = 0, b = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const X = x * k + i, Y = y * k + j, v = X < P.w && Y < P.h ? P.c[Y * P.w + X] : 0; if (v >>> 24) { n++; r += v & 255; g += v >> 8 & 255; b += v >> 16 & 255; } } if (n > 4) Q.c[(y + 1) * W + x + 1] = (255 << 24 | (b / n & 240) << 16 | (g / n & 240) << 8 | r / n & 240) >>> 0; } const o = Q.c.slice(); for (let y = 0; y < h + 2; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!o[i] && (x && o[i - 1] || x < W - 1 && o[i + 1] || o[i - W] || o[i + W])) Q.c[i] = 0xff24101b; } return Q; };
/** 역할 표지와 캐릭터 카드. 전투 화면과 팀 화면이 같은 카드를 쓴다 */
export const role = (r, c = '') => pic('bd' + r, () => roleIcon(r), c);
/** 얼굴과 윗몸. 도트를 네 배로 키운 그림을 z 배로 놓아, 1.35배 같은 어중간한 크기에서도 도트가 고르게 보인다 */
export const face3 = (id, w, h, z = 1.35, c = '', dy = 0) => { const n = Math.ceil(w / z), m = Math.ceil(h / z), e = C0[`f3${id}${n}.${m}.${dy}`] ||= (() => { const P = heroSet(id).idle[0], t = top(P), x0 = mid(P, t + 8, t + 26) - (n >> 1), f = face(P, x0, max(0, t - 2 + dy), n, m).canvas(), q = document.createElement('canvas'); q.width = n * 4; q.height = m * 4; const g = q.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, n * 4, m * 4); return q.toDataURL(); })(); return `<img class="f3 ${c}" draggable="false" src="${e}" style="width:calc(${n * z}*var(--u));height:calc(${m * z}*var(--u))">`; };
/** 캐릭터마다 다른 배경. 얼굴과 같은 배율 z 로 얼굴 뒤에 깐다 */
export const bgd = (id, z = 1.35) => { const e = C0['au' + id] ||= (() => { const f = aura(id).canvas(), q = document.createElement('canvas'); q.width = f.width * 4; q.height = f.height * 4; const g = q.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, q.width, q.height); return q.toDataURL(); })(); return `<img class="abg" draggable="false" src="${e}" style="width:calc(${64 * z}*var(--u));margin-left:calc(${-32 * z}*var(--u))">`; };
/** 도감의 큰 배경 156×88 도트 */
export const scene = id => pic('sc' + id, () => aura(id, 156, 88, SCENE), 'bg');
/** 염소 홈이 파인 코인. w 도트 크기 */
/** 고봉밥(성장에 쓰는 재화): 0 작게 16, 1 원래 크기 26, 2 두 배 */
export const rice = (z = 0) => pic('rc' + (z ? 1 : 0), z ? riceBig : riceMini, 'cn0', z > 1 ? 'width:calc(52*var(--u));height:calc(48*var(--u))' : '');
/** 코어(도감에서 봉멤의 랭크를 올리는 재화): 너비는 고봉밥과 같다. id 를 주면 그 봉멤의 색으로 물든 코어 */
export const core = (z = 0, id = '') => pic('co' + (z ? 1 : 0) + id, () => (z ? coreBig : coreMini)(id), 'cn0', z > 1 ? 'width:calc(52*var(--u));height:calc(52*var(--u))' : '');
/** 칸에 붙는 랭크: 그 봉멤의 색을 띤 작은 코어가 랭크만큼 늘어선다 */
export const gems = (id, n) => pic(`rp${id}${n}`, () => corePips(id, n), 'rps');
export const coin = (w = 14, c = '') => pic('cn' + w, () => w < 48 ? shrink(ART.coin, w) : ART.coin, 'cn0 ' + c);
/** 별 조건 목록. 시작 창, 멈춤 창, 전투 중 표시가 함께 쓴다. on 딴 별(전투 중에는 지금 깨면 따는 별), no 이번 판에는 틀린 별, w 진행. c 에 dk 가 있으면 자두색 판 위 */
export const goalList = (L, c = '') => `<div class="gls ${c}">${L.map(g => `<span class="${g.on ? 'on' : g.no ? 'no' : ''}">${ico(g.on ? 'star' : c === 'dk' ? 'starx' : 'staro')}<b>${g.t}</b><em>${g.w || ''}</em></span>`).join('')}</div>`;
/** 별 셋: 비트마다 하나 */
export const stars3 = (v, off = 'staro') => `<i class="s3">${[0, 1, 2].map(i => ico(v >> i & 1 ? 'star' : off)).join('')}</i>`;
/** 남은 수를 나타내는 작은 말 */
const PAWN = () => pic('pawn', () => { const P = new Px(7, 8); ['..www..', '.wwwww.', '.wwwww.', '..www..', '...w...', '..www..', '.wwwww.', 'wwwwwww'].forEach((r, y) => [...r].forEach((c, x) => { if (c === 'w') P.c[y * 7 + x] = 0xffe4f6ff; })); return P; }, 'pwn');
/** 캐릭터 카드. 전투 화면과 설명이 같은 카드를 쓴다. o.w 폭, o.h 높이, o.n 남은 수를 적는가 */
export const card = (id, a = '', o = {}) => { const k = UNIT[id], w = o.w || 84, h = o.h || 92; return `<button class="card ${o.c || ''}" ${a} style="--cw:${w};--ch:${h};--rc:${hue(id)}"><span class="cbg">${bgd(id, w > 84 ? 1.6 : 1.4)}</span><span class="fc">${face3(id, w - 6, h - 35, w > 84 ? 1.5 : 1.35)}</span><span class="cft"><b class="nn2">${MEM[id].s}</b><span class="pr">${coin(14)}${digits(k.cost)}</span></span><i class="cl"></i>${seatI(id)}<b class="cs ol"></b>${o.n ? `<span class="cq">${PAWN()}<b></b></span>` : ''}<span class="crm"></span></button>`; };
/** 값 숫자: 게임 도트와 같은 굵기로 찍은 6×10칸 숫자. 색은 글자색을 따른다 */
const DG = ['.####.|##..##|##..##|##..##|##..##|##..##|##..##|##..##|##..##|.####.', '..##..|.###..|####..|..##..|..##..|..##..|..##..|..##..|..##..|######', '.####.|##..##|....##|....##|...##.|..##..|.##...|##....|##....|######', '.####.|##..##|....##|....##|..###.|....##|....##|....##|##..##|.####.', '...##.|..###.|.####.|##.##.|##.##.|##.##.|######|...##.|...##.|...##.', '######|##....|##....|#####.|....##|....##|....##|....##|##..##|.####.', '.####.|##..##|##....|##....|#####.|##..##|##..##|##..##|##..##|.####.', '######|....##|....##|...##.|...##.|..##..|..##..|.##...|.##...|.##...', '.####.|##..##|##..##|##..##|.####.|##..##|##..##|##..##|##..##|.####.', '.####.|##..##|##..##|##..##|##..##|.#####|....##|....##|##..##|.####.'];
export const digits = n => `<span class="dg">${[...String(n)].map(h => `<i style="--d:url(${C0['dg' + h] ||= u((P => { DG[+h].split('|').forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') P.c[y * 6 + x] = 0xffffffff; })); return P; })(new Px(6, 10)))})"></i>`).join('')}</span>`;
const url = c => `url(${u(c)})`;
/** 판·단추·테의 그림을 CSS 에 넣는다 */
export function skins() {
  // 판은 아홉 조각을 이어 붙여 그린다. 움직일 때 조각 사이로 뒤가 비쳐 실선이 생기므로, 틈 뒤에 같은 색을 깔아 둔다(lay 는 속이 찬 판, hoop 은 속이 빈 테)
  const U = n => `calc(${n}*var(--u))`, lay = c => `background:linear-gradient(${c},${c}) center/calc(100% - 2*var(--u)) calc(100% - 4*var(--u)) no-repeat border-box`, hoop = c => 'background:' + [`left ${U(3)} top ${U(1)}/calc(100% - 6*var(--u)) ${U(2)}`, `left ${U(3)} bottom ${U(1)}/calc(100% - 6*var(--u)) ${U(2)}`, `left ${U(1)} top ${U(3)}/${U(2)} calc(100% - 6*var(--u))`, `right ${U(1)} top ${U(3)}/${U(2)} calc(100% - 6*var(--u))`].map(q => `linear-gradient(${c},${c}) ${q} no-repeat border-box`).join(',');
  const st = document.createElement('style'), B = { '': '#ffe3b4', g: '#55ad42', b: '#4b86d8', r: '#dc4e40', y: '#ffc12e', p: '#6c4a8c' }, P = (q, b = CREAM, ...o) => `${q}{border-image-source:${url(plate(b, ...o))};${lay(b)}}`, H = (q, c = CREAM, ...o) => `${q}{border-image-source:${url(rim(c, ...o))};${hoop(c)}}`;
  st.textContent = P('.pan') + P('.pan.in', '#f7e4c2', '#d9b684', '#fff1d6') + P('.pan.lit', '#ffe07a', '#d8871c', '#fff8d0') + P('.thn', '#3f264c', '#22132c', '#6b4a80') + Object.entries(B).map(([k, c]) => `.bt${k ? '.' + k : ''}{border-image-source:${url(slab(c))};${lay(c)}}`).join('') + H('.pf::after,.crm') + H('.pf.gd::after,.card.on .crm,.on>.crm', '#ffc52e', '#c4741f') + H('.pf.dk::after', '#6b4a80', '#4a2f5a') + `.dc{border-image-source:url(${sheet().toDataURL()})}.dc.on{border-image-source:url(${sheet('#ffc52e', '#c4741f', '#fff0a0').toDataURL()})}` + H('.card.poor .crm,.card.full .crm', '#b9a58c', '#8e7a66') + `.cloth,.scr.pgs{background-image:${url(cloth())}}.tray::before{background-image:${url(hem())}}.ctt{background-image:${url(banner())}}.si{background:url(assets/skill.png) ${SK / (SKILL_ART.length - 1) * 100}% 0/${SKILL_ART.length}00% 100%}`; document.head.append(st);
}
