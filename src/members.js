// 고봉과 봉멤 22명(이름·한마디는 bongmem.xyz 그대로), 봉우리 9명(한마디는 아직 없음), 봉멤 사이 23쌍
export const MEM = {
  gobong: { n: '촌장 고봉', s: '고봉', c1: '#7a5530', c2: '#ffe0a8', say: '가자, 고봉리로!' },
  cecilia: { n: '세실리아 라주엘', s: '세실리아', c1: '#2f5fb8', c2: '#bfe4ff', say: '귀족이란 뜻이지~' },
  gekos: { n: '게코스', s: '게코스', c1: '#2f8f4e', c2: '#b6f28c', say: '굳이 해야 되냐?' },
  luciel: { n: '루시엘 크로노스', s: '루시엘', c1: '#6a35d6', c2: '#c9a4ff', say: '금기의 혈통이다.' },
  mikaela: { n: '미카 엘라', s: '미카 엘라', c1: '#3f7fd0', c2: '#ffe9a8', say: '반갑다, 인간.' },
  mikaelin: { n: '미카 엘린', s: '미카 엘린', c1: '#e0506e', c2: '#ffd9de', say: '다들 안녕하세용~!' },
  bia: { n: '비아트리체', s: '비아가', c1: '#f0a800', c2: '#fff08a', say: '위대한 여왕 비아트리체 님이시다!' },
  gangja: { n: '선비 강자', s: '강자', c1: '#4f5a55', c2: '#e9e2cf', say: '이리 느려서 되겠느냐!' },
  haesoo: { n: '선장 배해수', s: '배해수', c1: '#1f6f9c', c2: '#ffd66b', say: '선원 친구들 반갑네,,,' },
  songpan: { n: '송판', s: '송판', c1: '#8d2f2f', c2: '#f2c879', say: '무기징역!' },
  nezumi: { n: '시로 네즈미', s: '네즈미', c1: '#e3a21a', c2: '#ffeeb0', say: '안녕하세요!' },
  anna: { n: '안나', s: '안나', c1: '#3f8f86', c2: '#e8fff6', say: '무서운 사람 아니니까 좋게 봐줘 ㅎㅎ' },
  omae: { n: '오마에', s: '오마에', c1: '#a3283c', c2: '#ffe3b3', say: '하고 싶은 거 다 해보겠습니다' },
  gaho: { n: '신 가호', s: '가호', c1: '#8a4b2a', c2: '#ffd08a', say: '요세하녕안' },
  qupi: { n: '큐피', s: '큐피', c1: '#ee5f9a', c2: '#ffd6e8', say: '부, 부끄러워요…' },
  temur: { n: '테무르', s: '테무르', c1: '#7a2fa8', c2: '#ffb3a0', say: '싫으면 시집가시오' },
  bongsik: { n: '한봉식', s: '봉식', c1: '#3c4a63', c2: '#ffd9a0', say: '다 인연이니까' },
  haetnyang: { n: '햇냥이', s: '햇냥이', c1: '#e8883a', c2: '#ffe7c2', say: '안냥하세요!' },
  hazel: { n: '헤이즐', s: '헤이즐', c1: '#b01f3a', c2: '#ffc2cc', say: '고봉님이너무좋아요' },
  shopshop: { n: '숍숍', s: '숍숍', c1: '#b98a1e', c2: '#fff6d6', say: '불경한 행동은 삼가주시고요~' },
  heiyo: { n: '드 응으루마루 헤이요', s: '헤이요', c1: '#1f1f27', c2: '#ffcf3f', say: '알 필요 없다' },
  tesmer: { n: '러한 테스메르', s: '테스메르', c1: '#2447b5', c2: '#d8e2ff', say: '사건의 냄새가 난다…' },
  ihyeong: { n: '광견 이형', s: '이형', c1: '#8b52c4', c2: '#ecd4ff', say: '밑반찬의 은혜를 갚으러 왔습니다' },
  sora: { n: '소라', s: '소라', c1: '#2a3a9c', c2: '#8fd0ff' }, myoyeon: { n: '묘연', s: '묘연', c1: '#c0486a', c2: '#ffd6cc' }, harua: { n: '하루아', s: '하루아', c1: '#b9803c', c2: '#ffe7b8' },
  kano: { n: '카노', s: '카노', c1: '#3a4256', c2: '#ffb070' }, haeparin: { n: '해파린', s: '해파린', c1: '#6a78d0', c2: '#dcdfff' }, rir: { n: '리르', s: '리르', c1: '#4a4a9a', c2: '#cfe4ff' },
  pakkang: { n: '파깡', s: '파깡', c1: '#c98216', c2: '#ffe08a' }, reuni: { n: '르니', s: '르니', c1: '#5a5c6c', c2: '#f0f0f6' }, yeool: { n: '여올', s: '여올', c1: '#8a1f42', c2: '#ffc6d0' },
};
const BONDS = [
  ['mikaela', 'mikaelin', '천사 자매'], ['songpan', 'bongsik', '판호야'], ['omae', 'anna', '맨 앞자리'],
  ['gaho', 'bia', '충치 빼라'], ['songpan', 'haetnyang', '가족놀이'], ['songpan', 'nezumi', '가족놀이'],
  ['haetnyang', 'nezumi', '고양이와 쥐'], ['luciel', 'shopshop', '폭주 정화'], ['gaho', 'shopshop', '저주 정화'],
  ['tesmer', 'ihyeong', '킁킁'], ['hazel', 'qupi', '사랑해요'], ['gangja', 'cecilia', '명문가'],
  ['haesoo', 'mikaelin', '승선 정찰'], ['temur', 'heiyo', '과거와 미래'], ['gekos', 'heiyo', '지구 밖'],
  ['temur', 'luciel', '어둠의 다과회'], ['bia', 'qupi', '달콤한 거'], ['gekos', 'haetnyang', '생태 관찰'],
  ['haesoo', 'bongsik', '어르신 모임'], ['gangja', 'ihyeong', '훈계와 중재'], ['hazel', 'anna', '보건실 상담'],
  ['cecilia', 'nezumi', '왕족과 귀족'], ['tesmer', 'omae', '품위'],
];
// 합동기 모양: spin 도는 고리 / rain 쏟아짐 / nova 폭발 고리 / heal 치유 고리 / cross 십자 광선 / pull 끌어모아 폭발
const ACT = { '천사 자매': 'cross', '판호야': 'spin', '맨 앞자리': 'nova', '충치 빼라': 'nova', '가족놀이': 'spin', '고양이와 쥐': 'rain', '폭주 정화': 'heal', '저주 정화': 'heal', '킁킁': 'pull', '사랑해요': 'rain', '명문가': 'nova', '승선 정찰': 'cross', '과거와 미래': 'pull', '지구 밖': 'cross', '어둠의 다과회': 'pull', '달콤한 거': 'rain', '생태 관찰': 'rain', '어르신 모임': 'spin', '훈계와 중재': 'nova', '보건실 상담': 'heal', '왕족과 귀족': 'rain', '품위': 'cross' };
const map = new Map(BONDS.flatMap(([a, b, n]) => { const o = { n, k: ACT[n], a, b }; return [[a + b, o], [b + a, o]]; }));
export const bond = (a, b) => map.get(a + b) || null;
export const bondsOf = a => BONDS.filter(b => b[0] === a || b[1] === a).map(b => ({ id: b[0] === a ? b[1] : b[0], n: b[2], k: ACT[b[2]] }));
export const START = ['nezumi', 'songpan', 'luciel', 'gangja'];
