// 무인 WWE룸의 링: 크기와, 전투에서 봉멤 앞에 그리는 앞쪽 로프 · 기둥. 장면(scenes.js)과 그림(wwe.js)이 함께 쓰므로 다른 그림 파일을 불러오지 않는다.
const K = '#1d1730', N = ['#18213f', '#222e55', '#2d3c6c', '#3d5088', '#5a70ae']; // 로비(lobby.js)와 같은 남색
/** 링 매트: 왼쪽, 위, 오른쪽, 아래. 아래로 앞치마가 이어진다 */
export const RING = { x0: 157, y0: 131, x1: 553, y1: 264, foot: 300 };
export const WT = ['#ffffff', '#dfe4ee', '#9aa3b8'];
/** 모서리 기둥 조각 목록 [x, y, w, h, 색]. (x, y) 는 기둥 밑 가운데 */
export const post = (x, y, d, h = 37) => [[x - 6, y - h, 13, h + 1, K], [x - 5, y - h + 1, 11, h - 1, N[1]], [x - 5, y - h + 1, 3, h - 1, N[3]], [x + 4, y - h + 1, 2, h - 1, N[0]], [x - 5, y - h + 1, 11, 2, N[4]], ...[26, 16, 6].flatMap(o => [[x + (d > 0 ? 6 : -13), y - o - 4, 8, 7, K], [x + (d > 0 ? 6 : -12), y - o - 3, 7, 5, N[2]], [x + (d > 0 ? 6 : -12), y - o - 3, 7, 1, N[4]]])];
/** 가로 로프 셋. 흰 매트 위에서도 줄로 보이게 위아래에 테두리를 두른다 */
export const ropes = y => [26, 16, 6].flatMap(o => [[RING.x0 + 12, y - o - 2, RING.x1 - RING.x0 - 24, 4, '#525c86'], [RING.x0 + 12, y - o - 2, RING.x1 - RING.x0 - 24, 1, '#939cba'], [RING.x0 + 12, y - o - 1, RING.x1 - RING.x0 - 24, 1, WT[0]], [RING.x0 + 12, y - o, RING.x1 - RING.x0 - 24, 1, WT[1]]]);
/** 앞쪽 로프와 기둥: 전투에서는 링 안의 봉멤 다리 앞에 온다 */
export const FORE = [...ropes(RING.y1 + 2), ...post(RING.x0 + 1, RING.y1 + 4, 1), ...post(RING.x1 - 2, RING.y1 + 4, -1)];
