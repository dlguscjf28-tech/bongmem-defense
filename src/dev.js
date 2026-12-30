// 개발자 모드: 재화와 기록을 마음대로 바꾸고, 전투에서 무엇이든 해 보는 창. 켜면 스테이지·무한 모드가 모두 열리고 고봉밥·코어 판이 이 창을 여는 단추가 된다.
// 진짜 기록은 켤 때 따로 챙겨 두었다가(save.js 의 devOn) 끌 때 되돌릴 수 있다. 맨 아래 Show 는 한 명씩 이펙트를 구경하는 무대.
import { Save, DEV, GROW, store, devOn } from './save.js';
import { STAGES, stageOf, cx, cy, TOTAL, onPath, COLS, ROWS, road } from './field.js';
import { UNIT, LV, seat, tiles, line } from './units.js';
import { MEM } from './members.js';
import { WALLET } from './sim.js';
import { ico, rice, core, face3, bgd, role } from './uikit.js';
import { skIcon } from './art/pack.js';
const { round, max, min, hypot, floor } = Math, KS = Object.keys(GROW), IDS = Object.keys(UNIT), TOP = { gold: 999999, candy: 9999 };
const sw = (k, n, d) => `<button class="sw ${Save.dev[k] ? 'on' : ''}" data-a="dev:sw:${k}"><span><b>${n}</b><small>${d}</small></span><i></i></button>`, bt = (a, t, c = '') => `<button class="bt ${c}" data-a="dev:${a}">${t}</button>`;
const TAB = [['cash', '재화·성장', 'coin'], ['rec', '기록', 'star'], ['war', '전투', 'fist'], ['fx', '이펙트', 'play']];
const PAGE = {
  cash: () => `<div class="dvm">${[['gold', '고봉밥', rice(1), [-1000, -100, 100, 1000]], ['candy', '코어', core(1), [-10, -1, 1, 10]]].map(([k, n, i, L]) => `<div class="dvb">${i}<b>${n}</b><input type="number" inputmode="numeric" min="0" max="${TOP[k]}" value="${Save[k]}" data-n="${k}"><span>${L.map(v => bt(`${k}:${v}`, v > 0 ? '+' + v : v)).join('')}${bt(k + ':max', '최대', 'y')}</span></div>`).join('')}</div>
  <div class="dvg">${KS.map(k => `<div><b>${GROW[k][0]}</b><span>${bt(`g-:${k}`, '−')}<em>${Save.grow[k] || 0}</em>${bt(`g+:${k}`, '+')}</span></div>`).join('')}</div>
  <div class="dvr"><span>성장 모두</span>${bt('gall:0', 0)}${bt('gall:5', 5)}${bt('gall:10', 10)}<span>봉멤 랭크 모두</span>${[1, 2, 3, 4, 5].map(n => bt('rall:' + n, n)).join('')}</div>`,
  rec: () => `<p class="dvp">누를 때마다 별이 0개 → 보통 3개 → 어려움까지 6개로 바뀌어요.</p><div class="dvs">${Array.from({ length: STAGES }, (_, i) => { const [a, k] = stageOf(i), n = [0, 1].map(h => (Save.star[i + 'nh'[h]] || 0).toString(2).replace(/0/g, '').length); return `<button class="bt ${n[0] + n[1] > 5 ? 'y' : n[0] ? 'g' : ''}" data-a="dev:st:${i}"><b>${a + 1}-${k + 1}</b><small>${ico('star')}${n[0] + n[1]}/6</small></button>`; }).join('')}</div><div class="dvr">${bt('star:6', '별 모두 따기', 'y')}${bt('star:0', '별 모두 지우기')}${bt('best:0', '무한 기록 지우기')}</div>`,
  war: S => `<div class="dvt">${sw('free', '모두 공짜', '코인·고봉밥·코어·게이지')}${sw('cool', '기다림 없음', '다시 놓기까지 0초')}${sw('many', '배치 수 제한 없음', '같은 봉멤을 몇 명이든')}${sw('mem', '봉멤 무적', '맞아도 체력이 그대로')}${sw('orb', '덩어리 무적', '적이 닿아도 괜찮다')}${sw('stop', '적 멈추기', '길 위에 그대로 선다')}</div>
  ${S ? `<div class="dva">${bt('coin', '코인 가득')}${bt('gauge', '대행진 게이지 가득')}${bt('lvall', '모두 LV.5')}${bt('cast', '고유 스킬 모두 쓰기', 'y')}${bt('kill', '적 모두 없애기')}${bt('wave:1', '다음 웨이브')}${bt('wave:9', '마지막 웨이브')}${bt('win', '바로 이기기', 'g')}${bt('lose', '바로 지기', 'r')}</div>` : '<p class="dvp">전투 중에 이 창을 열면 코인, 웨이브, 고유 스킬도 바로 바꿀 수 있어요.</p>'}`,
  fx: () => `<p class="dvp">봉멤을 고르면 연습 무대에서 기본 공격과 고유 스킬을 구경해요.</p><div class="dvf">${IDS.map(id => `<button data-a="dev:show:${id}" title="${MEM[id].n || MEM[id].s}"><span class="pf">${bgd(id)}${face3(id, 46, 46, 1)}</span></button>`).join('')}</div>`,
};
let tab = 'cash';
/** 개발자 모드 창을 연다 */
export function devWin(sc, t) {
  const app = sc.app, S = app.S; if (t) tab = t; else if (S) tab = 'war'; Save.dev ||= { ...DEV };
  const s = sc.open('', { c: 'dim', id: 'dev', off: store }), live = () => S && !S.show && !S.over;
  s.draw = () => { const on = Save.dev.on; s.e.innerHTML = `<div class="dvw" data-w=""><button class="bt r xx" data-a="back">${ico('x')}</button><b class="ctt">개발자 모드</b>${on ? `<button class="sw on dvo" data-a="dev:off"><b>켜짐</b><i></i></button><div class="ctb">${TAB.map(([k, n, i]) => `<button class="bt ${tab === k ? 'y' : ''}" data-a="tab:${k}">${ico(i)}${n}</button>`).join('')}</div><div class="dvc">${PAGE[tab](live() ? S : 0)}</div>` : `<div class="dvn"><p>모든 스테이지와 무한 모드가 열리고, 재화·성장·랭크·별을 마음대로 바꿀 수 있어요.<br>전투에서는 코인이 없어도 무엇이든 누를 수 있어요.</p><p>지금 기록은 따로 챙겨 두니, 끌 때 되돌릴 수 있어요.</p>${bt('on', '<b>개발자 모드 켜기</b>', 'g big')}</div>`}</div>`; };
  s.draw(); s.tab = k => { tab = k; s.draw(); };
  s.e.addEventListener('input', e => { const k = e.target.dataset.n; if (k) { Save[k] = max(0, min(TOP[k], floor(+e.target.value || 0))); store(); } }); s.e.addEventListener('change', e => { if (e.target.dataset.n) s.draw(); });
  s.keys = k => { if (k === 'escape') app.act('back'); };
  return s;
}
/** 단추가 하는 일. 창을 다시 그려야 하면 1 */
export function devDo(app, x, y) {
  const sc = app.sc, V = Save.dev ||= { ...DEV }, S = app.S;
  switch (x) {
    case 'open': app.snd('open'); devWin(sc, y); return;
    case 'on': devOn(1); app.snd('fanf', .6); break;
    case 'off': { const s = sc.open(`<div class="ask" data-w=""><b>개발자 모드를 끌까요?</b><p>켜기 전의 기록으로 돌아가거나, 지금 바꾼 기록을 그대로 쓸 수 있어요.</p><div class="two"><button class="bt" data-a="dev:keep">지금 기록 쓰기</button><button class="bt g" data-a="dev:real">원래 기록으로</button></div></div>`, { c: 'dim top9', id: 'ask' }); s.keys = k => { if (k === 'escape') app.act('back'); }; app.snd('ui'); return; }
    case 'keep': case 'real': devOn(0, x === 'real'); app.snd('ok'); sc.close(undefined, 1); if (S) S.team = S.team.filter(id => UNIT[id]); break;
    case 'gold': case 'candy': Save[x] = y === 'max' ? TOP[x] : max(0, min(TOP[x], Save[x] + +y)); app.snd('coins', .4); break;
    case 'g+': case 'g-': Save.grow[y] = max(0, min(GROW[y][3], (Save.grow[y] || 0) + (x === 'g+' ? 1 : -1))); app.snd('ui'); break;
    case 'gall': for (const k of KS) Save.grow[k] = +y; app.snd('ui'); break;
    case 'rall': for (const id of IDS) Save.rank[id] = +y; app.snd('ui'); break;
    case 'st': { const n = [0, 1].map(h => Save.star[y + 'nh'[h]] || 0), q = n[0] < 7 ? 1 : n[1] < 7 ? 2 : 0; [0, 1].forEach(h => { const k = y + 'nh'[h]; if (q > h) { Save.star[k] = 7; Save.clear[k] = 1; } else { delete Save.star[k]; delete Save.clear[k]; } }); app.snd('ui'); break; }
    case 'star': for (let i = 0; i < STAGES; i++) for (const h of 'nh') { if (+y) { Save.star[i + h] = 7; Save.clear[i + h] = 1; } else { delete Save.star[i + h]; delete Save.clear[i + h]; } } app.snd(+y ? 'star2' : 'ui', .7); break;
    case 'best': Save.best = {}; app.snd('ui'); break;
    case 'sw': V[y] = V[y] ? 0 : 1; app.snd('ui'); break;
    case 'show': { const go = () => app.enter({ show: y, stage: 3 }); app.snd('ok'); if (S && !S.show) sc.ask('지금 전투를 끝낼까요?', '이펙트를 구경하러 가면 이번 판은 여기서 끝나요.', '구경하기', go); else go(); return; }
    case 'go': app.show?.turn(+y); return; case 'hit': app.snd('ui', .5); app.show?.hit(); return; case 'use': app.snd('ui', .5); app.show?.use(); return;
    default: war(app, S, x, y); return;
  }
  store(); sc.top?.draw?.();
}
/** 전투 중에 바로 하는 일 */
function war(app, S, x, y) {
  if (!S || S.over) { app.snd('deny'); return; } const shut = () => { while (app.sc.st.length) app.sc.close(undefined, 1); };
  if (x === 'coin') { S.coin = WALLET[S.wal][1]; app.snd('coins', .6); } else if (x === 'gauge') { S.gauge = 100; app.snd('ui'); }
  else if (x === 'lvall') { for (const u of S.units) { while (u.lv < LV.max) { const p = u.paid, c = S.coin; S.coin = 1e9; S.lvUp(u); S.coin = c; u.paid = p; } } shut(); }
  else if (x === 'cast') { shut(); S.units.forEach((u, i) => S.later(i * .12, () => S.units.includes(u) && S.cast(u))); }
  else if (x === 'kill') { shut(); for (const m of [...S.mobs]) S.hurt(m, m.hp + 9, { all: 1, sure: 1, big: 1 }); }
  else if (x === 'wave') { if (S.wave >= S.waves) { app.snd('deny'); return; } shut(); if (+y > 1 && !S.endless) { S.q = []; S.wave = S.waves - 1; } S.call(); }
  else if (x === 'win') { shut(); S.q = []; S.mobs = []; S.wave = S.endless ? S.wave : S.waves; S.over = .001; S.won = 1; app.snd('win', .9); } else if (x === 'lose') { shut(); S.hp = 0; S.over = .001; S.won = 0; app.snd('lose', .9); }
}
/** 이펙트 구경 무대: 한 명을 좋은 자리에 세우고, 쓰러지지 않는 적과 다친 이웃을 곁에 둔다 */
const PAL = ['haetnyang', 'bongsik', 'songpan', 'cecilia', 'gekos', 'omae'];
export class Show {
  constructor(app, S, id) { this.app = app; this.S = S; this.id = id; S.show = 1; S.wave = 1; S.dev = { on: 1, free: 1, cool: 1, many: 1, orb: 1, mem: 0, stop: 0 }; S.hero.ko = 1e9; S.hero.X = S.hero.Y = -400; this.place(); }
  /** 화면 가운데에 가까우면서 길이 가장 많이 드는 칸 */
  seat(id) { const S = this.S, on = seat(id); let b = 0, k = -1e9; for (let r = 1; r < ROWS - 1; r++) for (let c = 2; c < COLS - 2; c++) { if (!S.ok(id, c, r)) continue; const d = S.bestDir(id, c, r), n = tiles(id, c, r, d, COLS, ROWS).filter(([x, y]) => road(x, y)).length, q = (on === 'road' ? min(4, n) * .5 : min(8, n)) - hypot(cx(c) - 480, (cy(r) - 270) * 1.4) / 45; if (q > k) { k = q; b = [c, r, d]; } } return b; }
  place() {
    const S = this.S, id = this.id, [c, r, d] = this.seat(id); const u = this.u = S.put(id, c, r, d); while (u.lv < 5) S.lvUp(u); S.fxs = []; S.bits = [];
    this.pals = []; const L = []; for (const k of u.set) { const x = k % 64, y = floor(k / 64); L.push([x, y]); } const near = Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, floor(i / COLS)]).filter(([x, y]) => u.set.has(S.key(x, y))).sort((a, b) => hypot(a[0] - c, a[1] - r) - hypot(b[0] - c, b[1] - r));
    if (['supp', 'heal'].includes(UNIT[id].role) || id === 'gaho' || id === 'anna') for (const p of PAL.filter(p => p !== id)) { if (this.pals.length > 1) break; const q = near.find(([x, y]) => S.ok(p, x, y) && x !== c && hypot(x - c, y - r) > .9); if (!q) continue; const a = S.put(p, ...q); if (!a) continue; while (a.lv < 3) S.lvUp(a); a.idle1 = 1; this.pals.push(a); }
    S.fxs = []; S.bits = []; /* 적이 모이는 자리: 사거리 안에서 가장 가까운 길. 멀리서 쏘는 봉멤은 조금 떨어진 길 */ const R = S.roads(u).map(([x, y]) => [hypot(x - u.X, y - u.Y), onPath(x, y)]).sort((a, b) => a[0] - b[0]); this.at = u.pd || min(TOTAL - 90, max(200, R.length ? R[min(R.length - 1, R.length >> 2)][1] : onPath(u.X, cy(r)))); this.t = 0; this.foes();
  }
  foes() { const S = this.S, n = seat(this.id) === 'road' ? 5 : 7; while (S.mobs.filter(m => !m.dead).length < n) { const i = S.mobs.length; S.spawn({ id: ['sikppang', 'sibong', 'ppanyang', 'josu', 'bongsin'][i % 5], big: 0, w: 1 }); const m = S.mobs.at(-1); m.arm = 0; m.dum = 1; m.mhp = m.hp = 9000; m.d = max(6, this.at - 70 + i * 26 - (this.u.pd ? 20 : 0)); S.place(m); } }
  tick(dt) {
    const S = this.S, u = this.u; S.next = 99; S.kills = 0; if (!S.units.includes(u)) { S.units.push(u); u.hp = u.max; } u.hp = max(u.hp, u.max * .9); for (const a of this.pals) a.hp = min(a.hp, a.max * .62); for (const a of this.pals) a.cd = 9; /* 고유 스킬은 단추를 눌렀을 때만 */ u.sc = 99; for (const a of this.pals) a.sc = 99;
    for (const m of S.mobs) { m.hp = m.mhp; m.v = 15; m.atk = 1; if (m.d > this.at + 130 || m.d > TOTAL - 60) { m.d = max(6, this.at - 170); m.blk = 0; } } this.foes();
  }
  hit() { this.u.cd = 0; this.u.hid = 0; }
  use() { this.S.cast(this.u); }
  turn(k) { const L = IDS, i = (L.indexOf(this.id) + k + L.length) % L.length; this.app.snd('page', .6); this.app.restage(L[i]); }
}
/** 구경 무대의 아래 띠 */
export const showBar = id => { const U = UNIT[id]; return `<div class="dmo pan"><button class="bt" data-a="dev:go:-1" aria-label="앞 봉멤">${ico('left')}</button><span class="pf">${bgd(id)}${face3(id, 60, 60, 1.35)}</span><div class="dmn"><b>${MEM[id].n || MEM[id].s}</b><small>${role(U.role)}</small></div><button class="bt dmb" data-a="dev:hit">${skIcon(id, 0, 40)}<span><small>기본 공격</small><b>${U.a}</b></span></button><button class="bt y dmb" data-a="dev:use">${skIcon(id, 1, 40)}<span><small>고유 스킬</small><b>${U.s}</b></span></button><button class="bt" data-a="dev:go:1" aria-label="다음 봉멤">${ico('right')}</button><button class="bt r" data-a="quit">나가기</button></div>`; };
