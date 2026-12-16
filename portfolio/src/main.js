import "./style.css";
import "./exhibits.css";
import "./idunno.css";
import { mountShelf } from "./bookshelf.jsx";
import { categories, themes, profile } from "./content.js";
import { escapeHTML } from "./schema.js";
import { createIsland } from "./island.js";
import { t, pick, getLang, setLang, onLang, applyStatic } from "./i18n.js";
import { ForestAudio } from "./audio.js";
const $ = (id) => document.getElementById(id),
  visited = new Set(),
  audio = new ForestAudio();
let island,
  active = -1,
  started = false,
  toastTimer,
  webglFailed = false;
function renderProfile() {
  const title = pick(profile, "title");
  document.title = `${title} · ${t("書評作品集", "Book reviews")}`;
  const brand = document.querySelector('.brand > span:last-child');
  if (brand) brand.innerHTML = `${escapeHTML(title)}<small>${escapeHTML(profile.subtitle || '')}</small>`;
  document.querySelector('.welcome h1').innerHTML = `${t("歡迎來到", "Welcome to")}<br /><span>${escapeHTML(title)}<span class="title-dot">${t("。", ".")}</span></span>`;
  document.querySelector('.welcome-story').textContent = pick(profile, "intro") || "";
  document.querySelector('meta[name="description"]').content = pick(profile, "intro") || title;
  $("world").setAttribute('aria-label', t(`${title}三維場景`, `${title} 3D island`));
}
renderProfile();
$("camp-total").textContent = String(categories.length).padStart(2,'0');
$("channel").hidden = !profile.links.length;
if(profile.links.length) $("channel").textContent = `${profile.links[0].label} ↗`;
categories.forEach((c, i) => {
  const label = document.createElement("button");
  label.className = "camp-label";
  label.dataset.camp = i;
  label.dataset.role = "label";
  $("camp-labels").append(label);
  const nav = document.createElement("button");
  nav.dataset.camp = i;
  nav.dataset.role = "nav";
  $("category-nav").append(nav);
  const dot = document.createElement("button");
  dot.className = "map-site";
  dot.dataset.camp = i;
  dot.style.left = `${50 + (c.arrival[0] / 28) * 100}%`;
  dot.style.top = `${50 + (c.arrival[1] / 28) * 100}%`;
  dot.dataset.role = "dot";
  $("map-sites").append(dot);
});
function renderCamps() {
  document.querySelectorAll("[data-role][data-camp]").forEach((el) => {
    const c = categories[Number(el.dataset.camp)];
    const name = escapeHTML(pick(c, "name")), short = escapeHTML(pick(c, "short"));
    if (el.dataset.role === "label") {
      el.setAttribute("aria-label", t(`走向${name}`, `Walk to ${name}`));
      el.innerHTML = `<span>${c.number}</span>${short}<i></i>`;
    } else if (el.dataset.role === "nav") {
      el.innerHTML = `<span>${c.number}</span><b class="nav-full">${name}</b><b class="nav-short">${short}</b>`;
      el.setAttribute("aria-label", t(`前往${name}`, `Go to ${name}`));
    } else el.setAttribute("aria-label", t(`地圖：${name}`, `Map: ${name}`));
  });
}
renderCamps();
const boundaryText = {
  "這裡暫時走不過去，試試旁邊的空地。": "You can't get through here. Try the open ground nearby.",
  "小島之外是海，沿岸探索就好。": "Beyond the island is sea. Explore along the shore.",
};
function toast(text) {
  if (getLang() === "en") text = boundaryText[text] || text;
  clearTimeout(toastTimer);
  $("toast").textContent = text;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 3600);
}
function begin() {
  started = true;
  document.body.classList.add("exploring");
  $("welcome").setAttribute("inert", "");
  $("walk-status").textContent = t("點選地面行走 · 拖動環顧 · 走近微光發現故事", "Tap to walk · drag to look · walk to a glow");
}
function closeWork() {
  active = -1;
  $("work").hidden = true;
  document.body.classList.remove("panel-open");
  document
    .querySelectorAll("#category-nav button")
    .forEach((b) => b.classList.remove("active"));
}
function openWork(i) {
  const c = categories[i];
  begin();
  active = i;
  visited.add(i);
  $("work").hidden = false;
  document.body.classList.add("panel-open");
  $("panel-number").textContent = c.number;
  $("panel-english").textContent = c.english;
  $("panel-category").textContent = `FIELD NOTES / ${c.number}`;
  $("work-title").textContent = pick(c, "name");
  $("work-intro").textContent = pick(c, "intro");
  $("work-description").textContent = pick(c, "description");
  mountShelf($("work-sections"), c.id);
  $("work").scrollTop = 0;
  $("visited-count").textContent = String(visited.size).padStart(2, "0");
  document.querySelectorAll("[data-camp]").forEach((b) => {
    const idx = Number(b.dataset.camp);
    b.classList.toggle("visited", visited.has(idx));
    b.classList.toggle("active", idx === i);
  });
  $("walk-status").textContent = `${t("已抵達", "Arrived")} · ${pick(c, "short")}`;
}
function navigate(i) {
  begin();
  closeWork();
  if (webglFailed) {
    openWork(i);
    return;
  }
  island?.travelTo(i);
  $("walk-status").textContent = `${t("正在走向", "Walking to")} · ${pick(categories[i], "short")}`;
}
document
  .querySelectorAll("[data-camp]")
  .forEach((b) =>
    b.addEventListener("click", () => navigate(Number(b.dataset.camp))),
  );
$("explore").addEventListener("click", begin);
$("close-work").addEventListener("click", closeWork);
$("continue").addEventListener("click", closeWork);
$("overview").addEventListener("click", () => {
  closeWork();
  island?.overview();
  $("walk-status").textContent = t(`全島視角 · ${categories.length} 個書區，隨心出發`, `Whole island · ${categories.length} shelves, start anywhere`);
});
$("home").addEventListener("click", () => {
  closeWork();
  island?.stop();
  island?.overview();
  started = false;
  document.body.classList.remove("exploring");
  $("welcome").removeAttribute("inert");
});
$("channel").addEventListener("click", () => { const link = profile.links[0]; if(link) window.open(link.url,"_blank","noopener,noreferrer"); });
const help = $("help-dialog");
$("help").addEventListener("click", () => {
  island?.stop();
  help.showModal();
});
$("close-help").addEventListener("click", () => help.close());
$("help-done").addEventListener("click", () => help.close());
help.addEventListener("click", (e) => {
  if (e.target === help) {
    const r = help.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      help.close();
  }
});
// Capture phase: check before the book dialog handles Escape and closes itself,
// so one Escape closes only the dialog, not the panel behind it.
window.addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape" && !document.querySelector("dialog[open]")) closeWork();
  },
  true,
);
document.querySelectorAll(".theme-picker button").forEach((b) =>
  b.addEventListener("click", () => {
    const id = b.dataset.theme;
    document.body.dataset.theme = id;
    document.documentElement.style.setProperty("--accent", themes[id].accent);
    document
      .querySelectorAll(".theme-picker button")
      .forEach((btn) => btn.setAttribute("aria-pressed", String(btn === b)));
    $("theme-english").textContent = themes[id].english;
    $("theme-caption").textContent = pick(themes[id], "caption");
    const art = $("panel-art");
    const drawings = {
      forest:
        '<path d="m38 98 74-75 76 75H38Zm74-75v75m0-47-30 47m30-47 28 47M27 99h178"/><circle cx="184" cy="30" r="12"/>',
      desert:
        '<path d="M8 94q45-44 90-5t130-9M7 110q80-43 146-5M121 81V31m0 20q-19 0-19-18m19 7q17 0 17-17"/><circle cx="190" cy="31" r="17"/>',
      ocean:
        '<path d="M12 84q18-12 36 0t36 0t36 0t36 0t36 0t36 0M12 104q18-12 36 0t36 0t36 0t36 0t36 0t36 0M91 65l20-17-20-17q49-24 72 17-23 39-72 17Z"/><circle cx="147" cy="45" r="2"/><circle cx="187" cy="22" r="5"/>',
    };
    art.innerHTML = `<g stroke="currentColor" stroke-width="1.5" fill="none">${drawings[id]}</g>`;
    island?.setTheme(id);
    audio.setNight(id === "ocean");
  }),
);
$("sound").addEventListener("click", async () => {
  try {
    const enabled = await audio.toggle();
    $("sound").setAttribute("aria-pressed", String(enabled));
    $("sound").setAttribute(
      "aria-label",
      enabled ? t("關閉環境音", "Turn sound off") : t("開啟環境音", "Turn sound on"),
    );
    $("sound-waves").setAttribute(
      "d",
      enabled ? "M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14" : "m16 9 5 6m0-6-5 6",
    );
  } catch {
    toast(t("當前瀏覽器暫時無法播放環境音。", "This browser can't play the ambient sound right now."));
  }
});
document.addEventListener("visibilitychange", () => {
  if (audio.context) {
    if (document.hidden) audio.context.suspend();
    else if (audio.enabled) audio.context.resume();
  }
});
document.querySelectorAll(".touch-pad button").forEach((b) => {
  const [x, z] = b.dataset.dir.split(",").map(Number);
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    begin();
    island?.setTouchDirection(x, z);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    b.addEventListener(event, () => island?.setTouchDirection(0, 0));
});
try {
  island = createIsland($("world"), {
    onReady: () => {
      $("loading").classList.add("loaded");
      setTimeout(() => ($("loading").hidden = true), 800);
    },
    onArrive: openWork,
    onLeave: () => {
      if (active >= 0) closeWork();
    },
    onMove: () => {
      begin();
      closeWork();
    },
    onBoundary: toast,
  });
} catch (error) {
  console.error(error);
  webglFailed = true;
  $("loading").hidden = true;
  $("fallback").hidden = false;
  $("camp-labels").hidden = true;
}
applyStatic();
document.documentElement.lang = getLang() === "en" ? "en" : "zh-Hant";
$("lang").addEventListener("click", () => setLang(getLang() === "en" ? "zh" : "en"));
onLang(() => {
  renderProfile();
  renderCamps();
  const theme = document.body.dataset.theme || "forest";
  $("theme-caption").textContent = pick(themes[theme], "caption");
  $("walk-status").textContent = t("點選地面行走 · 拖動環顧 · 走近微光發現故事", "Tap to walk · drag to look · walk to a glow");
  if (active >= 0) openWork(active);
});
