// 별: 스테이지마다 보통 셋, 어려움 셋. 첫 별은 언제나 끝까지 깨는 것(보통 15웨이브, 어려움 18웨이브), 나머지 둘은 스테이지마다 다르다. 뒤로 갈수록 살짝 어렵다.
// 한 판을 깼을 때만 센다. 한 번 딴 별은 사라지지 않고, 여러 판에 나눠 모아도 된다. 숫자는 보통 실력의 결과를 재서 정했다.
import { WAVES } from './sim.js';
import { Save } from './save.js';
const { ceil, min } = Math;
/** 조건의 갈래. t 적는 말, v 지금 값, 'up' 은 채우면 끝까지 남고 'keep' 은 마지막까지 지켜야 한다. ok 는 이룬 것인가, no 는 이제는 이룰 수 없는가, w 는 진행을 적는 말 */
const least = (t, v, o) => ({ t, v, ok: (x, n) => x >= n, w: (x, n) => `${min(x, n)}/${n}`, ...o }), most = (t, v, o) => ({ t, v, ok: (x, n) => x <= n, no: (x, n) => x > n, w: (x, n) => `${x}/${n}`, keep: 1, ...o });
export const GOAL = {
  clear: { t: n => `${n}웨이브 클리어`, v: S => S.wave, ok: (x, n, S) => !!S.won, w: (x, n) => `${x}/${n}` },
  hp: { t: n => `덩어리 체력 ${n} 이상`, v: S => ceil(S.hp), ok: (x, n) => x >= n, w: x => `${x}`, keep: 1 },
  leak: most(n => n ? `놓친 적 ${n}마리 이하` : '적을 한 마리도 놓치지 않기', S => S.rec.leak),
  air: most(n => n ? `놓친 비행 적 ${n}마리 이하` : '비행 적을 모두 잡기', S => S.rec.air),
  big: most(n => n ? `놓친 정예 ${n}마리 이하` : '정예를 모두 잡기', S => S.rec.big),
  ko: most(n => n ? `쓰러진 봉멤 ${n}명 이하` : '봉멤이 쓰러지지 않기', S => S.rec.ko),
  few: most(n => `봉멤 ${n}명 이하로 클리어`, S => S.rec.most),
  boss: { t: n => `우두머리를 ${n}초 안에 잡기`, v: S => { const b = S.mobs.find(m => m.big === 2); return S.rec.boss ? ceil(S.rec.boss) : b ? ceil(S.t - b.t0) : 0; }, ok: (x, n, S) => !!S.rec.boss && x <= n, no: (x, n) => x > n, w: (x, n) => x ? `${x}/${n}초` : '' },
  set: least(n => `봉멤 ${n}명 이상 배치`, S => S.rec.most),
  role: least(() => '다섯 포지션 모두 배치', S => S.rec.role),
  l5: least(n => `LV.5 봉멤 ${n}명 이상`, S => S.rec.l5),
  wal: least(n => `돼지 LV.${n}까지 키우기`, S => S.wal + 1),
  mar: least(n => `대행진 ${n}번 이상`, S => S.rec.mar),
  skip: least(n => `웨이브 ${n}번 이상 넘기기`, S => S.rec.skip),
  goat: least(n => `염소로 적 ${n}마리 잡기`, S => S.rec.goat),
};
/** 스테이지마다 [보통의 둘째·셋째, 어려움의 둘째·셋째] */
const N = 'hp:900 set:6|hp:900 set:10,big:0 mar:5|ko:3 mar:8,air:2 boss:110|air:1 boss:110,hp:900 role:5|leak:2 skip:6,big:0 set:10|hp:950 set:12,hp:900 boss:105|air:2 l5:5,leak:3 wal:5|leak:2 wal:7,ko:3 l5:4|big:0 l5:7,air:2 boss:100|hp:950 boss:105,hp:950 skip:5|leak:2 skip:7,air:1 few:11|big:0 few:11,ko:2 boss:95|hp:900 mar:12,leak:3 goat:100|air:1 set:14,hp:1000 mar:10|big:1 l5:9,hp:1000 boss:90|hp:1000 boss:105';
const LIST = N.split(',').map(s => s.split('|').map((m, h) => [['clear', WAVES[h]], ...m.split(' ').map(g => { const [k, n] = g.split(':'); return [k, +n]; })]));
/** 그 스테이지의 별 조건 셋: [[갈래, 숫자], …] */
export const goals = (i, hard) => LIST[i][hard ? 1 : 0];
export const says = ([k, n]) => GOAL[k].t(n);
/** 지금 판에서 조건 하나가 어떻게 되고 있나: on 지금 깨면 딴다, no 이제 틀렸다, w 진행 */
export const look = ([k, n], S) => { const G = GOAL[k], v = G.v(S); return { on: G.ok(v, n, S), no: !!G.no?.(v, n, S), w: G.w(v, n), v }; };
/** 깬 판에서 딴 별: 이룬 조건마다 한 비트 */
export const earn = S => S.endless || !S.won ? 0 : goals(S.stage, S.hard).reduce((a, g, i) => a | (look(g, S).on ? 1 << i : 0), 0);
export const bits = v => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1);
/** 지금까지 딴 별(비트). 막 하나나 전체의 합도 센다 */
export const have = (i, hard) => Save.star[i + (hard ? 'h' : 'n')] || 0;
export const sum = (a = 0, b = LIST.length) => { let n = 0; for (let i = a; i < b; i++) n += bits(have(i, 0)) + bits(have(i, 1)); return n; };
