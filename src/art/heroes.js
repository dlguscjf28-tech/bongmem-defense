// 고봉과 봉멤 22명. 고봉·세실리아·헤이요는 사용자가 픽셀랩으로 뽑은 원본(ref64.js), 나머지 20명은 픽셀랩으로 뽑아 다듬은 그림(pl64.js), 봉우리 9명은 bw64.js. 한 명당 색은 15가지 이하.
import { C, Px, limit } from '../px.js';
import { REF } from './ref64.js';
import { PL as PL0 } from './pl64.js';
import { BW } from './bw64.js';
import { NEW } from './new64.js';
import { ANIM, FRAME, HOP, G, newPx } from './rig.js';
export { ANIM, FRAME, HOP };
const { sin, cos, PI, round } = Math, PL = { ...PL0, ...BW, ...NEW };

function gavel(P) { P.limb([[0, -2], [0, 7]], 1, 1, '#a8743a', { sh: [0, 0] }); P.rect(-4.4, 5.6, 8.8, 5.6, '#7a3a2c'); P.rect(-1.4, 5.6, 2.8, 5.6, G, { ln: 0, sh: [0, 0] }); }
function chess(P) { P.poly([[-2.6, 7], [2.6, 7], [1.6, 1.6], [3, -2.6], [3.8, -7], [1.4, -5], [0, -8.4], [-1.4, -5], [-3.8, -7], [-3, -2.6], [-1.6, 1.6]], '#ece0bd', { s: 0 }); P.line([[-2, 1], [2, 1]], G); }

// ---------- 원본 도트로 움직임 만들기 ----------
const RAW = {}; // 풀어 둔 원본 프레임: 색 번호가 아닌 32비트 색
function raw(id, a, R = REF[id]) { const k = id + a + (R === REF[id] ? '' : 'p'); if (RAW[k]) return RAW[k]; const cs = R.pal.map(C), S = '#ABCDEFGHIJKLMNO'; return RAW[k] = R[a].map(t => { const o = new Uint32Array(4096); let q = 0; for (const m of t.matchAll(/(\d*)([#A-Z.])/g)) { const n = +(m[1] || 1); if (m[2] !== '.') o.fill(cs[S.indexOf(m[2])], q, q + n); q += n; } return o; }); }
/** 다리는 다리대로, 윗몸은 통째로 움직인 새 프레임(윗몸을 기울이면 도트가 어긋나므로 기울이지 않는다). Y 윗몸과 다리의 경계, X 두 다리의 경계 */
function cut(src, Y, X, o, hx = 0, hy = 0) {
  const P = newPx(), c = P.c, L = o.f || [[0, 0], [0, 0]], put = (x, y, v) => { x = round(x); y = round(y); if (v && x >= 0 && y >= 0 && x < 64 && y < 64) c[y * 64 + x] = v; };
  for (const i of o.front ? [0, 1] : [1, 0]) for (let y = Y - 4; y < 64; y++) for (let x = i ? X : 0; x < (i ? 64 : X); x++) { if (x < hx && y <= hy) continue; const k = Math.max(0, (y - Y) / (63 - Y)); put(x + L[i][0] * k + (o.bx || 0), y - L[i][1], src[y * 64 + x]); }
  const by = o.by || 0; for (let y = -Math.min(0, by); y < Y; y++) for (let x = 0; x < 64; x++) put(x + (o.bx || 0), y + by, src[y * 64 + x]); for (let y = Y; y <= hy; y++) for (let x = 0; x < hx; x++) put(x + (o.bx || 0), y + by, src[y * 64 + x]); return P;
}
const CUT = { gobong: [53, 32], cecilia: [58, 32], heiyo: [50, 32, 25, 52] }; // 다리 시작 줄, 두 다리 경계, (다리 줄까지 내려온 손: x < 25, y <= 52 는 윗몸)
const eyesShut = (P, id, dx = 0, dy = 0) => { if (id === 'heiyo') return P; const [y0, y1, a, b, skin] = id === 'gobong' ? [25, 28, [26, 31], [35, 40], '#f9b887'] : [27, 30, [26, 31], [36, 40], '#f9dbcd'], K = C(REF[id].pal[id === 'gobong' ? 0 : 1]); for (const [x0, x1] of [a, b]) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = (y + dy) * 64 + x + dx; if (P.c[q]) P.c[q] = y === y0 + 2 ? K : C(skin); } return P; };
const same = u => { const P = newPx(); P.c.set(u); return P; };
function refFrames(id) {
  const I = raw(id, 'idle', PL[id]?.idle ? PL[id] : REF[id]), [Y, X, hx, hy] = CUT[id], w = id === 'cecilia' ? 1.6 : 2.4, base = I[0], walk = k => { const t = k / 8 * PI * 2, F = u => [cos(u) * w, Math.max(0, -sin(u)) * (id === 'cecilia' ? 2 : 3)], A = F(t), B = F(t + PI); return cut(base, Y, X, { by: [1, 1, 0, 0, 1, 1, 0, 0][k], f: [A, B] }, hx, hy); };
  const A = REF[id].atk && raw(id, 'atk'), pick = A && (id === 'gobong' ? [1, 2, 3, 4, 6, 9] : [3, 5, 8, 11, 14, 16]).map(i => A[i]);
  return { idle: I.map(same), walk: Array.from({ length: 8 }, (_, k) => walk(k)), atk: (pick || I).map(same), hurt: [eyesShut(cut(base, Y, X, { bx: -2, by: 1, f: [[-1, 0], [2, 1]] }, hx, hy), id, -2, 1)],
    joy: Array.from({ length: 6 }, (_, k) => { const by = [2, 0, 0, 0, 0, 2][k]; return id === 'gobong' ? cut(A[[1, 3, 4, 5, 4, 2][k]], Y, X, { by, f: [[0, [0, 1, 2, 2, 1, 0][k]], [0, [0, 2, 1, 2, 1, 0][k]]] }, hx, hy) : eyesShut(cut(base, Y, X, { by, bx: [0, -1, -1, 1, 1, 0][k], f: [[0, [0, 1, 2, 2, 1, 0][k]], [0, [0, 2, 1, 2, 1, 0][k]]] }, hx, hy), id, [0, -1, -1, 1, 1, 0][k], by); }), blink: [eyesShut(same(base), id)] };
}
const DONE = {}, RIM = C('#130b13'), VEIN = C('#4f4355');
/** 루시엘이 날개를 활짝 펴면 64칸보다 한 칸 넓어 왼쪽 날개살 한 줄이 칸 밖으로 밀려난다. 그림을 한 칸 오른쪽에 담고(발밑 자리도 같이 옮긴다) 밀려난 줄을 되살린다 */
const roomy = P => { const Q = new Px(64, 64, P.a0[0] + 1, P.a0[1]), c = P.c, q = Q.c; let last = 0; for (let y = 0; y < 64; y++) { const i = y * 64, lost = c[i] === RIM && c[i + 1] !== VEIN; for (let x = 0; x < 63; x++) q[i + x + 1] = c[i + x]; if (lost) { q[i] = RIM; q[i + 1] = VEIN; last = i; } } if (last) q[last + 65] = RIM; return Q; };
/** 한 사람의 모든 동작. 색 제한은 모든 프레임을 모아서 건다 */
export function heroSet(id) {
  if (DONE[id]) return DONE[id]; let S; if (REF[id]) S = refFrames(id); else S = {};
  for (const a in PL[id]) if (a !== 'pal') S[a] = raw(id, a, PL[id]).map(same); if (id === 'luciel') for (const a of ['idle', 'blink', 'xidle']) S[a] = S[a].map(roomy); // 픽셀랩 그림이 있는 동작은 그것을 쓴다
  const all = Object.values(S).flat(), n = new Set(all.flatMap(P => [...new Set(P.c)])).size - 1; S.colors = limit(all, 15); S.before = n; return DONE[id] = S;
}
/** 염소 넷처럼 픽셀랩 그림만으로 된 것 */
export const plFrames = (id, a) => raw(id, a, PL[id]).map(same);
export const heroFrame = (id, a, k = 0) => { const L = heroSet(id)[a]; return L[k % L.length]; };
export const IDS = ['cecilia', 'gekos', 'luciel', 'mikaela', 'mikaelin', 'bia', 'gangja', 'haesoo', 'songpan', 'nezumi', 'anna', 'omae', 'gaho', 'qupi', 'temur', 'bongsik', 'haetnyang', 'hazel', 'shopshop', 'heiyo', 'tesmer', 'ihyeong', 'sora', 'myoyeon', 'harua', 'kano', 'haeparin', 'rir', 'pakkang', 'reuni', 'yeool'];
export const PROPS = { gavel, chess };
