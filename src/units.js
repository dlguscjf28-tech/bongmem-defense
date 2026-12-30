// 캐릭터 표(roster.json)를 읽어 배치 규칙으로 바꾼다. 이름·숫자·설명은 모두 roster.json 에서 고친다.
import { SHAPES } from './shapes.js';
export { SHAPES };
const { PI, floor, round } = Math;
/** 포지션. on 은 따로 정하지 않았을 때 놓는 자리: 탱커와 암살자는 길 위, 나머지는 길 옆(표의 '자리' 칸으로 한 명씩 바꿀 수 있다) */
export const ROLE = { tank: { n: '탱커', c: '#4f8fe8', on: 'road' }, assa: { n: '암살자', c: '#9a62e0', on: 'road' }, deal: { n: '딜러', c: '#e0453a', on: 'lawn' }, supp: { n: '서포터', c: '#f09a2e', on: 'lawn' }, heal: { n: '힐러', c: '#5fb84a', on: 'lawn' } };
export const ORDER = ['tank', 'assa', 'deal', 'supp', 'heal'];
const RID = Object.fromEntries(Object.entries(ROLE).map(([k, r]) => [r.n, k]));
export const ROSTER = (await (await fetch(new URL('./roster.json', import.meta.url), { cache: 'no-store' })).json()).캐릭터;
/** 사거리 글을 읽는다: '둘레 2.3' '한 줄 5' '하트' → [갈래, 길이, 모양 이름] */
const rg = s => { const n = Object.keys(SHAPES).find(k => String(s).startsWith(k)) || '둘레'; return [SHAPES[n].k, parseFloat(String(s).match(/[\d.]+/)?.[0] || 0), n]; };
/** v 는 기본과 고유 스킬의 수치를 한데 모은 것, air 는 비행 적도 때리는가(표의 '때리는 적'), sky 는 날아다니는 봉멤인가 */
export const UNIT = Object.fromEntries(ROSTER.filter(r => !r['그림 없음']).map(r => [r.id, { role: RID[r.포지션] || 'deal', cost: +r.가격, n: +r['배치 수'], rg: rg(r.사거리), rt: r.사거리, air: /비행/.test(r['때리는 적']) ? 1 : 0, sky: r.특성 === '비행' ? 1 : 0, on: r.특성 === '비행' ? 'wing' : r.자리 === '길 위' ? 'road' : r.자리 === '길 옆' ? 'lawn' : ROLE[RID[r.포지션] || 'deal'].on, dmg: +r.공격력, cd: +r['공격 간격'], hp: +r.체력, block: r.포지션 === '탱커' ? Math.max(1, +r['막는 수'] || 2) : +r['막는 수'] || 0, v: { ...r['기본 수치'], ...r['고유 수치'] }, rk: r['랭크 수치'] || {}, sc: +r['고유 쿨타임'] || 0, a: r['기본 이름'], ad: r['기본 설명'], s: r['고유 이름'], sd: r['고유 설명'], full: r.이름 }]));
/** 랭크: 도감에서 코어와 고봉밥으로 한 명씩 올린다. core·rice 다음 랭크에 드는 값, up 랭크마다 오르는 몫(포지션별, 처음 값 기준), one 랭크마다 1씩 오르는 공격력, fast 공격 속도가 오르는 랭크. 자기 능력은 표의 '랭크 수치' */
export const RANK = { max: 5, core: [1, 3, 6, 8], rice: [80, 135, 170, 220], up: { tank: { dmg: .06, hp: .1 }, assa: { dmg: .08, hp: .08 }, deal: { dmg: .09 }, supp: { dmg: .08, one: 1 }, heal: { dmg: .08, one: 1 } }, fast: [3, 5], as: .06 };
/** 랭크 r 인 봉멤의 능력: 공격력, 공격 간격, 체력(길 위에 서는 봉멤만 오른다), 스킬 수치 */
export const kit = (id, r = 1) => {
  const U = UNIT[id], n = r - 1, k = RANK.up[U.role], v = { ...U.v }; for (const q in U.rk) { v[q] = +(v[q] + U.rk[q] * n).toFixed(2); if (!/\(.+\)$/.test(q)) v[q] = floor(v[q]); }
  return { dmg: round(U.dmg * (1 + (k.dmg || 0) * n) + (k.one || 0) * n), cd: +(U.cd / (1 + RANK.as * RANK.fast.filter(f => r >= f).length)).toFixed(2), hp: round(U.hp * (1 + (U.on === 'road' && k.hp || 0) * n)), v };
};
/** 설명 글의 {수치} 자리를 채운다. next 를 주면 다음 랭크에 바뀌는 수치를 나란히 적는다 */
export const tell = (id, k, r = 1, next) => { const A = kit(id, r).v, B = next && kit(id, r + 1).v; return UNIT[id][k].replace(/\{(.+?)\}/g, (_, n) => B && B[n] !== A[n] ? `<em class="nxt">${A[n]}<i></i><s>${B[n]}</s></em>` : `<em>${A[n] ?? n}</em>`); };
/** 바라보는 쪽이 있는 봉멤인가(한 줄 · 세 줄 공격) */
export const aims = id => !!SHAPES[UNIT[id].rg[2]].a;
/** 바라보는 쪽으로만 곧게 쏘는가 */
export const line = id => 'lb'.includes(UNIT[id].rg[0]);
/** 놓는 자리: road 길 위, lawn 길 옆, wing 비행 표시가 있는 칸 */
export const seat = id => UNIT[id].on;
export const SEAT = { road: '길 위', lawn: '길 옆', wing: '비행 칸' };
const RC = {};
/** 사거리 칸 목록(오른쪽을 볼 때). ext 는 늘어난 칸 수 */
export const reach = id => RC[id] ||= (() => { const [, g, n] = UNIT[id].rg, P = SHAPES[n], L = []; for (let y = -10; y < 11; y++) for (let x = -10; x < 11; x++) if (P.f(x, y, g)) L.push([x, y]); return L; })();
/** 방향 0 오른쪽 1 아래 2 왼쪽 3 위 */
export const turn = ([x, y], d) => d === 1 ? [-y, x] : d === 2 ? [-x, -y] : d === 3 ? [y, -x] : [x, y];
export const DA = [0, PI / 2, PI, -PI / 2];
/** 맵 위에서 닿는 칸. 맵 전체를 보는 봉멤은 모든 칸 */
export const tiles = (id, c, r, d, W, H) => { if (UNIT[id].rg[0] === 'm') return Array.from({ length: (W + 4) * (H + 6) }, (_, i) => [i % (W + 4) - 2, floor(i / (W + 4)) - 3]); return reach(id).map(p => { const [x, y] = turn(p, aims(id) ? d : 0); return [c + x, r + y]; }); };
/** 전투 중 강화: 1레벨에서 5레벨까지 네 번. pow 공격력(마지막은 승급으로만 닿는 6레벨), hp 체력, cost 가격의 몇 배, uniq 고유 스킬이 열리는 레벨 */
export const LV = { max: 5, pow: [1, 1.5, 2.15, 3, 4.1, 5.2], hp: [1, 1.45, 2, 2.7, 3.5], cost: [.5, .8, 1.1, 1.5], fast: 3, as: 1.3, uniq: 4 };
export const lvCost = (id, lv) => round(UNIT[id].cost * LV.cost[lv - 1] / 5) * 5;
