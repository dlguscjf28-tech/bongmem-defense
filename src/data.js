// 막·적·아이템·마을 강화 수치
export const ACTS = [
  { n: '봉즈란고교', mobs: ['sikppang', 'sibong', 'bongsin'], boss: 'imugi', free: ['haetnyang', 'anna', 'mikaelin', 'shopshop'], hp: .86, dmg: .45, step: 'stepc' },
  { n: '봉치동', mobs: ['josu', 'akbo', 'mikki'], boss: 'akbo', free: ['omae', 'gekos', 'cecilia', 'heiyo'], hp: .9, dmg: .47, step: 'stepc' },
  { n: '고봉리', mobs: ['bongsin', 'neugeu', 'ilbeol', 'kiwi'], boss: 'ilbeol', free: ['bongsik', 'ihyeong', 'haesoo', 'hazel', 'bia'], hp: 1.02, dmg: .6, step: 'stepg' },
  { n: '봉따정', mobs: ['ppanyang', 'sodung', 'mikki'], boss: 'philotos', free: ['tesmer', 'gaho', 'qupi', 'temur', 'mikaela'], hp: 1.13, dmg: .69, bd: .8, step: 'stepg' },
  { n: '봉우리', mobs: ['multteok', 'rijel', 'neugeu', 'haepari', 'nalgae'], boss: 'bongsin', free: [], hp: 1.22, dmg: .76, step: 'steps' },
];
/** hp 체력(eh 정예일 때의 바탕), rare 드물게 한둘만 나오는 센 적, v 빠르기, d 공격력, r 몸집, ai 버릇(foe.js mobDo), w 한 줄 설명(도감) */
/** 전투 화면에서 쓰는 적의 크기(1 = 도감·아이콘에 쓰는 원래 크기). sim.js·draw.js 의 키와 판정도 이 값을 따른다 */
export const MOBK = .8;
export const MOBS = {
  sikppang: { hp: 24, v: 31, d: 10, r: 8, w: '바짝 다가와 덥석 문다' }, sibong: { hp: 26, v: 34, d: 12, r: 8, ai: 'dash', w: '바닥에 길을 그은 뒤 곧장 들이받는다' }, bongsin: { hp: 30, v: 29, d: 13, r: 9, ai: 'dash', w: '바닥에 길을 그은 뒤 곧장 들이받는다' }, neugeu: { hp: 120, eh: 62, v: 27, d: 20, r: 10, rare: 1, ai: 'bounce', w: '드물지만 아주 튼튼하고 아프다. 배를 내밀고 쿵, 쿵, 쿵 세 번 찍는다' }, josu: { hp: 26, v: 38, d: 11, r: 8, ai: 'flank', w: '옆으로 빙 돌다가 순식간에 벤다' }, akbo: { hp: 24, v: 27, d: 10, r: 8, ai: 'shoot', w: '거리를 두고 음표를 쏜다' }, mikki: { hp: 23, v: 46, d: 11, r: 8, ai: 'hop', w: '깡충깡충 뛰며 내려앉을 때마다 쿵 찍는다' },
  // 우두머리로만 나온다. p 땅을 내리칠 때의 빛깔
  imugi: { hp: 24, v: 31, d: 10, r: 8, p: 'sea', w: '두 팔을 높이 들었다가 넓은 소매를 휘둘러 땅을 내리친다' }, philotos: { hp: 30, v: 18, d: 12, r: 10, p: 'tox', w: '초록빛 검을 치켜들었다가 땅에 내리꽂는다' },
  ilbeol: { hp: 6, eh: 4, v: 43, d: 9, r: 7, ai: 'swarm', fly: 1, w: '둘레를 빙빙 돌다가 침을 세워 내리꽂는다' }, kiwi: { hp: 42, v: 24, d: 14, r: 8, ai: 'roll', w: '몸을 말고 긴 길을 데굴데굴 굴러온다' }, ppanyang: { hp: 28, v: 32, d: 13, r: 8, ai: 'leap', w: '동그라미를 그린 자리로 높이 뛰어내린다' }, sodung: { hp: 26, v: 32, d: 12, r: 8, ai: 'ghost', w: '모습을 감췄다가 곁에서 나타나 할퀸다' }, multteok: { hp: 18, v: 37, d: 12, r: 9, ai: 'slide', w: '미끄러지며 빨라질수록 아프다' }, rijel: { hp: 7, eh: 5, v: 39, d: 11, r: 8, ai: 'swarm', fly: 1, w: '둘레를 빙빙 돌다가 내리꽂는다' }, haepari: { hp: 11, eh: 7, v: 22, d: 12, r: 8, ai: 'shock', fly: 1, w: '곁에 멈춰 둥글게 전기를 터뜨린다' }, nalgae: { hp: 6, eh: 4, v: 46, d: 11, r: 8, ai: 'line', fly: 1, w: '높이 떠 있다가 한 줄로 내리꽂힌다' },
};
export const IV = { bap: [0, 25, 50, 80, 115, 155], shoe: [0, .1, .19, .27, .34, .4], magnet: [0, .4, .8, 1.25, 1.7, 2.2], mic: [0, .1, .2, .3, .4, .5], clock: [0, .09, .18, .27, .36, .46], pig: [0, .3, .6, .9, 1.25, 1.6], rope: [0, .18, .36, .55, .75, 1], charm: [0, .1, .19, .27, .34, .4], whistle: [0, .25, .5, .75, 1, 1.3], fist: [0, .11, .22, .34, .46, .6] };
const pct = (k, g = 1) => IV[k].slice(1).map(v => `${g < 0 ? '-' : '+'}${Math.round(v * 100)}%`);
export const ITEM = {
  bap: { n: '고봉밥', t: '최대 체력', v: IV.bap.slice(1).map(v => '+' + v) }, shoe: { n: '고무신', t: '이동 속도', v: pct('shoe') }, magnet: { n: '자석', t: '줍는 거리', v: pct('magnet') }, mic: { n: '확성기', t: '공격 범위', v: pct('mic') }, clock: { n: '손목시계', t: '공격 속도', v: pct('clock') },
  pig: { n: '돼지 저금통', t: '코인', v: pct('pig') }, rope: { n: '디딤돌', t: '돌길 길이와 위력', v: pct('rope') }, charm: { n: '나무 방패', t: '받는 피해', v: pct('charm', -1) }, whistle: { n: '호루라기', t: '필살기 게이지', v: pct('whistle') }, fist: { n: '장갑', t: '공격력', v: pct('fist') },
};
export const META = {
  bap: { n: '고봉밥 곳간', t: '체력', per: 8, u: '', c: 40 }, fist: { n: '훈련 마당', t: '공격력', per: 5, u: '%', c: 60 }, shoe: { n: '신발 가게', t: '이동 속도', per: 3, u: '%', c: 50 }, magnet: { n: '별 바구니', t: '줍는 거리', per: 12, u: '%', c: 35 }, pig: { n: '저금통 공방', t: '코인', per: 10, u: '%', c: 45 }, rope: { n: '돌길 공방', t: '돌길 위력', per: 10, u: '%', c: 50 }, dice: { n: '점집', t: '다시 고르기', per: 1, u: '회', c: 70 }, start: { n: '마을 회관', t: '시작 스킬 레벨', per: 1, u: '', c: 220, max: 2 },
};
/** 보물: 정예를 쓰러뜨리면 하나 고른다. 규칙을 바꾸는 것들 */
export const RELIC = {
  kkwaeng: { n: '꽹과리', d: '땅을 넓히면 5초 동안 모두의 공격이 빨라진다' }, jangseung: { n: '장승', d: '적이 우리 땅을 처음 밟으면 벼락이 떨어진다' }, salt: { n: '굵은 소금', d: '돌길에 닿은 적이 세 배로 아프고 잠깐 멈춘다' }, bok: { n: '복주머니', d: '코인을 60% 더 얻는다' }, dosirak: { n: '도시락', d: '땅 밖에서 받는 피해 -30%' }, daljip: { n: '달집', d: '에워싼 자리가 활활 타올라 적을 태운다' }, sotdae: { n: '솟대', d: '필살기 게이지가 40% 더 빨리 찬다' },
  jipsin: { n: '짚신', d: '대쉬를 두 번까지 이어서 쓴다' }, bangmangi: { n: '도깨비방망이', d: '스킬이 가끔 한 번 더 나간다' }, bureom: { n: '부럼', d: '15% 확률로 두 배로 때린다' }, yut: { n: '윷', d: '카드 다시 뽑기가 3번 늘어난다' }, paengi: { n: '팽이', d: '대쉬로 적을 들이받아 날린다' }, lantern: { n: '청사초롱', d: '쓰러진 봉멤이 두 배 빨리 일어난다' },
};
/** 끝없는 힘: 무한 모드에서만 나오고 몇 번이고 쌓인다 */
export const MORE = {
  fist: { n: '장작 패기', i: 'fist', t: '공격력', f: n => `+${n * 8}%` }, bap: { n: '곱빼기', i: 'bap', t: '최대 체력', f: n => `+${n * 20}` }, clock: { n: '태엽 감기', i: 'clock', t: '공격 속도', f: n => `+${n * 4}%` }, rope: { n: '징검다리', i: 'rope', t: '돌길 위력', f: n => `+${n * 10}%` }, crew: { n: '마을 회식', i: 'team', t: '봉멤 공격력', f: n => `+${n * 10}%` }, whistle: { n: '북소리', i: 'whistle', t: '필살기 게이지', f: n => `+${n * 8}%` },
};
/** 한 판의 목표. 갈림길 지도의 칸 하나가 한 판이다. n 이름, d 할 일, m 어림한 시간(분), go 시작할 때 알림, win 이겼을 때 */
export const NODES = {
  land: { n: '땅 넓히기', i: 'flag', c: '#5f9a35', m: 7, d: '고봉리까지 넓히고 대장을 쓰러뜨린다', go: '우리 땅을 고봉리까지 넓혀라', win: '우리 땅 완성!' },
  cage: { n: '봉멤 구하기', i: 'cage', c: '#3f78c8', m: 8, d: '새장 넷을 우리 땅에 넣는다', go: '새장 둘레를 우리 땅으로 채워라', win: '모두 구했다!' },
  elite: { n: '대장 사냥', i: 'skull', c: '#c23a34', m: 8, d: '차례로 오는 대장 다섯을 잡는다', go: '대장 다섯을 모두 쓰러뜨려라', win: '모두 쓰러뜨렸다!' },
  hold: { n: '버티기', i: 'clock', c: '#c07a2a', m: 7, d: '밀려드는 팬들 속에서 끝까지 버틴다', go: '시간이 다 될 때까지 버텨라', win: '끝까지 버텼다!' },
  boss: { n: '우두머리', i: 'crown', c: '#7a1f2a', m: 8, d: '땅을 넓히며 기다리다 우두머리를 잡는다', go: '땅을 넓히며 버텨라. 우두머리가 온다', win: '이겼다!' },
  inf: { n: '무한 모드', i: 'clock', c: '#8a4fc0', m: 0, d: '쓰러질 때까지', go: '쓰러질 때까지 싸워라. 막이 바뀔 때마다 우두머리가 온다', win: '' },
};
/** 길 위의 선물: 그 길로 가면 받는다 */
export const GIFTS = { coin: '+30', bap: '+40%', chest: '보물', cheer: '카드', dice: '+1' };
/** 마을 등급에 필요한 땅(칸). 마지막 칸이 1판의 목표 */
export const GRADE = [0, 260, 780, 1650, 2900, 4600];
export const GNAME = ['빈터', '텃밭', '앞마당', '마을', '고을', '고봉리'];
export const PALS = {
  weak: ['#3a3340', '#8d8794', '#b9b4bf', '#d8d4dc'],   dark: ['#3a1470', '#7a35d6', '#c08aff', '#f4e6ff'], gold: ['#a0521a', '#f0961e', '#ffd84a', '#fffbe0'], fire: ['#8a1f1a', '#f0602c', '#ffc24a', '#fff6d0'], holy: ['#d0962c', '#ffd25a', '#fff2ae', '#ffffff'], heal: ['#2f8a4a', '#6fd06a', '#c8ff9a', '#ffffff'], honey: ['#a8620a', '#f0a81e', '#ffd75e', '#fff8d0'], ink: ['#17161f', '#37353f', '#66636f', '#d6d2de'], orange: ['#b0521a', '#ff943c', '#ffd88a', '#ffffff'], mint: ['#1f6a62', '#4fc0ae', '#b8fff0', '#ffffff'], rose: ['#8a1430', '#e0304a', '#ff9fae', '#fff0f2'], wine: ['#6a1428', '#c93a50', '#ffb08a', '#fff3dc'], laser: ['#1f7a3a', '#4fd06a', '#c0ff9a', '#ffffff'], violet: ['#4a2080', '#a06af0', '#e4c6ff', '#ffffff'], sea: ['#1f5a8a', '#3a9ad0', '#8fe0f5', '#ffffff'], blue: ['#1f3f9a', '#4a7ff0', '#a8d0ff', '#ffffff'], void: ['#1a0a2a', '#6a2a9a', '#c070f0', '#ffe4ff'], pink: ['#a02a62', '#ff6fa8', '#ffc4dc', '#ffffff'], ice: ['#2f6ab8', '#5fb8ff', '#c0ecff', '#ffffff'], hit: ['#b04a1a', '#ff9a3c', '#ffe27a', '#ffffff'], wood: ['#6a3a1a', '#c0813f', '#ffd9a0', '#ffffff'], num: ['#3a1024', '#ffe9c8', '#ffffff', '#ffffff'], crit: ['#5a0f1a', '#ff7a2c', '#ffd23c', '#fff6b0'], ow: ['#3a0a18', '#ff3f4e', '#ff7f78', '#ffd6cc'], hurt: ['#3a0a18', '#e0304a', '#ff7a7a', '#ffc0b8'], healn: ['#123a20', '#5fd06a', '#a8ff8a', '#e8ffd8'], nam: ['#1b1024', '#d08a1a', '#ffc933', '#fff3b0'], poof: ['#8a7f9a', '#cfc6da', '#f2ecf6', '#ffffff'], earth: ['#6a4a3a', '#a07a5a', '#d0ac84', '#f0dcc0'], warn: ['#ff5a4a', '#ff8a7a', '#ff3a3a', '#ffffff'], shock: ['#5a3ad0', '#8a7cff', '#d8d0ff', '#ffffff'],
  sword: ['#b5761a', '#ffd257', '#fff4b8', '#ffffff'], yeo: ['#8a2a4a', '#dc5479', '#ff96ae', '#ffe6ea'], kan: ['#26304e', '#6a86cc', '#ffbe86', '#ffffff'], pen: ['#b86410', '#ffb52e', '#ffe08a', '#ffffff'], grass: ['#2f6a2a', '#5aa83a', '#a8e060', '#f2ffcc'], hare: ['#7a1f5a', '#e0508a', '#ffb0c8', '#fff2f6'], sor: ['#20368a', '#3f86e8', '#8fd0ff', '#ffffff'], rirp: ['#3f4aa8', '#8492f5', '#cfe4ff', '#ffffff'], har: ['#8a5a1a', '#e0a84a', '#ffe7b8', '#ffffff'], jel: ['#4a4ac0', '#8a90ff', '#dcdfff', '#ffffff'], mou: ['#8a6a3a', '#e3c07a', '#fff0c8', '#ffffff'], vine: ['#1f3a22', '#3f7a3a', '#8fc05a', '#ff5a78'], tox: ['#1f5a2a', '#4fc04a', '#b8ff70', '#f4ffd8'], cash: ['#8a4a10', '#ffb52e', '#ffe27a', '#fffbe0'], coinn: ['#4a2408', '#ffc933', '#ffe98a', '#fffbe0'], calm: ['#2a7a5a', '#7fe0a8', '#d8ffe8', '#ffffff'],
};
/** 캐릭터마다의 이펙트 색 */
export const CP = { gaho: 'sword', gekos: 'laser', bia: 'honey', heiyo: 'nam', temur: 'void', mikaelin: 'pink', mikaela: 'holy', tesmer: 'blue', haesoo: 'sea', anna: 'tox', omae: 'wine', hazel: 'rose', bongsik: 'cash', qupi: 'pink', cecilia: 'ice', ihyeong: 'violet', haetnyang: 'orange', nezumi: 'mou', songpan: 'wood', gangja: 'ink', luciel: 'dark', shopshop: 'heal', sora: 'sor', myoyeon: 'hare', harua: 'har', kano: 'kan', haeparin: 'jel', rir: 'rirp', pakkang: 'pen', reuni: 'grass', yeool: 'yeo', gobong: 'gold' };
/** 도감에 적는 말: 이 게임에서 실제로 하는 일 */
export const FOES = {
  sikppang: '가장 먼저 우르르 몰려온다. 약하지만 한꺼번에 오면 길이 꽉 찬다.', sibong: '걷다가 갑자기 훅 뛰어나간다. 길 위에서 막으면 멈춘다.', bongsin: '튼튼하고 묵직하다. 가끔 힘껏 달려 나간다.', neugeu: '드물게 한두 마리만 온다. 체력이 아주 많고 주먹이 세다.', josu: '발이 빨라서 빈틈을 금세 파고든다.', akbo: '느릿느릿 노래하며 걸어온다. 모여 있을 때 잡기 좋다.', mikki: '깡충깡충 아주 빠르다. 느려지게 하면 한결 쉽다.', ilbeol: '날아서 길 위 봉멤을 그냥 지나친다. 빠르지만 약하다.',
  kiwi: '느리지만 껍데기가 단단하다. 센 한 방으로 노리자.', ppanyang: '빠르기도 체력도 고르다. 여럿이 뭉쳐 온다.', sodung: '머리에 푸른 불을 켜고 성큼성큼 걸어온다. 튼튼한 편이라 길 위에서 붙잡아 두고 잡으면 좋다.', multteok: '미끄러지며 갈수록 빨라진다. 앞쪽에서 잡아야 한다.', rijel: '날개를 파닥이며 빠르게 지나간다.', haepari: '둥실둥실 느리게 떠온다. 떠 있는 적 가운데 가장 튼튼하다.', nalgae: '떠 있는 적 가운데 가장 빠르다. 눈 깜짝할 사이에 지나간다.',
};
