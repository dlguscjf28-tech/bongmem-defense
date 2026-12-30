// 잠긴 모드에 거는 사슬과 자물쇠. 큰 그림이라 다른 큰 그림(메인, 모드 고르기)처럼 도트 하나가 2칸이다.
import { Px } from '../px.js';
const K = '#1b1024', IRON = '#8f97bd', DARK = '#6d749e', GOLD = '#ffc933';
/** 고리 하나. 앞에서 본 것과 옆에서 본 것이 번갈아 이어진다 */
const link = (P, x, y, a, i) => P.at(x, y, a, p => { if (i % 2) p.limb([[-5.4, -3.6], [5.4, -3.6], [7.8, 0], [5.4, 3.6], [-5.4, 3.6], [-7.8, 0], [-5.4, -3.6]], 1.7, 1.7, IRON, { sh: [1, 1], hi: [1, 1] }); else p.limb([[-6.4, 0], [6.4, 0]], 2, 2, DARK, { sh: [0, 1], hi: [0, 1] }); });
/** 그림 틀을 가로지르는 사슬 두 줄. 가운데가 자물쇠 무게로 살짝 처진다 */
export const chains = () => {
  const W = 236, H = 166, P = new Px(W, H), [cx, cy] = [118, 74]; for (const s of [1, -1]) for (const [x0, y0, x1, y1] of [[-8, 8, cx, cy], [cx, cy, W + 8, 146]]) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 11.4), at = t => { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 9; return [s > 0 ? x : W - x, y]; }; for (const odd of [0, 1]) for (let i = 0; i <= n; i++) { if (i % 2 !== odd) continue; const [x, y] = at(i / n), [u, v] = at(i / n + .01); link(P, x, y, Math.atan2(v - y, u - x), i); } }
  return P.finish(K);
};
export const padlock = () => {
  const P = new Px(56, 62, 28, 32); P.limb([[-11.5, 0], [-11.5, -13], [-7, -21], [0, -24], [7, -21], [11.5, -13], [11.5, 0]], 3.6, 3.6, '#c9cfe0', { sh: [2, 1], hi: [1, 1] });
  P.poly([[-20, -5], [20, -5], [21, -2], [21, 19], [17, 24], [-17, 24], [-21, 19], [-21, -2]], GOLD, { s: 0, sh: [4, 4], hi: [2, 2] }); P.rect(-21, -1, 42, 2, '#c8862a', { ln: 0, t: 2 }); P.rect(-21, 17, 42, 2, '#c8862a', { ln: 0, t: 2 });
  for (const x of [-17, 15]) for (const y of [2, 13]) { P.rect(x, y, 2.4, 2.4, '#fff2a8', { ln: 0, t: 2 }); P.dot(x + 2, y + 2, '#a4560e'); }
  P.ell(0, 9, 8.2, 8.2, '#e0962a', { sh: [1, 1] }); P.ell(0, 6.6, 3, 3, K, { ln: 0, sh: [0, 0], hi: [0, 0] }); P.poly([[-1.5, 7], [1.5, 7], [3, 14], [-3, 14]], K, { s: 0, ln: 0, sh: [0, 0], hi: [0, 0] });
  return P.finish(K);
};
