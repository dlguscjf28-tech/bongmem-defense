// 픽셀랩에서 뽑은 그림 두 장(assets/skills.png 스킬 아이콘 64개, assets/props.png 소품 16개)을 잘라 전투와 화면에서 함께 쓴다.
import { Px } from '../px.js';
import { FXT } from './fxset.js';
/** 아이콘 차례: 한 명에 두 칸(기본, 고유) */
export const SK = ['gaho', 'gekos', 'bia', 'heiyo', 'temur', 'mikaelin', 'mikaela', 'tesmer', 'haesoo', 'anna', 'omae', 'hazel', 'bongsik', 'qupi', 'cecilia', 'ihyeong', 'haetnyang', 'nezumi', 'songpan', 'gangja', 'luciel', 'shopshop', 'sora', 'myoyeon', 'harua', 'kano', 'haeparin', 'rir', 'pakkang', 'reuni', 'yeool', 'gobong'];
const PR = { coin: 2, peng: 5, mower: 6, axe: 7, ball: 8, syr: 9, mound: 10, thumb: 11, photo: 12, hat: 13, cruise: 14, grass: 15 };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('그림을 못 읽었어요: ' + src)); i.src = src; });
const cut = (img, n) => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, -(n % 8) * 48, -(n >> 3) * 48); const P = new Px(48, 48, 24, 24); P.c.set(new Uint32Array(x.getImageData(0, 0, 48, 48).data.buffer)); for (let i = 0; i < P.c.length; i++) P.c[i] = P.c[i] >>> 24 > 127 ? (P.c[i] | 0xff000000) >>> 0 : 0; return P; };
/** 전투 도트 굵기에 맞춰 줄인다. 색은 원래 그림에 있던 색으로만 되돌린다. foot 이면 발밑이 기준점 */
export function shrink(P, w, foot = 0) {
  const k = 48 / w, Q = new Px(w, w, w / 2, foot ? w - 1 : w / 2), pal = [...new Set(P.c)].filter(v => v), rgb = v => [v & 255, v >> 8 & 255, v >> 16 & 255], L = pal.map(rgb);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { let n = 0, m = 0, s = [0, 0, 0]; for (let j = Math.floor(y * k); j < (y + 1) * k; j++) for (let i = Math.floor(x * k); i < (x + 1) * k; i++) { m++; const v = P.c[j * 48 + i]; if (v) { n++; rgb(v).forEach((c, q) => s[q] += c); } } if (n < m * .45) continue; s = s.map(c => c / n); let b = 0, bd = 1e9; L.forEach((c, i) => { const d = (c[0] - s[0]) ** 2 * .3 + (c[1] - s[1]) ** 2 * .59 + (c[2] - s[2]) ** 2 * .11; if (d < bd) { bd = d; b = i; } }); Q.c[y * w + x] = pal[b]; }
  return Q;
}
export const ART = {}, BG = {};
export async function loadPack() { const [a, b, e, c, ...d] = await Promise.all(['skills', 'props', 'fx', 'bg/altar', 'title/bg', 'title/fx'].map(k => load(`assets/${k}.png`))); ART.fx = e; BG.altar = c; BG.title = d; for (let i = 0; i < 64; i++) ART['sk' + i] = cut(a, i); for (const k in PR) ART[k] = cut(b, PR[k]); }
/** 이펙트 표(fxset.js)대로 큰 그림에서 장면을 잘라 온다. 이름 앞에 'f.' 이 붙는다 */
export const FXP = () => { const I = ART.fx, c = document.createElement('canvas'); c.width = I.width; c.height = I.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(I, 0, 0); const D = new Uint32Array(x.getImageData(0, 0, I.width, I.height).data.buffer), O = {}; for (const n in FXT) O['f.' + n] = FXT[n][2].map(([sx, sy, w, h, ox, oy]) => { const P = new Px(w, h, -ox, -oy); for (let j = 0; j < h; j++) P.c.set(D.subarray((sy + j) * I.width + sx, (sy + j) * I.width + sx + w), j * w); return P; }); return O; };
/** 도트 굵기를 지키며 줄이거나 키운 그림: 칸마다 원래 그림에 있던 색 가운데 하나를 고른다 */
export const fit = (P, k) => { const w = Math.max(1, Math.round(P.w * k)), h = Math.max(1, Math.round(P.h * k)), Q = new Px(w, h, P.a0[0] * w / P.w, P.a0[1] * h / P.h), C = v => [v & 255, v >> 8 & 255, v >> 16 & 255]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const L = [], x0 = Math.floor(x * P.w / w), x1 = Math.max(x0 + 1, Math.ceil((x + 1) * P.w / w)), y0 = Math.floor(y * P.h / h), y1 = Math.max(y0 + 1, Math.ceil((y + 1) * P.h / h)); for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const v = P.c[j * P.w + i]; if (v >>> 24 > 127) L.push(v); } if (L.length < (x1 - x0) * (y1 - y0) * .45) continue; const m = [0, 0, 0]; for (const v of L) C(v).forEach((c, i) => m[i] += c / L.length); let b = 0, bd = 1e9; for (const v of L) { const d = C(v).reduce((s, c, i) => s + (c - m[i]) ** 2, 0); if (d < bd) { bd = d; b = v; } } Q.c[y * w + x] = b; } return Q; };
/** 옆으로 눌러 도는 동전 한 칸을 만든다 */
const turnTo = (P, k) => { const w = Math.max(3, Math.round(P.w * k)), Q = new Px(w, P.h, w / 2, P.h / 2); for (let y = 0; y < P.h; y++) for (let x = 0; x < w; x++) Q.c[y * w + x] = P.c[y * P.w + Math.min(P.w - 1, Math.floor((x + .5) / k))]; return Q; };
/** 전투에 올리는 그림들 */
export const PACK = () => {
  const one = (k, w, f) => [shrink(ART[k], w, f)], I = {}; SK.forEach((id, i) => { I['ic_' + id] = [shrink(ART['sk' + i * 2], 24), shrink(ART['sk' + (i * 2 + 1)], 24)]; });
  return { ...I, axe: one('axe', 26), syr: one('syr', 24), ball: [one('ball', 14)[0], one('ball', 18)[0], one('ball', 22)[0], one('ball', 26)[0], one('ball', 32)[0]], peng: one('peng', 26, 1), mower: one('mower', 40, 1), mound: one('mound', 32, 1), photo: one('photo', 20), hat: one('hat', 20), cruise: [ART.cruise], grass: one('grass', 26, 1), skullf: one('sk1', 26), wings: one('sk13', 48), pawp: one('sk32', 28), fing: one('sk21', 24), coinb: one('coin', 12), coin: [1, .72, .3, .72].map(k => turnTo(shrink(ART.coin, 14), k)) };
};
/** 화면에 놓는 스킬 아이콘. k 0 기본 1 고유, w 도트 크기 */
export const skIcon = (id, k = 0, w = 48, c = '') => { const n = SK.indexOf(id) * 2 + k; return `<i class="ski ${c}" style="--w:${w};--x:${n % 8};--y:${n >> 3}"></i>`; };
