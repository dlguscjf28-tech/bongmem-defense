// 고봉의 염소 넷. 게시판의 그림을 본떠 픽셀랩으로 뽑아 다듬었다(pl64.js). 봉멤과 같은 64×64, 색 15 이하, 3/4 각도.
import { plFrames } from './heroes.js';
export const GOATS = ['yeomsik', 'yeomdung', 'yeomgal', 'yeombong'];
export const GOAT_NAME = { yeomsik: '염식이', yeomdung: '염둥이', yeomgal: '염갈이', yeombong: '염봉이' };
/** 염소 한 마리의 동작: walk 8(달리기), atk 1~2(들이받기), idle 1 */
export const goatSet = id => Object.fromEntries(['walk', 'atk', 'idle'].map(a => [a, plFrames(id, a)]));
export const goatFrame = (id, a, k = 0) => { const L = goatSet(id)[a] || goatSet(id).idle; return L[k % L.length]; };
