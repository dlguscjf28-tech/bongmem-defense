// 봉멤 22명과 봉우리 9명의 스킬. 이름·설명·숫자는 roster.json(→ units.js 의 UNIT), 여기는 움직임과 이펙트만 있다.
//   go(S,u,t,d) 기본 공격   aid(S,u) 적이 없어도 할 일이 있는가   skip(S,u,t) 적이 있어도 지금은 할 일이 없는가   tick(S,u,dt) 늘 하는 일   fast(u) 공격 빠르기 배수
//   uniq(S,u,d) 쿨타임이 있는 고유 스킬(할 일이 없으면 0)
//   그 일이 생겼을 때: every 누가 공격함  kill 적이 쓰러짐(더 줄 코인을 돌려준다)  hurt 맞음  dodge 피함  last 쓰러지기 직전  guard 옆 봉멤이 맞음  goat 염소가 때림
// S.near(u,0,n) S.cells(u,f) 처럼 봉멤을 넣으면 그 칸 안의 적만 고른다. u.a 는 바라보는 방향의 각도, on(u) 는 고유 스킬이 열렸는가.
// 소리는 봉멤마다 정해진 이름: a_이름 기본, h_이름 맞는 소리, u_이름 고유(audio.js)
import { UNIT, LV } from './units.js';
import { CP } from './data.js';
import { onPath } from './field.js';
const { PI, cos, sin, atan2, random, min, max, floor, hypot, abs } = Math, T = PI * 2, up = 20, rnd = v => (random() - .5) * 2 * v, V = u => u.kit.v, on = u => u.lv >= LV.uniq, W = m => m.big === 2 ? .3 : m.big ? .55 : 1;
/** 다친 봉멤 가운데 가장 위험한 하나 */
const weak = (S, u, q = .97) => { let b = 0, k = q; S.allies(u, a => { const r = a.hp / a.max; if (r < k) { k = r; b = a; } }); return b; };
const busy = (S, u, n = 3) => { if (S.force) return true; const L = S.near(u, 0, 40); return L.length >= n || L.some(e => e.big); };
const burst = (S, f, X, Y, n, v = 90, life = .6) => { for (let i = 0; i < n; i++) S.bit(f, X, Y, i / n * T + rnd(.2), v, life); };
/** 총구의 불꽃: 겨눈 쪽으로 뿜는다 */
const gun = (S, X, Y, t) => { const a = atan2(t.Y - t.top * .45 - Y, t.X - X); S.fx('muzzle', X, Y, { r: a }); S.chips('hare', X, Y, Y + 30, a, 3, 200); };
/** 날아가는 금빛 주먹. 아홉 방향으로 미리 그려 두고, 왼쪽은 뒤집어 쓴다. o 는 비껴 나가는 폭 */
const fist = (S, X, Y, t, o, on) => { const a = atan2(t.Y - t.top * .45 - Y, t.X - X), l = cos(a) < 0, b = l ? PI - a : a, k = max(0, min(8, Math.round(((b > PI ? b - T : b) + PI / 2) / (PI / 8)))); S.shot({ f: 'f.fist' + k, fl: l, X: X - sin(a) * o, Y: Y + cos(a) * o * .8, t, v: 760, anim: 20, trail: 'gold', ghost: !on, dmg: 0, hit: 'mou', l: [1, .85, .4], on }); };
/** 나는 봉멤 옆의 봉멤들(고봉 빼고) */
const pals = (S, u) => S.units.filter(a => a !== u && u.set.has(S.key(a.c, a.r)));
export const ATK = {
  // ---------- 딜러 ----------
  gaho: {
    go(S, u, t, d) { const a = atan2(t.Y - u.Y, t.X - u.X), R = max(120, S.dist(u, t) + 34), v = 330; S.shot({ f: 'f.gahoarc', X: u.X + cos(a) * 10, Y: u.Y - up + 4, a, v, life: R / v * 2, back: u, bk: V(u)['돌아올 때(배)'], rr: 24, anim: 18, dmg: d, hit: 'sword', ef: 'gahohit', trail: 'sword', l: [1, .86, .45], snd: 'h_gaho' }); S.fx('gahocast', u.X + cos(a) * 20, u.Y - 18 + sin(a) * 14, { r: a }); },
    every(S, s) { s.cnt = (s.cnt || 0) + 1; if (s.cnt < V(s)['저주까지(번)'] || !S.mobs.some(m => S.hit(m))) return; s.cnt = 0; s.at = .36; S.as(s, () => ATK.gaho.curse(S, s, s.kit.dmg * S.pow(s))); },
    curse(S, u, d) { S.say(u); S.dusk = 1.1; S.shake(.4); S.fx('rune', u.X, u.Y - 3, { p: 'dark' }); S.fx('wave2', u.X, u.Y - 5, { p: 'dark' }); S.mobs.filter(m => S.hit(m)).forEach((e, i) => S.later(.18 + min(.5, i * .03), () => { if (e.dead) return; if (i < 16) S.fx('curse', e.X, e.Y + 3); else S.fx('puff', e.X, e.Y - e.top * .5, { p: 'dark' }); S.hurt(e, d * V(u)['저주 피해(배)'], { hit: 'dark', ef: 0, big: 1 }); /* 신 가호가 둘이면 저주가 잇따라 터져 적이 영영 못 온다. 같은 적은 잠시 쉬었다가 다시 걸린다 */ if (e.bkT > S.t) return; e.back = V(u)['뒷걸음(초)'] * W(e); e.bkT = S.t + V(u)['다시 걸리기까지(초)']; })); },
  },
  bia: {
    tick(S, u, dt) { const n = on(u) ? V(u)['고유 일벌 수'] : V(u)['일벌 수'], B = S.pets.filter(b => b.u === u); u.egg = (u.egg ?? .3) - dt; if (B.length < n && u.egg <= 0) { u.egg = u.kit.cd * (S.mobs.length ? 1 : .5); u.at = .36; S.pets.push({ u, X: u.X, Y: u.Y - 26, ph: random() * 6, cd: .4, k: B.length, t: 0 }); S.fx('hive', u.X, u.Y - 30, { l: 'main', z: u.Y / 1.5 - 1 }); S.snd('a_bia', .6); } },
    solo: 1, go() { },
    uniq(S, u, d) { const t = S.strong(u, 1)[0], B = S.pets.filter(b => b.u === u); if (S.force) while (B.length < 3) { const b = { u, X: u.X, Y: u.Y - 26, ph: B.length * 2, cd: .4, k: B.length, t: 0 }; B.push(b); S.pets.push(b); } if (!t || B.length < 3) return 0; for (const b of B) { b.dive = t; b.dd = d * V(u)['내리꽂기(배)']; } S.fx('hive', u.X, u.Y - 30, { l: 'main', z: u.Y / 1.5 - 1 }); S.later(.45, () => { S.fx('honey', t.X, t.Y + 8); S.chips('honey', t.X, t.Y - 10, t.Y + 6, -PI / 2, 10, 190); S.zone({ f: 'f.pool', X: t.X, Y: t.Y, r: 46, life: 4, every: .5, dmg: d * .5, slow: .5 }); }); return 1; },
  },
  mikaela: {
    ray(S, u, t, d, s = 1) { const x = t.X, y = t.Y; S.fx(s < 1 ? 'ray2' : 'ray', x, y + 5); S.fx('wave', x, y - 2, { p: 'holy' }); S.chips('holy', x, y - 6, y + 4, -PI / 2, s < 1 ? 4 : 9, 180); S.light(x, y, 100 * s, '#fff0b0', .4); S.circle(x, y, 30 * s, e => S.hurt(e, d * (e === t ? 1 : .5), { stun: .3 * s, hit: 'holy', ef: e === t ? 0 : undefined, big: s === 1 && e === t })); if (s === 1) for (let i = 0; i < 3; i++) S.bit('feather', x, y - 30, -PI / 2 + rnd(1.4), 60, .9); S.snd('h_mikaela', s); },
    go(S, u, t0, d) { if (u.wing > 0) return; const t = S.strong(u, 1)[0] || t0, k = min(V(u)['거리 보너스 최대(배)'], 1 + S.dist(u, t) / 420); S.fx('hit', t.X, t.Y - t.top * .5, { p: 'holy' }); S.fx('rune', t.X, t.Y - 2, { p: 'holy', rate: 30 }); S.later(.22, () => ATK.mikaela.ray(S, u, t, d * k)); },
    tick(S, u, dt) { if (!(u.wing > 0)) return; u.wing -= dt; u.at = .2; u.wt = (u.wt || 0) - dt; if (u.wt > 0) return; u.wt = V(u)['빛기둥 간격(초)']; const L = S.mobs.filter(m => S.hit(m)).sort((a, b) => (b.air || 0) - (a.air || 0) || b.d - a.d).slice(0, 8); if (L.length) ATK.mikaela.ray(S, u, L[(u.wn = (u.wn || 0) + 1) % L.length], u.kit.dmg * S.pow(u) * V(u)['빛기둥 피해(배)'], .7); },
    uniq(S, u) { if (!S.force && S.mobs.filter(m => S.hit(m)).length < 4 && !S.mobs.some(m => m.big && S.hit(m))) return 0; u.wing = V(u)['날개(초)']; S.fx('wave2', u.X, u.Y - 4, { p: 'holy' }); S.shake(.15); burst(S, 'feather', u.X, u.Y - 26, 9, 90, 1); return 1; },
  },
  anna: {
    go(S, u, t0, d) { const v = V(u); let t = u.tg; if (!t || t.dead || !S.sees(u, t)) { t = u.tg = t0; S.fx('hit2', t.X, t.Y - t.top - 6, { p: 'tox' }); } S.shot({ f: 'syr', X: u.X + u.face * 8, Y: u.Y - up, t, v: 460, turn: 1, ra: PI / 4, dmg: d, hit: 'tox', ef: 'tox', trail: 'tox', snd: 'h_anna', on: e => { e.tox = min(v['최대 독'], (e.tox || 0) + 1); e.toxD = max(e.toxD || 0, d * v['독 피해(%)'] / 100); e.toxU = u; } }); },
    kill(S, s, m) { if (s.tg !== m) return 0; s.tg = 0; if (!on(s)) return 0; const L = S.units.filter(a => a.hp < a.max).sort((a, b) => a.hp / a.max - b.hp / b.max).slice(0, V(s)['치료 인원']); if (!L.length) return 0; S.as(s, () => { S.say(s); for (const a of L) { S.fx('heal', a.X, a.Y + 4); burst(S, 'f.cross', a.X, a.Y - 20, 4, 60, .7); S.cure(a, a.max * V(s)['치료(%)'] / 100, 1); S.light(a.X, a.Y, 70, '#a8ffe8', .4); } S.snd('heal', .6); }); return 0; },
  },
  cecilia: {
    go(S, u, t0, d) { const n3 = m => (m.gem || 0).toString(2).split('1').length, t = S.near(u, 0, 30).sort((a, b) => (b.air || 0) - (a.air || 0) || n3(b) - n3(a) || b.d - a.d)[0] || t0, k = [0, 1, 2].find(i => !((t.gem || 0) >> i & 1)) ?? u.n % 3, m = on(u) ? 1 + V(u)['최대 증가(%)'] / 100 * min(1, S.coin / S.purse()) : 1; S.shot({ f: 'jewelB', k, X: u.X + 8 * u.face, Y: u.Y - up - 4, t, v: 460, trail: ['rose', 'jel', 'grass'][k], dmg: d * m, hit: 'ice', l: [.5, .7, 1], snd: 'h_cecilia', on: e => { e.gem = (e.gem || 0) | 1 << k; if (e.gem < 7) return; e.gem = 0; S.fx('wave', e.X, e.Y - 2, { p: 'ice' }); S.fx('gem', e.X, e.Y - e.top * .45); burst(S, 'jewel', e.X, e.Y - 14, 6, 110, .5); S.circle(e.X, e.Y, 42, q => S.hurt(q, d * m * V(u)['세트 피해(배)'] * (q === e ? 1 : .5), { hit: 'ice', ef: q === e ? 0 : undefined, big: 1 })); S.snd('gemset', .5); if (on(u)) { S.gain(V(u)['세트 코인']); S.num('+' + V(u)['세트 코인'], 'coin', e.X, e.Y - 40); S.say(u); } } }); },
  },
  songpan: {
    go(S, u, t0, d) { const t = S.near(u, 0, 30).sort((a, b) => (b.term || 0) - (a.term || 0) || b.d - a.d)[0] || t0; S.fx('gavel', t.X, t.Y - 2); S.later(.14, () => { if (t.dead) return; const n = t.term || 0, k = 1 + n * V(u)['형량 피해(%)'] / 100; S.fx('wave', t.X, t.Y - 2, { p: 'wood' }); if (n > 2) S.fx('dustring', t.X, t.Y - 2); S.hurt(t, d * k, { hit: 'wood', ef: 0, big: n > 3 }); t.term = min(5, n + 1); S.snd('h_songpan', .7 + n * .08, 1.12 - n * .05); if (on(u) && t.term >= 5 && !t.dead && !(t.jcd > 0)) { t.term = 0; t.jail = V(u)['감옥(초)'] * W(t); t.jcd = t.jail + 6; t.jt = S.t; S.frail(t, V(u)['받는 피해(%)'], t.jail); t.stun = max(t.stun, t.jail); S.later(.13, () => { S.shake(.24); S.snd('heavy', .8, .8); S.fx(t.big ? 'slam' : 'dustring', t.X, t.Y - 2); S.chips('wood', t.X, t.Y - 6, t.Y + 4, -PI / 2, 8, 170); }); S.say(u); } }); },
  },
  gangja: {
    go(S, u, t, d) {
      const T = []; S.cells(u, e => T.push(e)); let a = u.a; if (T.length) { let X = 0, Y = 0; for (const e of T) { X += e.X; Y += e.Y - 13; } const b = atan2(Y / T.length - u.Y + 9, X / T.length - u.X); if (cos(b - a) > .35) a = b; } const k = (u.n - 1) % 4, late = e => on(u) && (e.slow > .05 || e.blk || e.stun > 0), hit = (e, q, big) => { const l = late(e); S.hurt(e, q * (l ? V(u)['호통 피해(배)'] : 1), { hit: 'ink', ef: k === 3 ? 0 : undefined, big: big || l }); if (l && k === 3) { S.fx('hitb', e.X, e.Y - e.top * .6, { p: 'ow' }); S.say(u); } }; if (k < 3) { const e = T[k % (T.length || 1)] || t, y = e.Y - 13, b = atan2(y - u.Y + 9, e.X - u.X), q = min(30, hypot(e.X - u.X, y - u.Y + 9) * .4); S.fx('ink', e.X - cos(b) * q, y - sin(b) * q, { r: b + [-.2, .2, 0][k], f: k === 1 }); S.chips('ink', e.X, y, e.Y + 4, b, 4, 170); S.cells(u, e => hit(e, d)); S.snd('h_gangja', .6, 1.1 + k * .1); return; }
      const X = u.X + cos(a) * S.len(u) * .55, Y = u.Y + sin(a) * S.len(u) * .55; S.fx('inkx', X, Y - 12); for (const [c, r] of S.roads(u)) S.chips('ink', c, r, r + 12, -PI / 2, 4, 180); S.cells(u, e => hit(e, d * V(u)['완성 피해(배)'], 1)); S.shake(.14); S.snd('h_gangja', 1, .75);
    },
  },
  pakkang: {
    go(S, u, t, d) { const v = V(u); S.later(.14, () => { if (t.dead) return; S.fx('clang', t.X, t.Y - t.top * .45); S.fx('kkang', t.X + 6, t.Y - t.top - 14, { p: 'pen', rate: 14, l: 'num' }); if (t.arm > 0) { t.arm = 0; burst(S, 'shard', t.X, t.Y - 18, 6, 110, .6); } S.frail(t, v['받는 피해(%)'], v['깨짐(초)']); S.hurt(t, d, { hit: 'pen', ef: 0, big: 1, stun: .2 }); S.jolt(.22); S.snd('h_pakkang', .8); }); },
    uniq(S, u, d) { const e = S.first(u); if (!e || !busy(S, u)) return 0; const v = V(u), n = v['펭귄 수'], d0 = min(S.total - 20, e.d + 40); for (let i = 0; i < n; i++) S.later(i * .28, () => { S.runs.push({ k: 'peng', d: d0, to: max(0, d0 - 260), v: 230, r: 22, off: (i - (n - 1) / 2) * 12, dmg: d * v['펭귄 피해(배)'], stun: v['넘어짐(초)'], hit: 'ice', u, seen: new Set() }); S.snd('peng', .6, 1 + i * .08); }); return 1; },
  },
  // ---------- 서포터 ----------
  mikaelin: {
    aid: (S, u) => S.mobs.length && S.star(u),
    go(S, u, t, d) { const a = S.star(u); if (a) { a.promo = V(u)['강한 공격 수']; a.promoK = V(u)['피해 증가(%)'] / 100; S.fx('promo', a.X, a.Y + 4); S.fx('wave', a.X, a.Y - 2, { p: 'pink' }); S.snd('h_mikaelin', .6); } if (t !== u) S.shot({ f: 'chessS', X: u.X, Y: u.Y - 8, t, v: 320, dmg: d, hit: 'rose', ef: 'chesshit', trail: 'pink' }); },
    uniq(S, u) { const P = pals(S, u), v = V(u); if (!P.length || !busy(S, u, 2)) return 0; S.fx('snap', u.X, u.Y - 26); S.light(u.X, u.Y - 20, 210, '#ffffff', .5); for (const a of [u, ...P]) { if (a !== u && a.sc > 0) a.sc = max(0, a.sc - v['당기는 시간(초)']); S.cheer(a, v['공격력(%)'], 4); S.rise('photo', a.X, a.Y - 52); } S.cells(u, e => { S.hurt(e, 1, { stun: v['눈부심(초)'], hit: 'poof' }); }); return 1; },
  },
  omae: {
    aid: (S, u) => S.mobs.length && pals(S, u).length,
    go(S, u, t, d) { const four = u.n % 4 === 0; S.fx(four ? 'music' : 'wave', u.X, u.Y - 5, { p: 'wine' }); if (four) S.fx('wave2', u.X, u.Y - 5, { p: 'wine' }); for (let k = 0; k < (four ? 9 : 4); k++) S.bit('note', u.X, u.Y - 18, k / (four ? 9 : 4) * T, four ? 130 : 80); S.cells(u, e => S.hurt(e, d * (four ? 2 : 1), { hit: 'wine' })); for (const a of pals(S, u)) { a.haste = 2.4; a.hasteK = V(u)['공격 속도(%)'] / 100; if (four) { a.cd = min(a.cd, .05); S.fx('wave', a.X, a.Y - 3, { p: 'gold' }); } } if (four) S.light(u.X, u.Y, 130, '#ff8a9a', .4); S.snd('note' + (u.n % 4), four ? .9 : .6); },
    uniq(S, u) { const n = V(u)['막는 횟수'], P = pals(S, u).filter(a => a.pd && (a.no || 0) < n); if (!P.length || !busy(S, u, 2)) return 0; for (const a of P) { a.no = n; S.rise('ic_omae', a.X, a.Y - 50, 1); S.fx('wave', a.X, a.Y - 3, { p: 'wine' }); } S.fx('music', u.X, u.Y - 5); return 1; },
  },
  bongsik: {
    tick(S, u, dt) { u.hug = (u.hug || 0) - dt; if (u.hug > 0) return; u.hug = .5; for (const a of pals(S, u)) { S.cheer(a, V(u)['공격력(%)'], .8); if (random() < .18) S.bit('heart', a.X, a.Y - 34, -PI / 2, 34, .8); } },
    go(S, u, t, d) { S.shot({ f: 'coin', X: u.X, Y: u.Y - up, t, v: 330, anim: 18, trail: 'cash', dmg: d, hit: 'cash', snd: 'h_bongsik', on: e => S.bit('coin', e.X, e.Y - 18, -PI / 2 + rnd(.6), 70, .5) }); },
    kill(S, s, m) { if (!s.set.has(m.key)) return 0; S.fx('coins', m.X, m.Y + 4); return V(s)['용돈']; },
    uniq(S, u, d) { if (!busy(S, u, 4)) return 0; const v = V(u); let n = 0; S.fx('wave2', u.X, u.Y - 5, { p: 'dark' }); S.cells(u, e => { const c = v['훔치는 코인'] * (e.big ? 3 : 1); if (n++ < 10) S.fx('steal', e.X, e.Y - e.top * .5, { h: u.X > e.X }); S.hurt(e, d * .5, { hit: 'cash', ef: 0, slow: [v['느려짐(%)'] / 100, v['느려짐(초)']] }); S.toss_.push({ f: 'coin', X0: e.X, Y0: e.Y - 20, X: u.X, Y: u.Y - 24, d: .45, t: 0, s: 1, anim: 20, u, on: () => { S.gain(c); S.num('+' + c, 'coin', u.X + rnd(20), u.Y - 40); } }); }); S.snd('coins', min(1, .4 + n * .1)); return 1; },
  },
  ihyeong: {
    go(S, u, t, d) { u.lx = t.X - u.X; u.ly = t.Y - u.Y; u.lt = .3; S.later(.13, () => { if (t.dead) return; S.fx('bite', t.X, t.Y - t.top * .45); S.drag(t, V(u)['끌고 가는 거리']); S.hurt(t, d, { hit: 'violet', ef: 0 }); S.snd('h_ihyeong', .8); }); },
    uniq(S, u) { if (!busy(S, u, 4)) return 0; const v = V(u), s = v['구경(초)']; u.belly = s; u.cd = max(u.cd, s); S.fx('heart', u.X, u.Y - 26); let q = 0; S.cells(u, e => { if (q++ < 8) S.later(q * .05, () => S.fx('heart', e.X, e.Y - e.top * .6)); e.gaze = s * W(e); e.stun = max(e.stun, e.gaze); S.frail(e, v['받는 피해(%)'], s + 1); S.bit('heart', e.X, e.Y - e.top, -PI / 2, 40, .9); }); for (let i = 0; i < 5; i++) S.later(i * .35, () => S.bit('heart', u.X + rnd(16), u.Y - 20, -PI / 2, 46, .9)); return 1; },
  },
  luciel: {
    tick(S, u) { S.cells(u, e => { e.slow = max(e.slow, V(u)['느려짐(%)'] / 100 * (e.big ? .6 : 1)); e.slowT = max(e.slowT, .12); }); },
    fast: u => u.wake > 0 ? 1 + V(u)['각성 공격 속도(%)'] / 100 : 1,
    go(S, u, t, d) { const w = u.wake > 0, q = u.n % 2; S.fx('sweep', u.X + (q ? -14 : 14), u.Y - 16, { h: q }); if (w) { S.later(.09, () => S.fx('sweep', u.X + (q ? 14 : -14), u.Y - 16, { h: !q })); S.fx('wave2', u.X, u.Y - 5, { p: 'dark' }); } S.cells(u, e => S.hurt(e, d, { hit: 'dark', ef: 'voidhit', big: w })); },
    uniq(S, u) { if (!busy(S, u)) return 0; const s = V(u)['멈춤(초)']; for (const e of S.near(u, 0, 40)) { e.stop2 = s * W(e); e.stun = max(e.stun, e.stop2); } u.wake = V(u)['각성(초)']; u.wakeK = V(u)['각성 공격력(%)'] / 100; S.dusk = 1.2; S.fx('eye', u.X, u.Y - 86); S.fx('clock', u.X, u.Y - 20); S.fx('wave2', u.X, u.Y - 5, { p: 'dark' }); S.light(u.X, u.Y, 200, '#8a4bff', 1); S.shake(.25); return 1; },
  },
  harua: {
    go(S, u, t, d) { const v = V(u); S.shot({ f: 'star', p: 'har', k: 2, X: u.X + u.face * 12, Y: u.Y - 24, t, v: 480, trail: 'har', dmg: d, hit: 'har', l: [1, .9, .6], snd: 'h_harua', on: e => { if (e.spot > 0 || random() * 100 >= v['운(%)']) return; e.spot = v['약점(초)']; S.fx('find', e.X, e.Y - e.top * .5); S.snd('found', .7); } }); },
    uniq(S, u) { const a = S.star(u); if (!a || !busy(S, a)) return 0; a.critT = V(u)['조수(초)']; S.fx('find', a.X, a.Y - 30); S.fx('rune', a.X, a.Y - 3, { p: 'har' }); S.fx('wave', a.X, a.Y - 3, { p: 'har' }); S.link(u.X, u.Y - 24, a.X, a.Y - 24, 'har'); return 1; },
  },
  haeparin: {
    go(S, u, t, d) { const v = V(u), q = min(1, max(0, (t.d / S.total - .25) / .7)), k = 1 + (v['최대 세기(배)'] - 1) * q, x = u.X + u.face * 6, y = u.Y - 24, X = t.X, Y = t.Y - t.top * .45, z = o => S.beams.push({ X: x, Y: y, a: atan2(Y - y, X - x), len: hypot(X - x, Y - y), t: 0, z: 1, w: .8 + q * .9 + o, k: o }); z(0); if (q > .45) z(.2); S.fx(q > .45 ? 'zap' : 'hit', X, Y, { p: 'jel' }); if (q > .6) { S.fx('wave', t.X, t.Y - 3, { p: 'jel' }); S.jolt(.12 + q * .1); } S.hurt(t, d * k, { hit: 'jel', ef: 0, big: q > .6, slow: [v['느려짐(%)'] / 100 * (.4 + .6 * q), .9 + q] }); S.snd('h_haeparin', .5 + q * .5, 1.2 - q * .35); },
    uniq(S, u, d) { const v = V(u), R = S.roads(u), n = v['해파리 수']; if (!R.length || !busy(S, u)) return 0; for (let i = 0; i < n; i++) { const [x, y] = R[floor((i + .5) * R.length / n) % R.length], X = x + rnd(16), Y = y + 10 + rnd(8); S.later(i * .09, () => { S.fx('wave', X, Y, { p: 'jel' }); S.zone({ f: 'f.jelly', lay: 'main', anim: 10, X, Y, r: 20, life: v['떠 있는 시간(초)'], every: .1, n: 3, seen: new Set(), l: [.5, .6, 1], on: (e, z) => { if (z.seen.has(e) || z.n < 1) return; z.seen.add(e); z.n--; S.fx('zap', e.X, e.Y - e.top * .45); S.hurt(e, d * 1.5, { hit: 'jel', ef: 0, stun: v['마비(초)'] }); S.snd('h_haeparin', .6, 1.4); if (!z.n) z.t = max(z.t, z.life - .3); } }); }); } return 1; },
  },
  // ---------- 암살자 ----------
  heiyo: {
    go(S, u, t0, d) { const t = S.strong(u, 1)[0] || t0; u.lx = t.X - u.X + (t.face > 0 ? -16 : 16); u.ly = t.Y - u.Y; u.lt = .3; S.fx('puff', u.X, u.Y - 18, { p: 'dark' }); S.drop('namS', t.X, t.Y, .2, () => { const x = t.X, y = t.Y, f = t.hp >= t.mhp * .98 ? V(u)['첫 타(배)'] : 1; S.fx('slam', x, y + 2); S.fx('wave2', x, y - 2, { p: 'nam' }); S.fx('namS', x, y - 4, { p: 'nam', rate: 14 }); S.circle(x, y, 34, e => S.hurt(e, d * (e === t ? f : .4), { stun: .4, hit: 'gold', ef: e === t ? 0 : undefined, big: e === t, crit: e === t && f > 1 })); S.shake(.18); S.snd('h_heiyo', .9); if (!on(u)) return; const E = S.near(u, 0, 30).find(e => e.doom || e.hp < e.mhp * V(u)[e.big === 2 ? '우두머리 처형(%)' : '처형 체력(%)'] / 100); if (E) { S.fx('execute', E.X, E.Y - E.top * .45); S.fx('wave', E.X, E.Y - 2, { p: 'dark' }); S.hurt(E, E.hp + 1, { big: 1, sure: 1 }); S.pause(.06); u.cd = .25; S.say(u); } }); },
  },
  tesmer: {
    tick(S, u, dt) { u.eye = (u.eye || 0) - dt; if (u.eye > 0 || S.crime && !S.crime.dead) return; u.eye = .5; const t = S.mobs.filter(m => S.hit(m) && S.reaches(u, m)).sort((a, b) => b.hp - a.hp)[0]; if (t) { S.crime = t; t.wanted = V(u)['범인 피해(%)']; t.wu = u; S.rise('ic_tesmer', t.X, t.Y - t.top - 16); S.fx('lock', t.X, t.Y - t.top * .45); S.snd('found', .5, .8); } },
    go(S, u, t0, d) { const t = S.crime && S.sees(u, S.crime) && S.hit(S.crime) ? S.crime : t0, c = t === S.crime; u.lx = t.X - u.X; u.ly = t.Y - u.Y; u.lt = .3; S.later(.1, () => { S.fx('tesmerhit', t.X, t.Y - t.top * .4, { h: u.n % 2 }); S.hurt(t, d * (c ? 1.6 : 1), { hit: 'blue', ef: 0, crit: c }); S.snd('h_tesmer', c ? .9 : .6); }); },
  },
  hazel: {
    go(S, u, t0, d) { const M = u.met ||= new WeakSet(), t = S.near(u, 0, 20).find(e => !M.has(e)) || t0, f = !M.has(t); M.add(t); u.lx = t.X - u.X; u.ly = t.Y - u.Y; u.lt = .3; S.later(.08, () => { S.fx('stab', t.X, t.Y - t.top * .4, { h: u.X > t.X }); if (f) { S.fx('rose', t.X, t.Y - t.top * .45); burst(S, 'petal', t.X, t.Y - 14, 6, 80, .8); } S.hurt(t, d * (f ? V(u)['기습(배)'] : 1), { hit: 'rose', ef: 0, crit: f }); S.snd('h_hazel', f ? .9 : .6, f ? .9 : 1.2); }); },
    goat(S, u, m, d) { if (u.thorn > S.t) return; u.thorn = S.t + .22; S.fx('thorn', m.X, m.Y + 5); S.bit('heart', m.X, m.Y - 18, -PI / 2, 60, .6); S.hurt(m, d * V(u)['가시 피해(%)'] / 100, { hit: 'rose', ef: 0, u }); S.cure(S.hero, V(u)['고봉 회복']); S.say(u); },
  },
  haetnyang: {
    tick(S, u, dt) { if ((u.idle = (u.idle || 0) + dt) > 1.6) u.combo = 0; },
    go(S, u, t, d) { u.idle = 0; const m = V(u)['최대 연타']; u.combo = min(m, (u.combo || 0) + 1); const full = u.combo >= m; S.fx('claw', t.X, t.Y - t.top * .4, { h: u.n % 2 }); if (full) S.fx('hitb', t.X, t.Y - t.top * .4, { p: 'fire' }); S.circle(t.X, t.Y, 18, q => S.hurt(q, q === t ? d : d * .4, { hit: full ? 'fire' : 'orange', ef: q === t ? 0 : undefined })); S.snd('h_haetnyang', .55, 1 + u.combo * .04); },
    last(S, u) { if (!on(u) || (u.life = u.life ?? V(u)['목숨']) <= 0) return 0; u.life--; u.hp = u.max * V(u)['일어날 때 체력(%)'] / 100; u.born = .5; S.rise('ic_haetnyang', u.X, u.Y - 50, 1); S.fx('revive', u.X, u.Y - 34); S.fx('wave2', u.X, u.Y - 4, { p: 'orange' }); S.chips('fire', u.X, u.Y - 24, u.Y, -PI / 2, 14, 210); S.light(u.X, u.Y - 20, 150, '#ffb060', .5); S.circle(u.X, u.Y, 56, e => S.hurt(e, u.kit.dmg * S.pow(u) * V(u)['할퀴기(배)'], { hit: 'orange', push: 20, big: 1 })); S.snd('meow', .8); S.say(u); return 1; },
  },
  nezumi: {
    /** 덫을 놓을 길 칸: 다가오는 적 바로 앞, 없으면 길이 들어오는 쪽부터 */
    free(S, u, t) { const M = S.zones.filter(z => z.trap && z.life - z.t > .3); if (M.filter(z => z.trap === u).length >= V(u)['최대 덫']) return 0; const L = S.roads(u).filter(([x, y]) => !M.some(z => hypot(z.X - x, z.Y - y - 6) < 24)).map(([x, y]) => [x, y, onPath(x, y)]).sort((a, b) => a[2] - b[2]); return t && L.find(p => p[2] > t.d + 26) || L[0] || 0; },
    aid(S, u) { return !(u.giant > 0) && this.free(S, u); },
    skip(S, u, t) { return !(u.giant > 0) && !this.free(S, u); },
    go(S, u, t, d) {
      if (u.giant > 0) return void (t !== u && this.rush(S, u, t, d));
      const p = this.free(S, u, t === u ? 0 : t), v = V(u); if (!p) return; const X = p[0] + rnd(5), Y = p[1] + 6; u.face = X < u.X ? -1 : 1; u.lx = 0; u.ly = -7; u.lt = .3;
      const z = { f: 'mtrap', lay: 'main', trap: u, X, Y, r: 17, s: 1, life: 40, every: .06, on: (e, q) => { if (q.shut || e.air) return; q.shut = 1; q.t = q.life; S.zone({ f: 'mshut', lay: 'main', X, Y, r: 1, s: 1, life: v['걸림(초)'] * W(e) + .25, every: 9, on() { } }); S.fx('hitb', X, Y - 8, { p: 'mou' }); S.fx('dustring', X, Y); for (let i = 0; i < 5; i++) S.chips('mou', X, Y - 5, Y + 4, -PI / 2 + rnd(1.2), 1, 130); S.hurt(e, d * v['덫 피해(배)'], { hit: 'mou', ef: 0, stun: v['걸림(초)'], big: 1 }); S.snd('h_nezumi', .8); } };
      S.toss('mtrap', u, X, Y, .38, () => { S.fx('dust', X, Y + 2, { p: 'earth' }); if (S.units.includes(u)) S.zone(z); });
    },
    /** 때리는 형태: 발은 그대로 두고 금빛 주먹만 쏟아 낸다. 왼손 오른손이 번갈아 나가고, 다섯 번째마다 크게 터진다 */
    rush(S, u, t, d) {
      const v = V(u), n = u.fn = (u.fn || 0) + 1, big = n % 5 === 0, side = n % 2 ? 1 : -1; u.cd = 1 / v['초당 주먹']; u.face = t.X < u.X ? -1 : 1; u.jab = .16; const X = u.X + u.face * 30, Y = u.Y - 28;
      fist(S, X, Y + side * 9, t, side * 7, e => { if (e.dead) return; const x = e.X + rnd(6), y = e.Y - e.top * .45 + rnd(8); S.fx(big ? 'punch' : 'hit', x, y, { p: 'gold' }); if (big) { S.fx('wave', e.X, e.Y - 2, { p: 'gold' }); S.jolt(.26); } S.chips('gold', x, y, e.Y + 4, atan2(e.Y - u.Y, e.X - u.X), big ? 8 : 3, 200); S.hurt(e, d * v['주먹 피해(%)'] / 100 * (big ? 2 : 1), { hit: 'mou', ef: 0, big, push: big ? 8 : 2 }); if (big) S.circle(e.X, e.Y, 34, o => o !== e && S.hurt(o, d * v['주먹 피해(%)'] / 100, { hit: 'mou' })); S.snd('punch', big ? .8 : .45, big ? .85 : 1 + rnd(.14)); });
      S.later(.07, () => { if (u.giant > 0 && !t.dead) fist(S, X - u.face * 4, Y - side * 11, t, -side * 13); });
    },
    tick(S, u, dt) { if (u.jab > 0) u.jab -= dt; if (!(u.giant > 0)) return; u.sp = (u.sp || 0) - dt; if (u.sp <= 0) { u.sp = .08; S.bits.push({ f: 'chip', p: 'gold', X: u.X + rnd(30), Y: u.Y - 6 - random() * 20, vx: 0, vy: -50 - random() * 50, t: 0, life: .5, z: 2 }); } if (u.giant > .12) return; u.giant = 0; u.born = .5; u.cd = .4; S.fx('puff', u.X, u.Y - 20, { p: 'gold' }); S.snd('poof', .5, 1.2); },
    uniq(S, u) { if (!busy(S, u)) return 0; const v = V(u); u.giant = v['변신(초)']; u.cd = .5; u.fn = 0; S.fx('hitb', u.X, u.Y - 26, { p: 'gold' }); S.fx('wave2', u.X, u.Y - 4, { p: 'gold' }); S.fx('dustring', u.X, u.Y - 2); S.chips('gold', u.X, u.Y - 24, u.Y, -PI / 2, 12, 210); S.light(u.X, u.Y - 20, 150, '#ffd860', .5); S.shake(.2); return 1; },
  },
  myoyeon: {
    tick(S, u, dt) { u.away = S.first(u) ? 0 : (u.away ?? 9) + dt; if (u.dip > 0) u.dip -= dt; if (u.hop > 0) { u.hop -= dt; u.hid = 0; u.at = .2; } const h = !(u.hop > 0) && (u.away > .8 || u.dip > 0); if (h && !u.hid) { u.hid = 1; S.fx('puff', u.X, u.Y - 18, { p: 'hare' }); } u.veil = max(h ? .2 : 1, (u.veil ?? 1) - dt * 5); },
    go(S, u, t, d) { if (u.hop > 0) return; const f = u.hid, v = V(u); if (f) { u.hid = u.dip = u.shots = 0; u.veil = 1; S.fx('bunny', u.X, u.Y - 34); } gun(S, u.X + u.face * 18, u.Y - 24, t); S.shot({ f: 'shotp', X: u.X + u.face * 18, Y: u.Y - 24, t, v: 620, turn: 1, trail: 'hare', ef: f ? 'hitb' : undefined, dmg: d * (f ? v['나타날 때(배)'] : 1), crit: f ? 1 : 0, hit: 'hare', l: [1, .5, .7] }); if (f) S.snd('sniper', .5); if (++u.shots >= v['숨기까지(발)']) { u.dip = .55; u.cd += .35; } },
    uniq(S, u, d) { if (!busy(S, u, 4)) return 0; const v = V(u), n = v['총알 수'], fly = (x, y, e, q, L) => S.shot({ f: 'shotp', X: x, Y: y, t: e, v: 680, turn: 1, trail: 'hare', dmg: d * v['총알 피해(배)'], hit: 'hare', on: m => { L.push(m); if (q < 1) return; const o = S.mobs.filter(k => S.hit(k) && !L.includes(k) && S.dist(k, m) < 110).sort((a, b) => S.dist(a, m) - S.dist(b, m))[0]; if (o) fly(m.X, m.Y - 14, o, q - 1, L); } }); u.hop = u.hopT = .15 * n + .1; u.hid = 0; u.veil = 1; for (let i = 0; i < n; i++) S.later(.08 + i * .15, () => { const L = S.near(u, 0, 20), e = L[floor(random() * L.length)]; if (!e) return; u.face = e.X < u.X ? -1 : 1; gun(S, u.X + u.face * 18, u.Y - 36, e); S.snd('a_myoyeon', .6, 1 + i * .03); fly(u.X + u.face * 18, u.Y - 36, e, v['튕김'], []); }); return 1; },
  },
  kano: {
    tick(S, u, dt) { const r = u.row; if (!r) return; r.t += dt; const k = min(1, r.t / r.T), q = k < .3 ? k / .3 : k < .62 ? 1 : 1 - (k - .62) / .38, p = S.spot(max(8, u.pd - r.L * q)); u.X = p.X; u.Y = p.Y + 13; u.at = .2; u.veil = k < .3 || k > .62 ? .55 : 1; if (k < .3 && (r.f = (r.f || 0) - dt) < 0) { r.f = .02; S.dots('kan', u.X, u.Y - 14); S.dots('kan', u.X, u.Y - 4); } if (k < 1) return; u.X = r.X; u.Y = r.Y; u.row = 0; u.veil = 1; },
    go(S, u, t, d) { if (u.row) return; const a = atan2(t.Y - u.Y, t.X - u.X); S.later(.08, () => { S.fx('kslash', t.X - cos(a) * 8, t.Y - 16 - sin(a) * 6, { h: cos(a) < 0, f: u.n % 2 }); S.circle(t.X, t.Y, 24, e => S.hurt(e, d * (e === t ? 1 : .6), { hit: 'kan', ef: e === t ? 0 : undefined })); S.snd('h_kano', .7, .95 + (u.n % 3) * .08); }); },
    dodge(S, u, m) { if (u.row || random() * 100 >= V(u)['회피(%)']) return 0; const s = u.face * -10; u.lx = s; u.ly = 4; u.lt = .3; S.fx('puff', u.X, u.Y - 18, { p: 'kan' }); S.snd('dodge', .6); if (m && !m.dead) S.later(.14, () => { if (m.dead) return; u.at = .36; S.fx('cutx', m.X, m.Y - m.top * .45, { p: 'kan' }); S.hurt(m, u.kit.dmg * S.pow(u) * V(u)['반격(배)'], { hit: 'kan', ef: 0, big: 1 }); S.snd('h_kano', .6, 1.3); }); return 1; },
    uniq(S, u, d) { if (u.row || !busy(S, u)) return 0; const v = V(u), L = min(v['가르는 칸'] * 50, u.pd - 14); u.row = { t: 0, T: .75, L, X: u.X, Y: u.Y }; for (const m of S.mobs) if (m.blk === u) S.release(m); const hit = S.mobs.filter(m => S.hit(m) && S.reaches(u, m) && m.d < u.pd + 26 && m.d > u.pd - L - 12); for (let q = 40; q < L; q += 80) { const A = S.spot(max(4, u.pd - q)), B = S.spot(max(4, u.pd - q - 20)), r = atan2(B.Y - A.Y, B.X - A.X); S.later(q / L * .2, () => S.fx('iai', A.X, A.Y - 8, { r, rate: 12 })); } for (const e of hit) e.stun = max(e.stun, .5 * W(e)); S.dusk = .55; S.later(.5, () => { S.shake(.3); S.pause(.05); for (const e of hit) if (!e.dead) { S.fx('cutx', e.X, e.Y - e.top * .45, { p: 'kan' }); S.hurt(e, d * v['일섬 피해(배)'] * (e.big ? .8 : 1), { hit: 'kan', ef: 0, big: 1, crit: 0 }); } S.snd('slashbig', .55); }); return 1; },
  },
  // ---------- 탱커 ----------
  gekos: {
    go(S, u, t0, d) { const t = S.near(u, 0, 30).filter(e => !e.blk).sort((a, b) => a.d - b.d)[0] || t0, a = atan2(t.Y - 14 - u.Y + 18, t.X - u.X); S.beam(u.X + cos(a) * 6, u.Y - 18, a, hypot(t.X - u.X, t.Y - 14 - u.Y + 18), 'tongue'); S.later(.06, () => { if (t.dead) return; S.fx('tonghit', t.X, t.Y - 14); S.hurt(t, d, { hit: 'pink', ef: 0, stun: .2 }); if (!t.dead && !t.blk && t.d < u.pd - 24) t.d += min(u.pd - 24 - t.d, 70 * W(t)); S.snd('h_gekos', .7); }); },
    hurt(S, u) { if (!on(u) || u.sc > 0 || u.hp > u.max * V(u)['발동 체력(%)'] / 100) return; u.sc = UNIT.gekos.sc; const d = max(20, u.pd - 46), p = S.spot(d), h = u.max * V(u)['꼬리 체력(%)'] / 100; S.decoys.push({ tail: 1, pd: d, X: p.X, Y: p.Y + 5, hp: h, max: h, load: 0, block: 4, t: 0, face: u.face, u }); u.hp = min(u.max, max(0, u.hp) + u.max * V(u)['회복(%)'] / 100); for (const m of S.mobs) if (m.blk === u) { S.release(m); S.drag(m, 44); } S.fx('tailcut', p.X, p.Y - 6); S.fx('heal', u.X, u.Y + 4); S.chips('laser', p.X, p.Y - 10, p.Y + 4, -PI / 2, 9, 180); S.say(u); },
  },
  temur: {
    go(S, u, t, d) { S.fx('vortex', u.X, u.Y - 2); S.cells(u, e => { if (e.blk !== u) { const g = V(u)['끄는 거리'] * W(e), k = u.pd - 20 - e.d; if (e.blk && k < 0) return; e.d += max(-g, min(g, k)); } S.hurt(e, d, { hit: 'void', ef: 'voidhit' }); }); S.light(u.X, u.Y, 80, '#6a2ab0', .35); },
    hurt(S, u, d) { u.store = (u.store || 0) + d; const need = u.max * V(u)['모으는 양(%)'] / 100; if (!on(u) || u.store < need) return; const p = u.store * V(u)['돌려주기(배)'] + u.kit.dmg * S.pow(u) * 2; u.store = 0; S.fx('voidburst', u.X, u.Y - 20); S.later(.16, () => S.fx('wave2', u.X, u.Y - 5, { p: 'void' })); S.dusk = .7; S.circle(u.X, u.Y, 100, e => { S.hurt(e, p, { hit: 'void', big: 1 }); if (!e.dead) S.drag(e, 46); }); S.shake(.4); S.pause(.06); S.say(u); },
  },
  haesoo: {
    go(S, u, t, d) { S.shot({ f: 'f.seawave', X: u.X, Y: u.Y, a: u.a, v: 190, life: S.len(u) / 190, rr: 40, anim: 14, trail: 'sea', dmg: d, hit: 'sea', push: V(u)['미는 거리'], l: [.4, .8, 1] }); S.fx('splash', u.X + cos(u.a) * 18, u.Y + 4 + sin(u.a) * 14); },
    hurt(S, u, d, m) { if (!m || m.dead) return; S.fx('reflect', u.X + (m.X < u.X ? -20 : 20), u.Y - 20, { h: m.X < u.X }); S.hurt(m, d * V(u)['되돌림(%)'] / 100, { hit: 'sea' }); S.snd('ting', .5); },
    uniq(S, u, d) { const L = S.mobs.filter(m => S.hit(m) && S.reaches(u, m) && m.d < u.pd); if (!S.force && L.length < 5 && !L.some(m => m.big && m.d > u.pd - 260)) return 0; S.runs.push({ k: 'ship', d: u.pd, v: 210, r: 42, dmg: d * V(u)['배 피해(배)'], carry: V(u)['싣고 가는 거리'], hit: 'sea', u, seen: new Set() }); S.shake(.2); return 1; },
  },
  reuni: {
    tick(S, u, dt) { if ((u.idle = (u.idle || 0) + dt) > 6) u.ball = 0; },
    go(S, u, t, d) { const v = V(u), n = u.ball = min(v['최대 크기'], (u.ball || 0) + 1); u.idle = 0; S.later(.16, () => { if (!S.units.includes(u)) return; S.fx('kick', u.X + u.face * 12, u.Y + 2, { h: u.face < 0 }); S.runs.push({ k: 'ball', n: n - 1, d: u.pd - 6, to: max(0, u.pd - S.len(u) - n * 12), v: 230 + n * 12, r: 14 + n * 3, dmg: d * (1 + (n - 1) * v['커질 때마다(%)'] / 100), push: v['밀치기'], stun: n > 4 ? .3 : 0, hit: 'grass', u, seen: new Set() }); S.snd('h_reuni', .6 + n * .08, 1.2 - n * .08); }); },
    uniq(S, u, d) { if (!busy(S, u)) return 0; const v = V(u), s = v['잔디(초)'], L = min(240, u.pd - 10); for (let q = 12; q < L; q += 26) for (const o of [-9, 8]) { const p = S.spot(max(6, u.pd - q)); S.later(q / L * .4, () => S.zone({ f: 'grass', lay: 'main', X: p.X + rnd(10), Y: p.Y + 10 + o, r: 24, s: .8 + random() * .3, life: s + .5 + q / 300, every: .4, dmg: d * .06, slow: v['느려짐(%)'] / 100, u })); } S.later(s, () => { S.runs.push({ k: 'mower', d: min(S.total - 10, u.pd + 16), to: max(0, u.pd - L), v: 290, r: 30, dmg: d * v['제초 피해(배)'], stun: .3, hit: 'grass', u, seen: new Set() }); S.snd('mower', .5); S.shake(.2); }); return 1; },
  },
  yeool: {
    fast: u => 1 + (V(u)['최대 빠르기(배)'] - 1) * (1 - max(0, u.hp) / u.max),
    go(S, u, t, d) { const h = u.rage > 0; S.shot({ f: 'axe', X: u.X + u.face * 10, Y: u.Y - 26, t, v: 380, spin: 22 * u.face, trail: h ? 'yeo' : 'poof', dmg: d, hit: h ? 'yeo' : 'hit', ef: h ? 'chop' : undefined, big: h, l: h ? [1, .7, .78] : 0, snd: 'h_yeool' }); },
    uniq(S, u) { if (!S.force && (u.hp > u.max * .62 || !(u.load > 0))) return 0; const v = V(u); u.rage = v['변신(초)']; u.rageK = v['공격력(%)'] / 100; u.vamp = v['흡혈(%)'] / 100; S.fx('wave2', u.X, u.Y - 5, { p: 'yeo' }); S.fx('hitb', u.X, u.Y - 24, { p: 'yeo' }); S.chips('yeo', u.X, u.Y - 24, u.Y, -PI / 2, 12, 200); S.light(u.X, u.Y, 160, '#ffb0c0', .7); burst(S, 'petal', u.X, u.Y - 24, 10, 100, 1); S.shake(.25); return 1; },
  },
  // ---------- 힐러 ----------
  qupi: {
    aid: (S, u) => weak(S, u),
    go(S, u, t, d) { const g = on(u) && u.n % V(u)['몇 번째마다'] === 0, L = S.len(u), e0 = t === u ? weak(S, u) : t, a0 = e0 ? atan2((e0.Y - (t === u ? 14 : e0.top * .4)) - (u.Y - 14), e0.X - u.X) : u.a; S.shot({ f: 'arrow', X: u.X, Y: u.Y - 14, a: a0, v: 420, life: L / 420, rr: 20, turn: 1, trail: g ? 'rose' : 'pink', l: g ? [1, .55, .75] : 0, dmg: d, hit: 'pink', on: e => { if (!g || u.love === u.n || e.big === 2 || e.dead) return; u.love = u.n; e.charm = V(u)['반함(초)'] * W(e); e.chK = d * 2; e.chU = u; S.release(e); S.fx('heart', e.X, e.Y - e.top * .5); S.fx('wave', e.X, e.Y - 2, { p: 'pink' }); burst(S, 'heart', e.X, e.Y - 20, 6, 80, .8); S.snd('charm', .8); S.say(u); } }); S.allies(u, a => { if (a !== u && a.hp < a.max) { S.cure(a, V(u)['치료량'] * S.pow(u), 1); S.bit('heart', a.X, a.Y - 30, -PI / 2, 40, .7); } }); },
  },
  shopshop: {
    aid: (S, u) => S.mobs.length && weak(S, u, 1.01) && S.units.some(a => a !== u && a.pd && u.set.has(S.key(a.c, a.r)) && (a.hp < a.max || (a.sh || 0) < a.max * V(u)['보호막 최대(%)'] / 100)),
    go(S, u, t, d) { const v = V(u), h = v['치료량'] * S.pow(u); S.fx('bless', u.X, u.Y - 3); S.fx('wave2', u.X, u.Y - 3, { p: 'heal' }); S.allies(u, a => { const over = a.hp + h - a.max; S.cure(a, h, 1); if (a !== u) { S.fx('wave', a.X, a.Y - 3, { p: 'heal' }); for (let i = 0; i < 3; i++) S.bit('f.cross', a.X + (i - 1) * 9, a.Y - 14, -PI / 2, 34 + i * 12, .8); } if (over > 0 && a.set) a.sh = min(a.max * v['보호막 최대(%)'] / 100, (a.sh || 0) + over); }); S.cells(u, e => S.hurt(e, d, { hit: 'holy' })); S.light(u.X, u.Y, 90, '#a8ffb0', .4); },
    guard(S, u, a, m) { if (!a.set || !u.set.has(S.key(a.c, a.r)) || m.holy > S.t) return; m.holy = S.t + 1; S.fx('bolt', m.X, m.Y + 4); S.chips('gold', m.X, m.Y - 6, m.Y + 4, -PI / 2, 8, 190); S.light(m.X, m.Y - 20, 90, '#fff6c0', .2); S.hurt(m, u.kit.dmg * S.pow(u) * V(u)['벼락 피해(배)'], { hit: 'holy', ef: 0, stun: .4, u }); S.snd('thunder', .5); S.say(u); },
  },
  sora: {
    aid: (S, u) => weak(S, u),
    go(S, u, t, d) { const L = S.len(u), v = V(u); for (const k of [-.3, 0, .3]) S.shot({ f: 'f.echo', X: u.X + cos(u.a) * 10, Y: u.Y - 14 + sin(u.a) * 8, a: u.a + k, v: 230, life: L / 230, rr: 0, turn: 1, anim: 14, dmg: 0, hit: 'sor', l: k ? 0 : [.45, .6, 1] }); S.cells(u, e => S.later(S.dist(u, e) / 230, () => S.hurt(e, d, { hit: 'sor' }))); S.allies(u, a => { if (a === u) return; a.hot = v['속삭임(초)']; a.hotK = v['치료량'] * S.pow(u); a.hotU = u; S.fx('wave', a.X, a.Y - 3, { p: 'sor' }); }); },
    uniq(S, u, d) { const L = S.mobs.filter(m => S.hit(m) && S.reaches(u, m)); if (!S.force && L.length < 6 && !L.some(e => e.big) && !S.units.some(a => a.hp < a.max * .5)) return 0; const v = V(u); S.runs.push({ k: 'tide', d: S.total - 6, v: 620, r: 44, dmg: d * 3, carry: v['쓸려가는 거리'], stun: .2, hit: 'sor', u, seen: new Set() }); for (const a of S.units) S.later((1 - (a.pd || 200) / S.total) * .8, () => { S.cure(a, a.max * v['밀물 치료(%)'] / 100, 1); S.fx('splash', a.X, a.Y + 5); }); S.shake(.3); return 1; },
  },
  rir: {
    aid: (S, u) => weak(S, u),
    go(S, u, t, d) { const v = V(u), L = []; let a = weak(S, u), x = u.X, y = u.Y - 22; while (a && L.length < v['인사 수']) { L.push(a); const o = a; a = 0; let k = 130; for (const q of [...S.units, S.hero]) if (!L.includes(q) && !q.ko && q.hp < q.max) { const e = S.dist(o, q); if (e < k) { k = e; a = q; } } } L.forEach((q, i) => { const X = x, Yy = y; x = q.X; y = q.Y - 24; S.later(i * .1, () => { S.link(X, Yy, q.X, q.Y - 24, 'rirp'); S.fx('hi', q.X, q.Y - 26); S.cure(q, v['치료량'] * S.pow(u), 1); S.snd('hi', .5, 1 + i * .12); }); }); if (t !== u) S.shot({ f: 'note', k: u.n % 4, X: u.X + u.face * 14, Y: u.Y - 22, t, v: 300, trail: 'rirp', dmg: d, hit: 'rirp', l: [.6, .7, 1] }); },
    uniq(S, u) { const P = [u, ...pals(S, u)], v = V(u); if (P.length < 2 || !S.force && !P.some(a => a.hp < a.max * .75)) return 0; for (const a of P) { a.share = v['함께(초)']; a.hot = max(a.hot || 0, v['함께(초)']); a.hotK = max(a.hotK || 0, v['초당 치료'] * S.pow(u)); a.hotU = u; if (a !== u) S.link(u.X, u.Y - 18, a.X, a.Y - 18, 'rirp'); } S.fx('unity', u.X, u.Y - 3); S.fx('wave2', u.X, u.Y - 4, { p: 'rirp' }); S.light(u.X, u.Y, 150, '#b8ccff', .6); return 1; },
  },
};
/** 바로 쓰기(sim.js 의 cast): 때가 되어야 나가는 스킬에 그 때를 만들어 준다. 스스로 이름을 띄우는 것은 0 을 돌려준다 */
const now = (S, u, n = 0) => { u.n = n; u.cd = 0; return 0; }, CAST = {
  gaho: (S, u, d) => (ATK.gaho.curse(S, u, d), S.snd('u_gaho', .9), 0), anna: (S, u) => { u.tg = S.first(u) || { }; for (const a of S.units) if (a !== u) a.hp = min(a.hp, a.max * .7); ATK.anna.kill(S, u, u.tg); S.snd('u_anna', .9); return 0; },
  cecilia: (S, u) => { for (const e of S.near(u, 0, 30)) e.gem = 6; return now(S, u); }, songpan: (S, u) => { for (const e of S.near(u, 0, 30)) { e.term = 5; e.jcd = 0; } return now(S, u); }, gangja: (S, u) => { for (const e of S.near(u, 0, 30)) { e.slow = max(e.slow, .1); e.slowT = 1; } return now(S, u, 3); },
  heiyo: (S, u) => { const e = S.near(u, 0, 1)[0]; if (e) e.doom = 1; return now(S, u); }, tesmer: (S, u) => { const c = S.crime; if (!c || c.dead) return 0; S.hurt(c, c.hp + 9, { all: 1, sure: 1, big: 1, hit: 'blue' }); return 0; },
  hazel: (S, u, d) => { S.near(u, 0, 3).forEach((e, i) => S.later(i * .22, () => { if (e.dead) return; u.thorn = 0; ATK.hazel.goat(S, u, e, d); })); S.snd('u_hazel', .9); return 0; }, haetnyang: (S, u) => { u.life = max(1, u.life ?? 1); ATK.haetnyang.last(S, u); S.snd('u_haetnyang', .9); return 0; },
  qupi: (S, u) => now(S, u, V(u)['몇 번째마다'] - 1), shopshop: (S, u) => { const a = S.units.find(a => a !== u) || u; S.near(u, 0, 3).forEach((m, i) => S.later(i * .15, () => { m.holy = 0; ATK.shopshop.guard(S, u, a, m); })); return 0; },
  gekos: (S, u) => { u.sc = 0; u.hp = u.max * .2; ATK.gekos.hurt(S, u); S.snd('u_gekos', .9); return 0; }, temur: (S, u) => { u.store = u.max * V(u)['모으는 양(%)'] / 100; ATK.temur.hurt(S, u, 0); S.snd('u_temur', .9); return 0; },
};
for (const id in CAST) ATK[id].cast = CAST[id];
for (const id in ATK) if (UNIT[id]) Object.assign(ATK[id], { dmg: UNIT[id].dmg, cd: UNIT[id].cd, hp: UNIT[id].hp, block: UNIT[id].block, pal: CP[id] });
/** 고봉과 염소. march 는 대행진의 염소 한 마리: 피해, 적 최대 체력의 몫, 정예와 우두머리에게 그 몫이 줄어드는 정도 */
export const HERO = { hp: 800, r: 120, cd: 1.25, dmg: 30, v: 118, march: [24, .05, .55, .3], goat: { yeomsik: [1.3, 14], yeomdung: [1, 9], yeomgal: [.9, 7], yeombong: [1, 6] } };
