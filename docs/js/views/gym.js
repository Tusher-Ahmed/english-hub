// Practice Gym: unlimited mixed spoken drills with spaced repetition.
import { RULES, RULE_GROUPS, ALL_DRILLS } from "../data/rules.js";
import { esc, ai, postJSON, toast } from "../ui.js";
import { drillStats, pickDrills, getState, getSettings } from "../storage.js";
import { runDrills } from "../drills.js";

const KEY = "gym-groups";

export default function gymView(root, params, query = {}) {
  let cleanupRunner = null;
  let selected = new Set(RULE_GROUPS.map((g) => g.id));
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (Array.isArray(saved) && saved.length) selected = new Set(saved);
  } catch { /* ignore */ }
  let size = 10;

  const st = drillStats(ALL_DRILLS.map((d) => d.id));
  const weak = ALL_DRILLS.filter((d) => {
    const s = getState().drills[d.id];
    return s && s.box === 0;
  });

  root.innerHTML = `
    <h1>🏋️ Practice Gym</h1>
    <p class="lead">Short, fast speaking drills from every rule. Anything you get wrong comes back sooner; what you know comes back later. Do one round every day.</p>

    <div class="stats-row">
      <div class="stat"><span class="stat-icon">📚</span><b data-count="${st.total}">0</b><span>drills in the bank</span></div>
      <div class="stat"><span class="stat-icon">👀</span><b data-count="${st.seen}">0</b><span>practised</span></div>
      <div class="stat"><span class="stat-icon">🏆</span><b data-count="${st.mastered}">0</b><span>mastered</span></div>
      <div class="stat"><span class="stat-icon">⏰</span><b data-count="${st.due}">0</b><span>due for review</span></div>
    </div>

    <div class="card gym-setup">
      <h3>Choose what to practise</h3>
      <div class="chips" id="groups">
        ${RULE_GROUPS.map((g) => `<button class="chip toggle ${selected.has(g.id) ? "on" : ""}" data-group="${g.id}">${g.icon} ${esc(g.title)}</button>`).join("")}
      </div>
      <div class="row">
        <span class="muted">Round size:</span>
        <div class="seg" id="size">
          ${[10, 20, 30].map((n) => `<button class="${n === size ? "on" : ""}" data-size="${n}">${n}</button>`).join("")}
        </div>
      </div>
      <div class="row">
        <button class="btn primary big" id="go">🎤 Start round</button>
        ${weak.length ? `<button class="btn" id="weak">🎯 My mistakes (${weak.length})</button>` : ""}
        ${ai.enabled ? `<button class="btn" id="aiMix">✨ AI surprise round</button>` : ""}
      </div>
    </div>
    <div id="runner"></div>`;

  const runner = root.querySelector("#runner");

  function start(list, title = "Practice Gym") {
    if (!list.length) return toast("Pick at least one group 🙂");
    cleanupRunner?.();
    root.querySelector(".gym-setup").classList.add("collapsed");
    cleanupRunner = runDrills(runner, list, {
      title,
      logTitle: title,
      onAgain: () => start(pickDrills(pool(), size), title),
    });
    runner.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function pool() {
    const ruleIds = new Set(RULES.filter((r) => selected.has(r.group)).map((r) => r.id));
    return ALL_DRILLS.filter((d) => ruleIds.has(d.ruleId));
  }

  root.querySelector("#groups").addEventListener("click", (e) => {
    const b = e.target.closest("[data-group]");
    if (!b) return;
    const g = b.dataset.group;
    if (selected.has(g)) selected.delete(g);
    else selected.add(g);
    b.classList.toggle("on", selected.has(g));
    try { localStorage.setItem(KEY, JSON.stringify([...selected])); } catch { /* ignore */ }
  });
  root.querySelector("#size").addEventListener("click", (e) => {
    const b = e.target.closest("[data-size]");
    if (!b) return;
    size = Number(b.dataset.size);
    root.querySelectorAll("#size button").forEach((x) => x.classList.toggle("on", x === b));
  });
  root.querySelector("#go").addEventListener("click", () => start(pickDrills(pool(), size)));
  root.querySelector("#weak")?.addEventListener("click", () => start(weak.slice(0, 30), "My mistakes"));
  root.querySelector("#aiMix")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const rules = RULES.filter((r) => selected.has(r.group));
    if (!rules.length) return toast("Pick at least one group 🙂");
    const rule = rules[Math.floor(Math.random() * rules.length)];
    btn.disabled = true;
    btn.textContent = `⏳ Writing drills: ${rule.title}…`;
    try {
      const data = await postJSON("/api/drills", {
        rule: { title: rule.title, summary: rule.summary, points: rule.points, types: [...new Set(rule.drills.map((d) => d.t))] },
        level: getSettings().level || "intermediate",
        count: 10,
      });
      const stamp = Date.now();
      start(data.drills.map((d, i) => ({ t: d.type, p: d.prompt, a: d.answers, h: d.hint, id: `ai-${stamp}-${i}`, ai: true, ruleTitle: `✨ ${rule.title}` })), `AI round: ${rule.title}`);
    } catch (err) {
      toast(err.message, 4000);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ AI surprise round";
    }
  });

  if (query.start) start(pickDrills(pool(), size));

  return () => cleanupRunner?.();
}
