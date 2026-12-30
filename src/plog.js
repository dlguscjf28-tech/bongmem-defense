// 익명 플레이 기록: 판이 끝나거나 중간에 나갈 때 결과 한 줄을 슈퍼베이스에 보낸다. 이름, 메일, 주소는 보내지 않는다.
// 표와 규칙은 dev/plog.sql. 아래 KEY 는 공개용 키(publishable 또는 anon)만 넣는다. secret 이나 service_role 키는 절대 넣지 않는다.
import { Save } from './save.js';
const URL = '', KEY = '', ID = 'bongmem-pid', { round, max } = Math;
/** 공개 사이트에서만 보낸다. 이 컴퓨터에서 시험한 판은 섞이지 않는다 */
const HOST = 'dlguscjf28-tech.github.io';
/** 사람 수를 세는 무작위 번호. 이 브라우저에만 있고 누구인지는 알 수 없다 */
const pid = () => { let v = localStorage.getItem(ID); if (!v) localStorage.setItem(ID, v = crypto.randomUUID()); return v; };
/** 보낼 한 줄. how: win 이김, lose 짐, quit 중간에 나감 */
export const row = (S, how) => ({ pid: pid(), how, stage: S.endless ? null : S.stage, map: S.map, hard: !!S.hard, endless: !!S.endless, wave: S.wave, sec: round(S.t), hp: max(0, round(S.hp)), star: S.endless ? 0 : Save.star[S.stage + (S.hard ? 'h' : 'n')] || 0, team: [...S.team], dealt: Object.fromEntries(Object.entries(S.dealt || {}).map(([k, v]) => [k, round(v)])) });
export const plog = (S, how, to = globalThis.G?.plog || { url: URL, key: KEY, host: HOST }) => {
  try {
    if (!S || S.logged || !S.wave || !to.url || !Save.set.log || Save.dev?.on || location.hostname !== to.host) return; S.logged = 1;
    fetch(to.url + '/rest/v1/plays', { method: 'POST', keepalive: true, headers: { apikey: to.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row(S, how)) }).catch(() => { });
  } catch { /* 기록을 못 보내도 게임은 그대로 간다 */ }
};
