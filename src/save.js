// 이어하기: 깬 스테이지, 별(star: 조건 셋을 비트로), 무한 모드 기록, 팀, 재화(gold 고봉밥, candy 코어(예전 별사탕, 저장 이름은 그대로)), 성장, 봉멤마다의 랭크(rank), 전투에서 만난 적(met: '이름.0' 기본, .1 정예, .2 우두머리. 아직 없으면 screens.js 의 recall 이 채운다), 설정. 이 컴퓨터의 브라우저에만 저장한다. 봉멤 서른한 명은 처음부터 모두 함께한다.
import { UNIT } from './units.js';
import { STAGES } from './field.js';
const KEY = 'bongmem-defense-1';
/** 한 팀의 가장 많은 수 */
export const TEAM = 8;
/** 처음에 짜여 있는 팀 */
const BASE = ['haetnyang', 'nezumi', 'bongsik', 'qupi', 'songpan', 'gekos', 'cecilia', 'anna'];
/** 성장: 이름, 아이콘, 한 단계의 값, 가장 높은 단계, 설명 */
export const GROW = { atk: ['봉멤 공격력', 'fist', '+3%', 10, '모든 봉멤이 더 세게 때려요.'], hp: ['길 위 체력', 'shield', '+5%', 10, '길 위에 서는 봉멤이 더 튼튼해져요.'], coin: ['시작 코인', 'coin', '+12', 10, '코인을 더 가지고 시작해요.'], wal: ['코인 속도', 'pig', '+3%', 10, '코인이 더 빨리 모여요.'], orb: ['덩어리 체력', 'heart', '+60', 10, '덩어리가 더 오래 버텨요.'], hero: ['고봉', 'crown', '+6%', 10, '고봉의 공격과 대행진이 세지고 체력도 늘어요.'] };
export const price = lv => 60 + lv * 45 + lv * lv * 5;
/** 설정: 소리(all 전체, bgm 배경음, sfx 전투, ui 버튼, mute 끄기, blur 창을 벗어나면 끄기) · 화면(shake 흔들림, flash 번쩍임, num 피해 숫자 0 없음 1 치명타만 2 모두, hpn 체력 숫자, say 스킬 이름) · 편의(auto 웨이브 자동, slow 놓을 때 느리게, ap 자동 멈춤, sure 되팔기 전에 묻기, log 익명 플레이 기록 보내기) */
export const SET = { all: 1, bgm: .45, sfx: .7, ui: .6, mute: 0, blur: 1, shake: 1, flash: 1, num: 2, hpn: 1, say: 1, auto: 0, slow: 1, ap: 1, sure: 1, log: 1 };
const D = { v: 4, clear: {}, star: {}, best: {}, team: [...BASE], gold: 0, candy: 0, grow: {}, rank: {}, fav: 'gobong', set: { ...SET }, spd: 1 };
/** 개발자 모드: on 켜짐, free 모두 공짜, cool 기다림 없음, many 배치 수 제한 없음, orb 덩어리 무적, mem 봉멤 무적, stop 적 멈추기 */
export const DEV = { on: 0, free: 1, cool: 1, many: 1, orb: 0, mem: 0, stop: 0 };
export const Save = structuredClone(D);
try {
  const j = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(Save, j); Save.set = { ...D.set, ...j.set }; if (j.all && !j.dev) Save.dev = { ...DEV }; delete Save.all;
  if (j.team && !(j.v >= 2)) { const c = j.clear || {}; Save.clear = Object.fromEntries(Object.entries(c).filter(([k]) => +k[0] < 3 && k.length === 2)); Save.how = 0; } // 아주 예전 저장: 1-1~1-3 만 옮긴다
  if (j.team && !(j.v >= 3)) Save.gold = (j.gold || 0) + (j.tix || 0) * 300; // 모집이 없어졌다: 남은 모집권은 코인으로 돌려준다
  if (Save.set.mute) Object.assign(Save.set, { all: 0, mute: 0 }); Save.set.hpn = Save.set.say = 1; // 설정 창에서 뺀 항목이 꺼진 채 남지 않게 한다
  if (!(j.v >= 4)) { const K = Object.keys(Save.clear).filter(k => Save.clear[k]); Save.star = Object.fromEntries(K.map(k => [k, 1])); Save.candy = K.length; } // 별이 셋으로 늘었다: 깬 스테이지는 첫 별을 딴 것으로 옮기고, 그만큼 코어도 넣어 둔다
  delete Save.dev; Save.v = 4; delete Save.own; delete Save.tix; delete Save.pity;
} catch { /* 저장이 깨졌으면 처음부터 */ }
Save.team = [...new Set(Save.team)].filter(id => UNIT[id]).slice(0, TEAM);
/** 팀 편성에서 세운 여덟 자리. 빈 자리는 0. 자리 기록이 팀과 어긋나면 앞에서부터 채운다 */
export const seats = () => { const P = Save.pos?.filter(Boolean).join() === Save.team.join() ? Save.pos : Save.team; return Array.from({ length: TEAM }, (_, i) => P[i] || 0); };
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(Save)); } catch { /* 저장할 수 없는 창 */ } };
export const cleared = i => !!(Save.clear[`${i}n`] || Save.clear[`${i}h`]);
export const opened = i => !!Save.dev?.on || i === 0 || cleared(i - 1);
/** 봉멤의 랭크(1~5) */
export const rank = id => Math.min(5, Save.rank[id] || 1);
/** 다음에 할 스테이지 */
export const upNext = () => { for (let i = 0; i < STAGES; i++) if (!cleared(i)) return i; return STAGES - 1; };
/** 무한 모드를 열어 둘지. 지금은 잠가 두었고, 0 을 1 로 바꾸면 다시 열린다. 개발자 모드에서는 늘 열려 있다 */
export const endless = () => 0 || !!Save.dev?.on;
/** 무한 모드 맵: 막마다 하나. 그 막에 닿으면 열린다 */
export const ARENA = ['gate', 'city2', 'town3', 'wood2', 'peak3'], arenaOpen = i => opened(i * 3);
/** 이기면 받는 고봉밥. 어려움은 보통의 1.5배, 처음 깨면 두 배 */
export const reward = (i, hard, first) => (110 + i * 22 + (i % 3 === 2 ? 80 : 0)) * (hard ? 1.5 : 1) * (first ? 2 : 1);
/** 처음부터 다시: 설정만 남기고 모두 지운다 */
/** 개발자 모드를 켜고 끈다. 켤 때 진짜 기록을 따로 챙겨 두고, 끌 때 back 이면 그 기록으로 돌아간다 */
const REAL = ['clear', 'star', 'best', 'gold', 'candy', 'grow', 'rank', 'team', 'pos', 'met'];
export const devOn = (on, back) => { const V = Save.dev ||= { ...DEV }; if (on) { V.real = structuredClone(Object.fromEntries(REAL.map(k => [k, Save[k]]))); } else { if (back && V.real) for (const k of REAL) { if (V.real[k] === undefined) delete Save[k]; else Save[k] = V.real[k]; } delete V.real; } V.on = on ? 1 : 0; store(); };
export const wipe = () => { const set = Save.set; for (const k in Save) delete Save[k]; Object.assign(Save, structuredClone(D), { set }); store(); };
