// 전투 중의 표시. 바뀐 것만 고쳐 그린다. 돈은 왼쪽 위, 웨이브는 가운데 위, 봉멤 카드와 강화 창은 아래 띠에만 놓아 싸움터를 가리지 않는다.
import { UNIT, seat, LV, lvCost, aims, tell } from './units.js';
import { MEM } from './members.js';
import { cx, cy, ORB } from './field.js';
import { WALLET } from './sim.js';
import { goals, look } from './stars.js';
import { card, face3, bgd, foe, ricon, ico, digits, coin, core, stars3, role, hits } from './uikit.js';
import { skIcon } from './art/pack.js';
import { showBar } from './dev.js';
import { Save } from './save.js';
import { VP } from './vp.js';
const { max, min, ceil, floor, round, abs } = Math;
/** 카드 한 장의 폭: 고봉과 돈 단추 사이(706)를 팀 인원으로 나눠 채운다 */
const CARD = n => min(100, floor((706 - 5 * (n - 1)) / n / 2) * 2);
export class Hud {
  constructor(app) { this.app = app; this.c = {}; }
  open(S) {
    this.S = S; this.c = {}; this.lbl = new Map(); const E = S.endless;
    const el = this.el = document.createElement('div'); el.className = 'stg hud'; el.innerHTML = `<div class="ohp" style="left:calc(${cx(ORB[0])}*var(--u));top:calc(${cy(ORB[1]) + 21}*var(--u))"><div class="bar o"><i></i><b class="ol"></b></div></div>
  <div class="tray cloth"></div>
  <div class="mny ol"><span class="mcn">${coin(48)}</span><b class="n0"></b><span class="n12"><span class="n1"></span><span class="n2"></span></span></div>
  <div class="wave thn"><b class="wv"></b></div>
  <button class="skp" data-a="skip"><i class="skw"></i><b></b><span class="sbn"></span></button>
  <div class="tr">${Save.dev?.on ? `<button class="icb dvi" data-a="dev:open" title="개발자 모드" aria-label="개발자 모드">${ico('crown')}</button>` : ''}<button class="icb" data-a="speed" title="빠르게 (F)" aria-label="빠르게">${ricon('spd', 'a')}${ricon('spdo', 'b')}</button><button class="icb" data-a="pause" title="일시정지 (Esc)" aria-label="일시정지">${ricon('stp')}</button></div>
  <div class="qst thn">${E ? '' : stars3(0, 'starx')}<span class="qcd">${core()}<b>0</b></span></div>
  <div class="me"><button class="hero" data-a="hero"><span class="pf">${bgd('gobong')}${face3('gobong', 60, 64, 1.35)}</span><kbd>Space</kbd></button><button class="ult" data-a="march"><span class="pf"><i class="si"></i><i class="gg"></i></span><kbd>E</kbd></button><div class="bar h"><i></i><b class="ol"></b></div></div>
  <div class="deck">${S.team.map(id => card(id, `data-c="${id}"`, { w: CARD(S.team.length), h: 94, n: 1 })).join('')}</div>
  <button class="bt y wal" data-a="wallet"><span class="wl0">${ico('pig')}<b></b></span><span class="wl1"></span><span class="wl2"></span></button><div class="um pan" hidden></div>`;
    this.app.ui.append(el); const q = s => el.querySelector(s); this.G = E ? [] : goals(S.stage, S.hard).map((g, i) => ({ g, s: el.querySelectorAll('.qst .s3 img')[i] })); { const b = q('.qcd img').getBoundingClientRect(); S.sack = this.app.at({ clientX: b.left + b.width / 2, clientY: b.top + b.height * .8 }); } this.q = { ohp: q('.bar.o i'), oht: q('.bar.o b'), wv: q('.wv'), hh: q('.bar.h i'), ht: q('.bar.h b'), mny: q('.mny'), n0: q('.n0'), n1: q('.n1'), n2: q('.n2'), wal: q('.wal'), w0: q('.wl0 b'), w1: q('.wl1'), w2: q('.wl2'), gg: q('.gg'), ult: q('.ult'), um: q('.um'), deck: q('.deck'), sp: q('[data-a=speed]'), pf: q('.hero'), skp: q('.skp'), sk: q('.skp b'), sbn: q('.sbn') }; this.cards = Object.fromEntries(S.team.map(id => { const e = q(`[data-c=${id}]`); return [id, { e, cl: e.querySelector('.cl'), cs: e.querySelector('.cs'), n: e.querySelector('.cq b') }]; }));
  }
  close() { this.el?.remove(); this.el = null; }
  /** 이펙트 구경 무대: 아래 띠 하나만 놓는다 */
  show(S, id) { this.S = S; this.c = {}; this.lbl = new Map(); const el = this.el = document.createElement('div'); el.className = 'stg hud'; el.innerHTML = showBar(id); this.app.ui.append(el); }
  /** 고유 스킬 이름표 */
  names() { const M = this.lbl ||= new Map(), S = this.S; if (this.app.v.set.say) for (const s of S.says) if (!M.has(s.k)) { const e = document.createElement('b'); e.className = 'say ol'; e.textContent = UNIT[s.id].s; this.el.append(e); /* 이미 떠 있는 이름과 겹치면 그 위로 비켜 선다 */ const w = e.offsetWidth / VP.w * 960 / 2 + 3, x = max(70, min(890, s.X)); let y = max(66, s.Y - 76); for (let i = 0; i < 5; i++) { const o = [...M.values()].find(o => abs(o.bx[0] - x) < o.bx[2] + w && abs(o.bx[1] - y) < 21); if (!o) break; y = o.bx[1] - 21; if (y < 60) y = max(...[...M.values()].map(o => o.bx[1])) + 21; } e.bx = [x, y, w]; e.style.cssText = `left:calc(${x}*var(--u));top:calc(${y}*var(--u))`; M.set(s.k, e); } for (const [k, e] of M) if (!S.says.some(s => s.k === k)) { e.remove(); M.delete(k); } }
  /** 오른쪽 위의 별: 조건이 이뤄지거나 틀어지는 순간에 바뀐다. 조건 글은 일시정지 창에서 본다 */
  goals(S) {
    this.G.forEach(({ g, s }, i) => { const q = look(g, S), k = q.on ? 'on' : q.no ? 'no' : ''; const was = this.c['gk' + i]; this.put('gk' + i, k, () => { const n = ico(k === 'on' ? 'star' : 'starx'), t = document.createElement('i'); t.innerHTML = n; this.G[i].s = t.firstChild; s.replaceWith(t.firstChild); if (was === undefined || S.over) return; this.bump(this.G[i].s, k === 'on' ? 'pp' : 'shk'); this.app.snd(k === 'on' ? 'goal' : 'miss', .6); }); });
    this.put('cd', S.got, v => { const e = this.el.querySelector('.qcd'); e.lastChild.textContent = v; if (v) this.bump(e, 'pp'); });
  }
  put(k, v, f) { if (this.c[k] !== v) { this.c[k] = v; f(v); } }
  bump(e, c = 'bump') { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
  sync() {
    const S = this.S, Q = this.q, W = (e, v) => e.style.width = v; if (!this.el) return; this.names(); if (S.show) return; this.goals(S); this.put('hp', ceil(S.hp), v => { W(Q.ohp, v / S.hpM * 100 + '%'); Q.oht.textContent = `${v}/${S.hpM}`; }); this.put('wv', S.wave, v => { Q.wv.innerHTML = v ? `<em>${v}</em>${S.endless ? '' : `<small>/${S.waves}</small>`} 웨이브` : '준비'; if (v) this.bump(Q.wv); });
    this.put('hh', ceil(S.hero.ko ? 0 : S.hero.hp), v => { W(Q.hh, v / S.hero.max * 100 + '%'); Q.ht.textContent = `${max(0, v)}/${S.hero.max}`; }); this.put('on', S.hero.on, v => Q.pf.classList.toggle('on', !!v));
    // 웨이브 넘기기
    const sk = S.skip, cl = S.clear, b = sk ? S.bonus() : 0; this.put('sk', sk ? S.wave ? cl ? 3 : 2 : 1 : 0, v => { Q.skp.classList.toggle('in', !!v); if (v) Q.sk.textContent = v === 1 ? '첫 웨이브 시작' : '웨이브 넘기기'; if (v > 1 && !this.c.skw) this.app.snd('ting', .35); this.c.skw = v; }); if (sk) { this.put('sbn', `${cl && S.wave ? ceil(S.next) : ''}:${b}`, () => { Q.sbn.innerHTML = `${cl && S.wave ? `<em>${ceil(S.next)}초</em>` : ''}${b ? `${coin(12)}+${b}` : ''}`; }); }
    // 돈
    const c = floor(S.coin), m = WALLET[S.wal][1]; this.put('cn', c, v => { Q.n0.textContent = v; }); this.put('mx', c >= m, v => { Q.mny.classList.toggle('max', v); }); const [rate, , up] = WALLET[S.wal], N = WALLET[S.wal + 1], R = v => round(v * S.mod.coin * 10) / 10; if (S.earned > (this.c.en ?? 0) + .5) { if (this.c.en !== undefined && S.earned - this.c.en > 2) this.bump(Q.mny, 'pop'); this.c.en = S.earned; } this.c.en ??= S.earned;
    this.put('wl0', S.wave ? 1 : 0, v => Q.n2.classList.toggle('off', !v)); this.put('wl', S.wal + ':' + S.mod.coin, () => { Q.n1.textContent = '/' + m; Q.n2.textContent = `1초에 +${R(rate)}`; Q.w0.textContent = N ? 'LV.' + (S.wal + 1) : 'LV.MAX'; Q.w1.innerHTML = N ? `<span>1초에<b>${R(rate)}</b><i></i><em>${R(N[0])}</em></span><span>최대<b>${m}</b><i></i><em>${N[1]}</em></span>` : `<span>1초에<em>${R(rate)}</em></span><span>최대<em>${m}</em></span>`; Q.w2.innerHTML = up ? `${coin(14)}${digits(up)}` : ico('crown'); if (this.c.lv !== undefined && this.c.lv !== S.wal) this.bump(Q.wal, 'lvup'); this.c.lv = S.wal; }); this.put('wal', up && S.has(up) ? 'y' : up ? 'n' : 'x', v => { Q.wal.classList.toggle('off', v === 'n'); Q.wal.classList.toggle('can', v === 'y'); Q.wal.classList.toggle('top', v === 'x'); }); this.put('gg', S.D.free ? 0 : round(100 - S.gauge), v => { Q.gg.style.height = v + '%'; Q.ult.classList.toggle('rdy', v <= 0); }); this.put('sp', this.app.spd, v => Q.sp.classList.toggle('g', v > 1));
    for (const id of S.team) { const C = this.cards[id], n = S.left(id), cd = S.cool[id] > 0 && n > 0 ? round(S.cool[id] / (S.coolM?.[id] || 1) * 50) * 2 : 0; this.put('p' + id, `${n}/${S.cap(id)}`, () => { C.n.textContent = S.D.many ? '+' : `${n}/${S.cap(id)}`; }); this.put('d' + id, cd, v => { C.cl.style.height = v + '%'; if (!v && S.t > 2) this.bump(C.e, 'back'); }); this.put('t' + id, cd ? ceil(S.cool[id]) : '', v => { C.cs.textContent = v; }); this.put('s' + id, `${n ? '' : 'full '}${n && !S.has(UNIT[id].cost) ? 'poor ' : ''}${this.app.hold === id ? 'on' : ''}`, v => { C.e.className = 'card ' + v; }); }
    const s = this.app.sel, on = s && !this.app.aim; this.put('um', on ? `${s.k}:${s.lv}:${s.dir}:${s.max}:${S.mod.atk}:${s.lv < LV.max && !!S.has(lvCost(s.id, s.lv))}:${this.app.sure === s}` : 0, () => { Q.um.hidden = !on; Q.deck.classList.toggle('down', !!on); if (on) this.menu(s, S, c); });
  }
  /** 고른 봉멤: 아래 띠에 뜬다. 레벨, 강화하면 바뀌는 값, 고유 스킬, 강화(고봉 따봉)와 되팔기 */
  menu(s, S, c) {
    const A = s.kit, U = UNIT[s.id], up = s.lv < LV.max, p = up ? lvCost(s.id, s.lv) : 0, v = (x, k) => round(x * k[s.lv - 1]), row = (n, a, b) => `<span>${n}<b>${a}</b>${b !== undefined && b !== a ? `<i></i><em>${b}</em>` : ''}</span>`, at = A.dmg * S.mod.atk, hp = (A.hp || 150) * S.mod.hp, L = [row('공격력', v(at, LV.pow), up ? round(at * LV.pow[s.lv]) : undefined)]; if (seat(s.id) === 'road') L.push(row('체력', v(hp, LV.hp), up ? round(hp * LV.hp[s.lv]) : undefined)); if (s.lv + 1 === LV.fast) L.push(`<span>공격 속도<em>+${round((LV.as - 1) * 100)}%</em></span>`); if (s.lv + 1 === LV.uniq) L.push('<span><em class="uq">고유 스킬이 열려요!</em></span>'); if (aims(s.id)) L.push('<span class="ua">끌어서 방향 바꾸기</span>');
    const e = this.q.um, was = this.umk; this.umk = s.k; e.innerHTML = `<div class="pf up">${bgd(s.id, 1.7)}${face3(s.id, 80, 84, 1.7)}</div><div class="u1"><div class="uh">${role(U.role)}<b>${MEM[s.id].s}</b>${hits(s.id)}</div><div class="lvs">${Array.from({ length: LV.max }, (_, i) => `<i class="${i < s.lv ? 'on' : ''}"></i>`).join('')}<small>LV.${s.lv}</small></div><div class="us">${L.join('')}</div></div><div class="u2 ${s.lv >= LV.uniq ? '' : 'lk3'}">${skIcon(s.id, 1, 56)}<div><b>${U.s}</b>${s.lv >= LV.uniq ? '' : '<small>LV.4</small>'}<p>${tell(s.id, 'sd', S.rank[s.id])}</p></div></div><button class="bt ${up ? S.has(p) ? 'g' : 'g off' : 'y'} thb" ${up || S.D.on ? 'data-a="lvup"' : ''}><img src="assets/thumb.png" draggable="false"><b>${up ? '강화' : S.D.on ? 'LV.1로' : 'MAX'}</b>${up ? `<span>${coin(14)}${digits(p)}</span>` : ''}</button><button class="bt r sll" data-a="sell"><b>${this.app.sure === s ? '정말?' : '되팔기'}</b><span>${coin(12)}${digits(S.back(s))}</span></button>`; if (was === s.k && this.uml !== s.lv) this.bump(e.querySelector('.thb'), 'yes'); this.uml = s.lv;
  }
  /** 정예와 우두머리가 올 때 잠깐 뜨는 알림 */
  warn(id, boss) { const e = document.createElement('div'); e.className = 'warn' + (boss ? ' boss' : ''); e.innerHTML = `${foe(id)}<b>${boss ? '우두머리' : '정예'} 등장</b>`; this.el.append(e); setTimeout(() => e.remove(), 2300); }
  no(id) { const C = this.cards[id]; if (C) this.bump(C.e, 'shk'); }
}
