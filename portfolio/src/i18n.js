// Chinese / English switch. The choice is remembered in this browser only.
let lang = "zh";
try {
  const saved = localStorage.getItem("idunno-lang");
  if (saved === "en" || saved === "zh") lang = saved;
} catch {}
const listeners = new Set();
export const getLang = () => lang;
export const onLang = (fn) => listeners.add(fn);
export const t = (zh, en) => (lang === "en" ? en : zh);
// Picks the English field of a record when English is on and one exists.
export const pick = (obj, key) =>
  lang === "en" && obj?.en && obj.en[key] != null ? obj.en[key] : obj?.[key];
export function setLang(next) {
  lang = next === "en" ? "en" : "zh";
  try { localStorage.setItem("idunno-lang", lang); } catch {}
  document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
  applyStatic();
  listeners.forEach((fn) => fn(lang));
}
const dict = {
  loading: ["正在抵達你的好奇心小島…", "Arriving at the reading island…"],
  forest: ["森嶼", "Forest"],
  desert: ["沙洲", "Dunes"],
  ocean: ["淺海", "Shallows"],
  dragB: ["拖動環顧", "Drag to look"],
  dragS: ["360° 看看這座小島", "Spin the island 360°"],
  walkB: ["點選行走", "Tap to walk"],
  walkS: ["走近微光，發現我的故事", "Walk to a glow to open a shelf"],
  explore: ["出發，去逛逛", "Start exploring"],
  note: ["也可以使用 WASD / 方向鍵自由行走", "You can also walk with WASD or the arrow keys"],
  continue: ["繼續逛小島", "Keep exploring"],
  overview: ["全島視角", "Whole island"],
  here: ["你在這裡", "You are here"],
  explored: ["書區探索", "shelves visited"],
  status: ["點選地面，自由探索", "Tap the ground to explore"],
  helpT: ["小島漫遊指南", "Island guide"],
  helpI: ["不必按順序，也沒有規定路線。<br />找到微光，就能找到一個故事。", "No set order, no fixed route.<br />Find a glow and you find a story."],
  h1t: ["環顧小島", "Look around"],
  h1d: ["滑鼠按住拖動 / 單指拖動，360° 旋轉；視角俯仰有邊界。", "Drag with the mouse or one finger to spin 360°."],
  h2t: ["靠近風景", "Zoom in"],
  h2d: ["滾輪 / 雙指捏合縮放，始終停留在舒適的觀看範圍。", "Scroll or pinch to zoom, always within a comfortable range."],
  h3t: ["自由行走", "Walk freely"],
  h3d: ["點選地面，或使用 WASD / 方向鍵。手機可按住左下方向按鈕。", "Tap the ground or use WASD and the arrow keys. On a phone, hold the arrows at the bottom left."],
  h4t: ["發現故事", "Find the stories"],
  h4d: ["走進發光圓點會開啟書區。點選分類或地圖示記，也會帶你走過去。", "Step into a glowing circle to open a shelf. Tap a shelf name or a map dot to walk there."],
  h5t: ["切換世界", "Change the scenery"],
  h5d: ["森嶼、沙洲、淺海擁有不同風景，書區故事和你的位置保持不變。", "Forest, Dunes and Shallows change the scenery; the shelves and your place stay the same."],
  helpF: ["湖泊和岸邊會擋住腳步，不會掉出小島。<br />按 Esc 可關閉詳情或指南。", "The lake and the shore stop you, so you never fall off.<br />Press Esc to close a panel or this guide."],
  helpDone: ["知道了，出發", "Got it, let's go"],
  fbT: ["這座小島需要 WebGL 支援", "This island needs WebGL"],
  fbD: ["仍可透過下方分類閱讀內容。換用支援 WebGL 的瀏覽器即可自由漫遊。", "You can still read every shelf from the list below. Use a browser with WebGL to walk the island."],
};
export function applyStatic() {
  const i = lang === "en" ? 1 : 0;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const d = dict[el.dataset.i18n];
    if (d) el.textContent = d[i];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const d = dict[el.dataset.i18nHtml];
    if (d) el.innerHTML = d[i];
  });
  const b = document.getElementById("lang");
  if (b) {
    b.textContent = lang === "en" ? "中" : "EN";
    b.setAttribute("aria-label", lang === "en" ? "切換成中文" : "Switch to English");
  }
}
