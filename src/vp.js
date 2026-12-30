// 화면은 1920×1080 하나로 짠다(도트 960×540 을 2배). 창이 다르면 비율을 지킨 채 줄이거나 키운다.
export const DW = 960, DH = 540, VP = { x: 0, y: 0, w: 1920, h: 1080 };
export function fitVP() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080), w = Math.round(1920 * s), h = Math.round(1080 * s); Object.assign(VP, { x: Math.round((innerWidth - w) / 2), y: Math.round((innerHeight - h) / 2), w, h });
  for (const id of ['cv', 'ui']) { const e = document.getElementById(id); if (e) Object.assign(e.style, { left: VP.x + 'px', top: VP.y + 'px', width: w + 'px', height: h + 'px' }); } return VP;
}
