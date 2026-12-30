// 글줄에 끼우는 작은 아이콘. 9칸 안팎이라 글자 키와 같고, 전투 도트와 같은 테두리색을 두른다.
const K = '#1b1024', PAL = { w: '#fff6e4', k: K, s: '#c9cfe0', S: '#7d86a6', r: '#e0453a', R: '#a82a30', p: '#ff9a8a', g: '#ffc933', y: '#ffe89a', o: '#c9861f', d: '#8a5433', D: '#c98a4a', b: '#4f8fe8', B: '#a8d4ff', n: '#4fae4a', N: '#9ae07a' };
const SWORD = ['.......ww', '......wws', '.....wws.', '....wws..', 'o..wws...', '.owws....', '..oo.....', '.d.oo....', 'd........'];
export const MINI = {
  heart: ['.rr.rr.', 'rpprrrR', 'rprrrrR', 'rrrrrRR', '.rrrRR.', '..rRR..', '...R...'], fist: SWORD, sword: SWORD,
  clock: ['..ooooo..', '.owwwwwo.', 'owwwkwwwo', 'owwwkwwwo', 'owwwkkkwo', 'owwwwwwwo', 'owwwwwwwo', '.owwwwwo.', '..ooooo..'],
  skull: ['.wwwwwww.', 'wwwwwwwww', 'wkkwwwkkw', 'wkkwwwkkw', 'wwwwkwwww', '.wwwwwww.', '..w.w.w..'],
  coin: ['..gggg..', '.gyyyyo.', 'gyywwyyo', 'gyywggyo', 'gyywggyo', 'gyygggyo', '.gyyyyo.', '..oooo..'],
  flag: ['d.......', 'drrrrr..', 'drprrrr.', 'drrrrrrr', 'drrrrr..', 'dRRR....', 'd.......', 'd.......', 'd.......'],
  danger: ['....g....', '...gyg...', '...gkg...', '..gykyg..', '..gykyg..', '.gyyyyyg.', '.gyykyyg.', 'ggggggggg'],
  check: ['........N', '.......Nn', 'N.....Nn.', 'NN...Nn..', '.NN.Nn...', '..NNn....', '...n.....'],
  cage: ['....s....', '..sssss..', '.s..s..s.', 's.s.s.s.s', 's.s.s.s.s', 's.s.s.s.s', 's.s.s.s.s', 'DDDDDDDDD'],
  shield: ['ssssssss', 'sBBbbbbs', 'sBbbbbbs', 'sBbbbbbs', 'sbbbbbbs', '.sbbbbs.', '..sbbs..', '...ss...'],
  crown: ['g...g...g', 'gg.gyg.gg', 'gygggggyg', 'ggggygggg', 'grggbggrg', 'ooooooooo'],
  chest: ['.DDDDDDD.', 'DdddgdddD', 'dddgygddd', 'ggggggggg', 'DDDDgDDDD', 'DDDDDDDDD', 'ddddddddd'],
  cheer: ['....N....', '...NNn...', 'NNNNNNNnn', '.NNNNNNn.', '..NNNNn..', '.NNNnNnn.', '.Nnn.nnn.', '.n.....n.'],
  team: ['.yy...yy.', '.yy...yy.', 'rrrr.bbbb', 'rrrr.bbbb', 'rRRr.bbbb'],
};
/** 테두리 한 칸을 둘러 13×11 칸에 놓는다 */
export function mini(n) {
  const M = MINI[n], h = M.length, w = M[0].length, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 13; c.height = 11; const X = Math.floor((13 - w) / 2), Y = Math.floor((11 - h) / 2), on = (i, j) => M[j]?.[i] && M[j][i] !== '.';
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const f = on(i, j); if (!f && !on(i - 1, j) && !on(i + 1, j) && !on(i, j - 1) && !on(i, j + 1)) continue; x.fillStyle = f ? PAL[M[j][i]] : K; x.fillRect(X + i, Y + j, 1, 1); } return c;
}
