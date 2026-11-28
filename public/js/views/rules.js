// Rules: essential grammar, politeness and pronunciation rules – learn, then drill out loud.
import { RULES, RULE_GROUPS, findRule } from "../data/rules.js";
import { esc, el, ai, phraseCard, postJSON, toast } from "../ui.js";
import { drillStats, getSettings, pickDrills } from "../storage.js";
import { runDrills } from "../drills.js";
import { stagger } from "../motion.js";

const ids = (rule) => rule.drills.map((_, i) => `${rule.id}-${i}`);

export default function rulesView(root, params) {
  const rule = findRule(params[0]);
  if (!rule) return renderList(root);
  return renderRule(root, rule);
}

function renderList(root) {
  const totalDrills = RULES.reduce((a, r) => a + r.drills.length, 0);
  const all = drillStats(RULES.flatMap(ids));
  root.innerHTML = `
    <h1>📘 Essential Rules</h1>
    <p class="lead">The ${RULES.length} rules that matter most when you <b>speak</b>. Each rule: a simple explanation → examples to repeat → common mistakes → spoken drills. ${totalDrills} drills in total${ai.enabled ? ", plus unlimited AI drills" : ""}.</p>
    <div class="card progress-card">
      <div class="progress-line"><div style="width:${(all.mastered / all.total) * 100}%"></div></div>
      <span><b>${all.mastered}</b> of ${all.total} drills mastered</span>
      <a class="btn primary" href="#/gym">🏋️ Mixed practice</a>
    </div>
    ${RULE_GROUPS.map((g) => `
      <h2>${g.icon} ${esc(g.title)}</h2>
      <div class="grid cards">
        ${RULES.filter((r) => r.group === g.id).map((r) => {
          const s = drillStats(ids(r));
          const pct = Math.round((s.mastered / s.total) * 100);
          return `
          <a class="tile rule-tile" href="#/rules/${r.id}">
            <span class="tile-icon">${r.icon}</span>
            <b>${esc(r.title)}</b>
            <span class="muted small">${esc(r.summary)}</span>
            <span class="mini-progress" title="${s.mastered}/${s.total} mastered"><i style="width:${pct}%"></i></span>
            <span class="muted small">${s.seen ? `${s.mastered}/${s.total} mastered${s.due ? ` · ${s.due} due` : ""}` : `${s.total} drills`}</span>
          </a>`;
        }).join("")}
      </div>`).join("")}`;
}

function renderRule(root, rule) {
  const idx = RULES.indexOf(rule);
  const next = RULES[idx + 1];
  const s = drillStats(ids(rule));
  let cleanupRunner = null;

  root.innerHTML = `
    <a href="#/rules" class="btn ghost small">← All rules</a>
    <div class="lesson-head">
      <span class="muted">Rule ${idx + 1} of ${RULES.length}</span>
      <h1>${rule.icon} ${esc(rule.title)}</h1>
      <p class="lead">${esc(rule.summary)}</p>
    </div>

    <section class="step">
      <h2><span class="step-num">1</span> The rule</h2>
      <div class="card"><ul class="tips">${rule.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>
    </section>

    <section class="step">
      <h2><span class="step-num">2</span> Listen & repeat</h2>
      <div class="phrases" id="examples"></div>
    </section>

    <section class="step">
      <h2><span class="step-num">3</span> Common mistakes</h2>
      <p class="muted">Read the mistake, then say the correct version out loud.</p>
      <div class="phrases" id="mistakes"></div>
    </section>

    <section class="step">
      <h2><span class="step-num">4</span> Speak it: drills</h2>
      <p class="muted">${rule.drills.length} drills · ${s.mastered} mastered${s.due ? ` · ${s.due} due for review` : ""}. Say each answer as a full sentence.</p>
      <div class="row">
        <button class="btn primary" id="startDrills">🎤 Start ${rule.drills.length} drills</button>
        ${ai.enabled ? `<button class="btn" id="aiDrills">✨ 8 new AI drills</button>` : ""}
      </div>
      <div id="runner"></div>
    </section>

    ${next ? `<div class="row"><a class="btn" href="#/rules/${next.id}">Next rule: ${esc(next.title)} ➜</a></div>` : ""}`;

  const ex = root.querySelector("#examples");
  rule.examples.forEach((e) => ex.appendChild(phraseCard(e.en, { note: e.note, source: rule.title })));

  const mk = root.querySelector("#mistakes");
  rule.mistakes.forEach((m) => {
    const wrap = el(`<div class="mistake"><div class="mistake-wrong">✗ <s>${esc(m.wrong)}</s></div></div>`);
    if (rule.group === "sounds") {
      // Pronunciation notes (e.g. “workt”) are for reading, not for speech scoring.
      wrap.appendChild(el(`<div class="card mistake-static"><b>✓ ${esc(m.right)}</b><div class="muted small">${esc(m.why)}</div></div>`));
    } else {
      // Mistake rows may contain "A / B" alternatives – practise the first one.
      const right = m.right.split(" / ")[0];
      wrap.appendChild(phraseCard(right, { note: `✓ ${m.right === right ? "" : m.right + " · "}${m.why}`, source: rule.title, compact: true }));
    }
    mk.appendChild(wrap);
  });
  stagger(root);

  const runner = root.querySelector("#runner");
  const drills = rule.drills.map((d, i) => ({ ...d, id: `${rule.id}-${i}`, ruleId: rule.id }));

  function start(list) {
    cleanupRunner?.();
    cleanupRunner = runDrills(runner, list, {
      title: rule.title,
      logTitle: `Rule: ${rule.title}`,
      onAgain: () => start(pickDrills(drills, drills.length)),
    });
    runner.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  root.querySelector("#startDrills").addEventListener("click", () => start(pickDrills(drills, drills.length)));

  root.querySelector("#aiDrills")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = "⏳ Writing new drills…";
    try {
      const data = await postJSON("/api/drills", {
        rule: { title: rule.title, summary: rule.summary, points: rule.points, types: [...new Set(rule.drills.map((d) => d.t))] },
        level: getSettings().level || "intermediate",
        count: 8,
      });
      if (!data.drills?.length) throw new Error("No drills came back – try again.");
      const stamp = Date.now();
      start(data.drills.map((d, i) => ({ t: d.type, p: d.prompt, a: d.answers, h: d.hint, id: `ai-${stamp}-${i}`, ai: true, ruleTitle: "✨ AI drill" })));
    } catch (err) {
      toast(err.message, 4000);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ 8 new AI drills";
    }
  });

  return () => cleanupRunner?.();
}
