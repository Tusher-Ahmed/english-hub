// App shell: hash router with page transitions, nav indicator, streak badge, XP feedback, AI status.
import { stopAll, esc, refreshAIMode } from "./ui.js";
import { support } from "./speech.js";
import { getState } from "./storage.js";
import { stagger, countAll, floatXP, moveNavIndicator, reducedMotion, wait } from "./motion.js";
import homeView from "./views/home.js";
import partnerView from "./views/partner.js";
import roleplayView from "./views/roleplay.js";
import { pathView, lessonView } from "./views/path.js";
import topicsView from "./views/topics.js";
import pronunciationView from "./views/pronunciation.js";
import phrasebookView from "./views/phrasebook.js";
import progressView from "./views/progress.js";
import settingsView from "./views/settings.js";
import rulesView from "./views/rules.js";
import gymView from "./views/gym.js";

const ROUTES = {
  "": homeView,
  partner: partnerView,
  roleplay: roleplayView,
  path: pathView,
  lesson: lessonView,
  free: topicsView,
  pronunciation: pronunciationView,
  phrasebook: phrasebookView,
  progress: progressView,
  settings: settingsView,
  rules: rulesView,
  gym: gymView,
};

const NAV_FOR = { lesson: "path" };

const view = document.getElementById("view");
let cleanup = null;
let renderToken = 0;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const parts = pathPart.split("/").filter(Boolean).map(decodeURIComponent);
  const query = Object.fromEntries(new URLSearchParams(queryPart));
  return { name: parts[0] || "", params: parts.slice(1), query };
}

async function render() {
  const token = ++renderToken;
  try { cleanup?.(); } catch (e) { console.error(e); }
  cleanup = null;
  stopAll();

  const { name, params, query } = parseHash();
  const viewFn = ROUTES[name] || homeView;
  const navKey = NAV_FOR[name] || name || "home";
  document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === navKey));
  moveNavIndicator();

  // Exit: quick accelerate-out of the old page (exit shorter than entrance).
  if (view.childElementCount && !reducedMotion()) {
    view.classList.remove("page-enter");
    view.classList.add("page-exit");
    await wait(140);
    if (token !== renderToken) return;
  }

  view.classList.remove("page-exit", "page-enter");
  view.innerHTML = "";
  window.scrollTo(0, 0);
  try {
    const result = viewFn(view, params, query);
    if (typeof result === "function") cleanup = result;
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="card"><h3>Something went wrong</h3><p class="warn">${esc(e.message)}</p><a class="btn" href="#/">Go home</a></div>`;
  }
  void view.offsetWidth;
  view.classList.add("page-enter");
  stagger(view);
  countAll(view);
}

function updateStreak(bump = false) {
  const st = getState();
  const badge = document.getElementById("streakBadge");
  badge.innerHTML = `
    <div class="streak"><span class="flame">🔥</span> <b>${st.streak.count || 0}</b> day${st.streak.count === 1 ? "" : "s"} streak</div>
    <div class="xp-line"><span>⭐ ${st.xp} XP</span><span class="muted">Level ${Math.floor(st.xp / 200) + 1}</span></div>
    <div class="xp-bar"><div style="width:${((st.xp % 200) / 200) * 100}%"></div></div>`;
  if (bump) {
    badge.classList.remove("bump");
    void badge.offsetWidth;
    badge.classList.add("bump");
  }
}

function browserWarning() {
  if (support.stt) return;
  document.getElementById("browserWarning").innerHTML = `
    <div class="banner warn-banner">⚠️ This browser can't recognise speech. Please open <b>http://localhost:3000</b> in <b>Google Chrome</b> or <b>Microsoft Edge</b> to practise speaking.</div>`;
}

async function init() {
  browserWarning();
  updateStreak();
  window.addEventListener("progress-changed", () => updateStreak());
  window.addEventListener("xp-gained", (e) => {
    updateStreak(true);
    const badge = document.getElementById("streakBadge");
    floatXP(e.detail.xp, badge.offsetParent ? badge : null);
  });
  window.addEventListener("resize", moveNavIndicator);
  // With the local server: it may hold the key. On GitHub Pages there is no /api, so this fails
  // and the key saved in Settings (if any) is used directly from the browser.
  let server = null;
  try {
    const res = await fetch("api/status");
    if (res.ok && (res.headers.get("content-type") || "").includes("json")) server = await res.json();
  } catch {
    server = null;
  }
  refreshAIMode(server);
  window.addEventListener("hashchange", render);
  await document.fonts?.ready;
  render();
}

init();
