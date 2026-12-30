// 시작, 입력, 되풀이. 규칙은 sim.js, 그림은 draw.js, 표시는 hud.js · screens.js 에 있다.
import { wingS } from './art/wing.js';
import { Atlas } from './atlas.js';
import { heroSet, ANIM, IDS } from './art/heroes.js';
import { MOB, BOSS, liveSet, eliteSet, bossSet } from './art/mobs.js';
import { propFrame } from './art/world.js';
import { PD } from './scenes.js';
import { FX, SPR } from './art/fxart.js';
import { EXTRA } from './art/extra.js';
import { BWP } from './art/bwprop.js';
import { SFX } from './art/skillfx.js';
import { loadPack, PACK, FXP, fit as resize } from './art/pack.js';
import { goatSet, GOATS } from './art/goats.js';
import { coreMini } from './art/core.js';
import { mini } from './art/mini.js';
const FITS = [['chessS', 'chess', .55], ['chessT', 'chess', .42], ['fingS', 'fing', .6], ['jewelS', 'jewel', .75], ['skullS', 'skullf', .7], ['jewelB', 'jewel', 1.2], ['arrowS', 'arrowm', .5], ['cruiseB', 'cruise', 1.25], ['namS', 'nam', .8]];
import { Px, C } from './px.js';
import { Gfx } from './gfx.js';
import { View } from './view.js';
import { VP, fitVP } from './vp.js';
import { orb, moons, halo, loadOrb } from './orb.js';
import { setMap, kind, cx, cy, ACTS, stageOf, TW, TH, GX, GY, COLS, ROWS } from './field.js';
import { Sim } from './sim.js';
import { Draw } from './draw.js';
import { Hud } from './hud.js';
import { Screens, SPOT, meet } from './screens.js';
import { Audio } from './audio.js';
import { Save, store, cleared, reward, seats, endless } from './save.js';
import { devDo, devWin, Show } from './dev.js';
import { earn, bits } from './stars.js';
import { UNIT, aims } from './units.js';
import { setU, skins, fit } from './uikit.js';
import { plog } from './plog.js';
const { min, max, floor, abs, PI, round } = Math, $ = id => document.getElementById(id);
const SND = { knife: 'slash', buzz: 'honey', song: 'note', pop: 'poof' };
/** 체력 숫자: 4×7 도트에 아래 그림자 */
const N4 = ['0110100110011001100110010110', '0010011000100010001000100111', '0110100100010010010010001111', '1110000100010110000100011110', '1001100110011111000100010001', '1111100011100001000110010110', '0110100010001110100110010110', '1111000100010010001001000100', '0110100110010110100110010110', '0110100110010111000100010110', '0010001001000100010010001000'].map(s => { const P = new Px(6, 10, 0, 0), w = C('#ffffff'), k = C('#1b1024'); for (let i = 0; i < 28; i++) if (s[i] === '1') P.c[(i >> 2) * 6 + 13 + i % 4] = k; for (let i = 0; i < 28; i++) if (s[i] === '1') P.c[(i >> 2) * 6 + 7 + i % 4] = w; return P; });
/** 루시엘이 두 눈을 떴을 때의 그림과 눈동자 자리 */
const WAKE = ['xidle', 'xwalk', 'xatk'], IRIS = C('#9a35f5'), eyeAt = P => { const L = []; for (let i = 0; i < 4096; i++) if (P.c[i] === IRIS) L.push([i % 64, i >> 6]); if (!L.length) return null; const x0 = Math.min(...L.map(p => p[0])), E = [L.filter(p => p[0] < x0 + 6), L.filter(p => p[0] >= x0 + 6)]; return E.filter(e => e.length).map(e => [e.reduce((a, p) => a + p[0], 0) / e.length + .5 - P.a0[0], e.reduce((a, p) => a + p[1], 0) / e.length + .5 - P.a0[1]]); };
async function bake(prog) {
  await Promise.all([loadPack(), loadOrb()]);
  const A = new Atlas(), put = (n, S) => { for (const a in S) A.add(`${n}.${a}`, S[a]); }, J = []; for (const id of ['gobong', ...IDS]) J.push(() => { const S = heroSet(id); for (const a of [...Object.keys(ANIM), 'blink']) if (S[a]) A.add(`${id}.${a}`, S[a]); for (const a of WAKE) if (S[a]) { A.add(`${id}.${a}`, S[a]); (A.eye ||= {})[`${id}.${a}`] = S[a].map(eyeAt); } }); for (const id in MOB) J.push(() => { put(id, liveSet(id)); put('e.' + id, eliteSet(id)); }); for (const id in BOSS) J.push(() => put('b.' + id, bossSet(id))); for (const id of GOATS) J.push(() => put(id, goatSet(id))); for (const f of [FX, SPR, EXTRA, BWP, SFX, PACK, FXP]) J.push(() => { const o = f(); for (const k in o) if (Array.isArray(o[k])) A.add(k, o[k]); });
  /* 전투에서 크기를 바꿔 쓰는 그림은 미리 그 크기로 만들어 둔다(도트 굵기가 섞이지 않게) */ for (const [n, k, z] of FITS) J.push(() => A.add(n, A.f[k].map(r => resize(r.P, z))));
  for (const k in PD) J.push(() => A.add('p.' + k, Array.from({ length: PD[k].n }, (_, i) => propFrame(k, i, PD[k].z)))); J.push(() => { A.add('n4', N4); A.add('core', [coreMini()]); A.add('wingS', [wingS()]); const W = new Px(2, 2, 1, 1); W.c.fill(0xffffffff); A.add('white', [W]); A.add('orb', orb()); A.add('moon', moons()); A.add('halo', [40, 50, 62, 78].flatMap(r => [0, 1, 2, 3, 4, 5].map(k => halo(r, k * PI / 3)))); for (const [n, k] of [['skullw', 'skull'], ['swordw', 'fist']]) { const c = mini(k), P = new Px(c.width, c.height, c.width >> 1, c.height); P.c.set(new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer)); A.add(n, [P]); } });
  let last = performance.now(); for (let i = 0; i < J.length; i++) { J[i](); if (performance.now() - last > 30) { prog(i / J.length); await new Promise(r => setTimeout(r)); last = performance.now(); } } prog(1); await new Promise(r => setTimeout(r)); return A.pack();
}
/** 새 화면이 두 번 이어서 제때 그려질 때까지 기다린다(길어도 0.6초). 먼저 밝히면 그리느라 멈춘 동안 페이드가 건너뛰어진다 */
const calm = () => new Promise(ok => { let a = performance.now(), n = 0; const f = () => { const t = performance.now(); n = t - a < 50 ? n + 1 : 0; a = t; n > 1 ? ok() : requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(ok, 600); });
class App {
  constructor(g, v, au) { this.g = g; this.v = v; this.ui = $('ui'); this.dr = new Draw(g, v); this.au = au; this.hud = new Hud(this); this.sc = new Screens(this); this.S = null; this.spd = Save.spd || 1; this.hold = null; this.sel = null; this.over = null; this.keys = {}; this.acc = 0; this.m = [0, 0]; this.bind(); this.home(1); }
  snd(n, v = 1, r = 1) { this.au.play(SND[n] || n, { v, rate: r }); }
  /** 로비 뒤 풍경: 우리 팀이 정문 앞에 모여 있다 */
  home(first) { this.hud.close(); this.S = null; this.hold = this.sel = this.aim = null; this.show = 0; setMap('gate2'); this.dr.mood(); this.crew(first); this.au.music(first ? 'first' : 'title'); if (first) this.sc.title(); else this.sc.lobby(); }
  /** 천천히 어두워지고 조용해진 다음에 바꾼다. 다시 시작이나 나가기처럼 큰일에 쓴다 */
  fade(fn, sec = .7, out = .95, song) { const next = song && song !== this.au.want; if (this.fd) return; this.fd = 1; const e = document.createElement('div'); e.className = 'curt'; e.style.setProperty('--d', sec + 's'); e.style.setProperty('--o', out + 's'); document.body.append(e); if (next) this.au.music(song, { out: out + .3, gap: out * .85, in: sec + 1.4 }); this.au.hush(0, out, next); setTimeout(() => { fn(); calm().then(() => { this.au.hush(1, sec + .5, next); e.classList.add('out'); this.fd = 0; setTimeout(() => e.remove(), sec * 1000 + 30); }); }, out * 1000 + 50); }
  /** 전투로 들어가기: 어두워졌다가 1초 남짓 천천히 밝아진다 */
  enter(o) { this.fade(() => this.start(o), 1.2, .95, (ACTS.find(a => o.map && a.maps.includes(o.map)) || ACTS[o.map ? 0 : stageOf(o.stage ?? 0)[0]]).song); }
  /** 전체 화면 켜고 끄기 */
  full() { const D = document; if (D.fullscreenElement) D.exitFullscreen(); else D.documentElement.requestFullscreen?.().catch(() => this.snd('deny')); }
  /** 제목에서는 고봉 둘레에 모이고, 메인에서는 왼쪽 아래에 팀 편성에서 세운 자리 그대로 선다. 새로 들어온 봉멤은 한 번 폴짝 뛴다 */
  crew(first) {
    this.ttl = first; const F = [[318, 336], [642, 336], [264, 372], [696, 372], [372, 372], [588, 372], [210, 336], [750, 336], [426, 336], [534, 336]], old = this.line, L = first ? [['gobong', 480, 372], ...[...Save.team].reverse().map((id, i) => [id, ...F[i]])] : [['gobong', 255, 300]];
    this.pals = [...L.map(([id, X, Y], i) => ({ id, X, Y, face: X > 480 ? -1 : 1, i })), ...this.pals?.filter(a => a.goat) || GOATS.map((id, i) => ({ id, goat: 1, d: 300 + i * 42, face: -1 }))];
    this.line = first ? null : seats().map((id, i) => { const [X, Y] = SPOT(i); return { id, X, Y, i, u: old && id !== old[i].id ? 0 : undefined }; });
  }
  start(o) { if (!this.show && this.S && !this.S.over) plog(this.S, 'quit'); this.sc.clear(); this.hud.close(); this.o = o; this.hold = this.sel = null; this.res = this.tuned = 0; this.sure = 0; this.S = new Sim({ ...o, team: o.show ? [o.show] : [...Save.team], grow: Save.grow, rank: Save.rank, dev: Save.dev }); this.show = o.show ? new Show(this, this.S, o.show) : 0; this.dr.mood(); if (this.show) this.hud.show(this.S, o.show); else this.hud.open(this.S); this.au.music(ACTS[this.S.ch].song); this.au.muffle(false); this.au.prep('win', 'lose'); setTimeout(() => this.au.prep('boss'), 6000); if (!Save.how && !this.show) this.sc.how(() => { Save.how = 1; store(); }); }
  /** 구경 무대에서 다른 봉멤으로 바로 바꾼다 */
  restage(id) { this.start({ ...this.o, show: id }); }
  grab(id) { const S = this.S; if (!id || !S) return; this.sel = null; if (this.hold === id) { this.hold = null; this.snd('back', .6); return; } if (!S.left(id)) { this.snd('deny'); this.hud.no(id); return; } this.hold = id; this.snd('draw', .8); }
  drop() { this.hold = this.sel = this.aim = this.drag = null; }
  /** 칸 가운데에서 마우스가 있는 쪽. 가운데 가까이면 -1 */
  toward(c, r) { const x = (this.m[0] - cx(c)) / TW, y = (this.m[1] - cy(r)) / TH; return max(abs(x), abs(y)) < .42 ? -1 : abs(x) > abs(y) ? x > 0 ? 0 : 2 : y > 0 ? 1 : 3; }
  /** 들고 있던 봉멤을 내려놓는다 */
  lay(id, c, r, dir, more) { const S = this.S; if (S.put(id, c, r, dir)) { if (!more || !S.can(id)) this.hold = null; return 1; } this.snd('deny'); if (S.coin < UNIT[id].cost) this.hud.no(id); return 0; }
  /** 마우스를 눌렀을 때: 놓기, 방향 잡기, 고르기 */
  press(e) {
    const S = this.S, o = this.cell(), id = this.hold;
    if (id) { if (o && S.ok(id, ...o) && aims(id) && S.can(id)) this.aim = { id, c: o[0], r: o[1], dir: S.bestDir(id, ...o), more: e.shiftKey }; else if (o) this.lay(id, ...o, undefined, e.shiftKey); else this.snd('deny'); return; }
    const u = o && (S.units.find(u => u.c === o[0] && u.r === o[1]) || S.units.find(u => u.c === o[0] && u.r === o[1] + 1 && this.m[1] > u.Y - 48)); if (S.hero.on && !u) { this.fire = 1; this.sel = null; return; }
    if (u && aims(u.id)) { this.aim = { u, c: u.c, r: u.r, dir: u.dir, was: this.sel === u }; if (!this.aim.was) { this.sel = u; this.snd('ui', .7); } return; } this.sel = u && this.sel !== u ? u : null; if (this.sel) this.snd('ui', .7);
  }
  drift() { const A = this.aim; if (!A) return; const d = this.toward(A.c, A.r); if (d < 0 || d === A.dir) return; A.dir = d; A.turned = 1; if (A.u) this.S.face(A.u, d); else this.snd('flip', .5); }
  release() { this.fire = 0; const A = this.aim, G = this.drag; this.aim = this.drag = null; if (!this.S || this.sc.top) return; if (A) { if (A.id) this.lay(A.id, A.c, A.r, A.dir, A.more); else if (A.was && !A.turned) this.sel = null; return; } if (G && this.hold === G.id && Math.hypot(this.m[0] - G.x, this.m[1] - G.y) > 24) { const o = this.cell(); if (o && this.m[1] < 436 && this.S.ok(G.id, ...o)) this.lay(G.id, ...o); else { this.hold = null; this.snd('back', .5); } } }
  end() {
    const S = this.S, r = { won: S.won, endless: S.endless, wave: S.endless ? max(0, S.wave - 1) : S.wave, waves: S.waves, gold: 0, star: earn(S), drop: S.candy };
    if (S.endless) { r.best = r.wave > (Save.best[S.map] || 0); if (r.best) Save.best[S.map] = r.wave; r.gold = round(r.wave * 9 + r.wave * r.wave * .25); } else if (S.won) { const k = S.stage + (S.hard ? 'h' : 'n'), had = cleared(S.stage); r.first = !Save.clear[k]; r.gold = reward(S.stage, S.hard, r.first); Save.clear[k] = 1; Save.star[k] = (Save.star[k] || 0) | r.star; r.next = S.stage < 14; if (!had && S.stage % 3 === 2 && S.stage < 14) r.act = S.ch + 1; } else r.gold = round(reward(S.stage, S.hard, 0) * .45 * max(0, S.wave - 1) / S.waves);
    Save.gold += r.gold; r.candy = r.drop + bits(r.star); Save.candy += r.candy; store(); plog(S, S.won ? 'win' : 'lose'); this.au.muffle(false); this.sc.result(r, S); if (r.act) setTimeout(() => this.snd('recruit'), 900);
  }
  /** 되팔기: 설정에서 켜 두면 한 번 더 눌러야 팔린다 */
  sell() { const s = this.sel; if (!s) return; if (Save.set.sure && this.sure !== s) { this.sure = s; this.snd('ui'); clearTimeout(this.suT); this.suT = setTimeout(() => { this.sure = 0; }, 2600); return; } this.sure = 0; this.S.sell(s); this.sel = null; }
  leave() { if (this.show) { this.show = 0; this.home(); devWin(this.sc, 'fx'); return; } const S = this.S, a = S && !S.endless ? S.ch : -1, e = S?.endless; if (S && !S.over) plog(S, 'quit'); store(); this.home(); if (a >= 0) { this.sc.mode(); this.sc.acts(a); } else if (e) { this.sc.mode(); this.sc.arena(); } }
  /** 단추 하나하나가 하는 일 */
  act(a, e) {
    if (this.fd) return; const [k, x, y] = a.split(':'), S = this.S, T = this.sc.top; switch (k) {
      case 'lobby': this.snd('open'); this.sc.lobby(); return; case 'enter': this.snd('open'); this.fade(() => { this.crew(); this.sc.lobby(); }, 2, 2, 'title'); return; // 제목에서 메인으로: 2초 어두워지고 2초 밝아진다. 첫 노래가 잦아드는 동안 메인 노래가 올라온다
      case 'dev': return; case 'mode': this.snd('open'); this.sc.mode(); return; case 'acts': this.snd('page'); this.sc.acts(); return; case 'act': T.act?.(+x); return; case 'arena': if (!endless()) { T.shut?.(); return; } this.snd('page'); this.sc.arena(); return; case 'dex': this.snd('page'); this.sc.dex(x); return; case 'team': this.snd('page'); this.sc.team(x); return; case 'side': this.snd('tab', .7); T.side(x); return; case 'form': this.snd('flip', .5); T.form(+x); return; case 'look': T.look(x); return; case 'tab': this.snd('tab', .6); T.tab(x); return; case 'add': T.add(x); return; case 'auto': T.auto(); return; case 'clr': T.clr(); return; case 'stage': this.sc.stage(+x); break; case 'grow': this.snd('altar'); this.sc.grow(x); return; case 'cfg': if (T?.id === 'cfg') return; this.sc.cfg(); break; case 'back': this.snd('back'); this.sc.close(); if (!this.S) this.crew(this.sc.top?.id === 'title'); return;
      case 'set': T.set(x, y); break; case 'full': this.full(); break; case 'dflt': T.dflt(); break; case 'wipe': this.snd('deny', .6); T.wipe(); return; case 'yes': this.snd('ok'); T.yes(); return; case 'no': this.snd('back'); this.sc.close(); return;
      case 'ask': this.snd('ui'); if (x === 'retry') this.sc.ask('처음부터 다시 할까요?', '지금까지 놓은 봉멤이 모두 사라져요.', '다시 시작', () => this.enter(this.o)); else this.sc.ask('나갈까요?', '이번 판은 여기서 끝나고 고봉밥도 코어도 받지 못해요.', '나가기', () => this.fade(() => this.leave())); return;
      case 'go': this.snd('ok'); this.enter({ stage: +x, hard: y === 'h' }); return; case 'run': if (!endless()) return; this.snd('ok'); this.enter({ endless: 1, map: x }); return; case 'up': T.up(); return; case 'node': T.node(x); return; case 'retry': this.snd('ok'); this.enter(this.o); return; case 'next': this.snd('ok'); this.enter({ stage: this.o.stage + 1, hard: this.o.hard }); return; case 'quit': this.snd('close'); this.fade(() => this.leave(), .7, .95, 'title'); return;
      case 'skip': if (S.skip) { this.snd('skip', .8); S.call(); } return; case 'speed': this.spd = Save.spd = this.spd > 1 ? 1 : 2; store(); break; case 'pause': this.sc.pause(); break; case 'hero': S.control(); return; case 'march': if (!S.march()) this.snd('deny'); return; case 'wallet': if (!S.upWal()) this.snd('deny'); return; case 'sell': this.sell(); return; case 'lvup': if (!this.sel || !S.lvUp(this.sel)) this.snd('deny'); return;
    } this.snd('ui');
  }
  at(e) { return [(e.clientX - VP.x) / VP.w * 960, (e.clientY - VP.y) / VP.h * 540]; }
  cell() { const c = floor((this.m[0] - GX) / TW), r = floor((this.m[1] - GY) / TH); return c >= 0 && r >= 0 && c < COLS && r < ROWS ? [c, r] : null; }
  bind() {
    const live = () => this.S && !this.sc.top && !this.S.over && !this.show, C = [...'1234567890']; addEventListener('pointerdown', () => this.au.init(), true); addEventListener('keydown', () => this.au.init(), true); addEventListener('contextmenu', e => { e.preventDefault(); if (live()) { if (this.hold || this.sel) this.snd('back', .5); this.drop(); } });
    this.ui.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { b.blur(); return this.act(b.dataset.a, e); } }); this.ui.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && b !== this.hb) this.snd('hover', .6); this.hb = b; }); this.ui.addEventListener('input', e => { const k = e.target.dataset?.v; if (k) { Save.set[k] = +e.target.value; this.au.volume(); const L = e.target.parentElement.querySelector('b'); if (L) L.textContent = round(+e.target.value * 100); e.target.style.setProperty('--q', e.target.value * 100 + '%'); const now = performance.now(); if (k !== 'bgm' && now - (this.sT || 0) > 130) { this.sT = now; this.snd(k === 'ui' ? 'ui' : 'hit', .6); } } });
    addEventListener('pointermove', e => { this.m = this.at(e); if (live()) this.drift(); }); this.ui.addEventListener('pointerdown', e => { if (e.button || !live()) return; this.m = this.at(e); const c = e.target.closest('.card'); if (c) { this.grab(c.dataset.c); if (this.hold) this.drag = { id: this.hold, x: this.m[0], y: this.m[1] }; return; } if (e.target.closest('button,.deck,.me,.mny,.um')) return; this.press(e); });
    addEventListener('pointerup', e => { if (e.button) return; this.m = this.at(e); this.release(); }); addEventListener('focus', () => this.au.hush(1, .9)); document.addEventListener('fullscreenchange', () => { if (this.sc.top?.id === 'cfg') this.sc.top.draw(); }); addEventListener('blur', () => { this.keys = {}; this.fire = 0; if (Save.set.blur && !document.hasFocus()) this.au.hush(0, .7); if (Save.set.ap && live() && !document.hasFocus() && !globalThis.G?.stop && !globalThis.G?.nopause) this.sc.pause(); });
    addEventListener('keydown', e => { const k = e.key.toLowerCase(), T = this.sc.top; if (false) { this.cheat = ((this.cheat || '') + ({ '!': 1, '@': 2 }[e.key] || e.key)).slice(-3); if (this.cheat === '112') { this.cheat = ''; if (T?.id !== 'dev' && !this.fd) this.act('dev:open'); return; } } if (false && !e.repeat && !this.fd && T?.id !== 'dev' && T?.id !== 'ask' && !this.show) { this.act('dev:open'); return; } if (T) { if (T.keys) T.keys(k); else if (k === 'escape' && !['home', 'result', 'title'].includes(T.id)) this.act('back'); return; } if (this.fd) return; if (!this.S) return; if (this.show) { const a = { arrowleft: 'dev:go:-1', a: 'dev:go:-1', arrowright: 'dev:go:1', d: 'dev:go:1', 1: 'dev:hit', 2: 'dev:use', ' ': 'dev:use', escape: 'quit' }[k]; if (a) { e.preventDefault(); if (!e.repeat) this.act(a); } return; } if ([' ', 'tab'].includes(k)) e.preventDefault(); if (e.repeat) return; this.keys[e.code] = 1; const i = C.indexOf(k); if (i >= 0 && live()) this.grab(this.S.team[i]); else if (k === 'escape') { if (this.hold || this.sel) this.drop(); else if (!this.S.over) this.act('pause'); } else if (!live()) return; else if (k === ' ') this.S.control(); else if (e.code === 'KeyE') this.act('march'); else if (e.code === 'KeyF') this.act('speed'); else if (e.code === 'KeyG') this.act('skip'); else if (e.code === 'KeyQ') this.act('wallet'); else if (e.code === 'KeyR') this.act('lvup'); else if (e.code === 'KeyX') { if (this.sel) this.act('sell'); } else if (k === 'shift') this.dash = 1; });
    addEventListener('keyup', e => { this.keys[e.code] = 0; });
  }
  frame(dt, rt) {
    const S = this.S; if (!S) { const T = this.sc.top; /* 화면을 다 덮는 화면이 떠 있으면 뒤는 그리지 않는다 */ if (this.sc.st.some(s => s.id === 'title' || /pgs|grw/.test(s.c) && performance.now() - s.t0 > 320)) return; const h = T?.id === 'home' && T.e.querySelector('[data-i]:hover'); this.dr.home(this.pals, dt, rt, this.ttl, this.line, h ? +h.dataset.i : -1); return; } const K = this.keys, stop = this.sc.top && !S.over; let run = 0; if (!stop) { S.in = { l: K.KeyA || K.ArrowLeft, r: K.KeyD || K.ArrowRight, u: K.KeyW || K.ArrowUp, d: K.KeyS || K.ArrowDown, dash: this.dash, fire: this.fire, x: this.m[0], y: this.m[1] }; this.dash = 0; run = dt * ((this.hold || this.aim) && Save.set.slow ? .25 : this.spd); if (Save.set.auto && S.wave && S.skip && S.clear && S.next < 14) this.act('skip'); if (S.hs > 0) { S.hs -= dt; run *= .05; } this.show?.tick?.(run); this.acc = min(.12, this.acc + run); while (this.acc >= 1 / 60) { this.acc -= 1 / 60; S.step(1 / 60); } }
    if (this.sel && !S.units.includes(this.sel)) this.sel = null; if (this.hold && !S.left(this.hold)) this.hold = null; for (const [n, v, r] of S.snds) this.snd(n, v, r); S.snds.length = 0; if (!this.show) for (const m of S.mobs) if (!m.met) { m.met = 1; meet(m.id, m.big); } const V = S.ev; if (V && !V.seen) { V.seen = 1; if (V.k !== 'wave') { const b = S.q.find(e => e.big && e.w === S.wave); if (b) this.hud.warn(b.id, V.k === 'boss'); if (V.k === 'boss') { this.au.music('boss', { out: 1.2, gap: .3, in: .9 }); this.snd('boss', .8); } } }
    // 이기거나 진 순간 노래가 바뀐다: 이기면 팡파르로 이어지고, 지면 테이프가 늘어지듯 가라앉은 뒤 조용한 노래가 온다
    if (S.over && !this.tuned) { this.tuned = 1; const ok = S.won || S.endless && S.wave > (Save.best[S.map] || 0); this.au.music(ok ? 'win' : 'lose', ok ? { out: .7, in: .03, gap: .35 } : { out: 1.3, in: .5, gap: .9, sink: 1 }); }
    if (S.over > 1.6 && !this.res) { this.res = 1; this.end(); } this.dr.hold = this.hold; this.dr.sel = this.sel; this.dr.over = this.cell(); this.dr.aim = this.aim; this.dr.battle(S, stop ? 0 : max(run, .0001), rt); this.hud.sync();
  }
}
const nap = s => new Promise(r => setTimeout(r, s * 1000));
/** 여는 장면: 까만 화면에 미완성 안내가 2.8초 넘게 보이는 동안 첫 노래가 아주 작게 켜지고, 이어서 화면이 천천히 떠오른다. 누르기 전에는 소리를 막는 브라우저에서만 한 번 눌러 달라고 한다 */
async function opening(e, au, song) {
  await calm(); if (!song.run && await au.shut()) { e.insertAdjacentHTML('beforeend', '<b>화면을 눌러 주세요</b>'); await new Promise(r => { for (const k of ['pointerup', 'keydown']) addEventListener(k, r, { once: true }); }); e.querySelector('b').remove(); }
  if (!song.run) song.go();
  await Promise.race([song.p, nap(5)]); await nap(Math.max(0, 1.1 - (performance.now() - (song.on || performance.now())) / 1000)); await nap(Math.max(0, 2.8 - (performance.now() - (e.t0 || 0)) / 1000)); e.classList.add('out'); setTimeout(() => { e.remove(); au.prep('title'); }, 3500);
}
async function boot() {
  const bar = $('load'), au = new Audio(Save.set), song = { go: () => song.run = song.p = au.song1.then(async () => { await au.rise('first', 8); song.on = performance.now(); }) }; au.ready('first'); song.p = au.shut().then(x => { if (!x) return song.go(); }); await Promise.all([document.fonts.load('10px Gal', '봉'), document.fonts.load('10px Sec', '봉')]); bar.innerHTML = '<p>아직 미완성 작품입니다.</p>'; bar.t0 = performance.now(); const A = await bake(() => { }); fitVP(); setU(); skins(); setMap('gate2'); const g = new Gfx($('cv'), A), v = new View(g, Save.set); new MutationObserver(() => fit($('ui'))).observe($('ui'), { childList: true, subtree: true }); const app = new App(g, v, au); opening(bar, au, song); addEventListener('resize', () => { fitVP(); g.resize(); setU(); fit($('ui')); for (const s of app.sc.st) s.resize?.(); });
  let last = 0; const loop = n => { requestAnimationFrame(loop); const dt = min(.05, (n - last) / 1000 || .016); last = n; if (!globalThis.G.stop) app.frame(dt, n / 1000); }; globalThis.G = { g, v, app, frame: (d, t) => app.frame(d, t), stop: 0, save: Save, set t(x) { app.dr.t = x; } }; requestAnimationFrame(loop);
}
boot().catch(e => { console.error(e); $('load').textContent = '오류: ' + e.message; });
