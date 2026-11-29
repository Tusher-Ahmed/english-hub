// Spoken drill runner: one drill at a time, speech-checked, with spaced repetition.
import { DRILL_TYPES } from "./data/rules.js";
import { esc, el, toast, setActive, scoreClass, WAVE } from "./ui.js";
import { speak, listenTurn, micErrorMessage, support } from "./speech.js";
import { compareSentence, normalizeWords } from "./scoring.js";
import { recordDrill, logActivity } from "./storage.js";
import { confetti, shake, pop, countAll } from "./motion.js";

const LISTENABLE = new Set(["pron", "repeat", "respond"]);

function wordCount(s) {
  return normalizeWords(s).length;
}

/** Decide whether a spoken attempt is correct. Returns { ok, best, answer, score }. */
export function checkAttempt(drill, said) {
  const longestAnswer = Math.max(...drill.a.map(wordCount));
  const open = drill.t === "respond" && longestAnswer > 6;
  const loose = drill.t === "pron" || drill.t === "repeat";
  // Exact drills: every answer word said, and no wrong extra words (catches “I am agree”, “more bigger”).
  const exactOk = (r) => r.missed.length === 0 && r.extraWords.length === 0;
  let best = null, answer = drill.a[0];
  for (const a of drill.a) {
    const r = compareSentence(a, said);
    const better = !best || (!loose && !open && exactOk(r) && !exactOk(best)) || (exactOk(r) === exactOk(best) && r.score > best.score);
    if (better) { best = r; answer = a; }
  }
  let ok;
  if (loose) ok = best.score >= 80;
  else if (open) ok = wordCount(said) >= 4 || best.score >= 60;
  else ok = exactOk(best);
  return { ok, best, answer, score: best.score };
}

/**
 * Run a drill session inside container.
 * opts: { title, onFinish(summary), track = true, logTitle }
 */
export function runDrills(container, drills, opts = {}) {
  const track = opts.track !== false;
  let index = 0;
  let combo = 0;
  let turn = null;
  let destroyed = false;
  const results = []; // { drill, ok, said }
  const startedAt = Date.now();

  container.innerHTML = `
    <div class="drill-runner">
      <div class="drill-top">
        <div class="drill-progress"><div></div></div>
        <span class="drill-count"></span>
        <span class="drill-combo" title="Correct in a row"></span>
      </div>
      <div class="drill-stage"></div>
    </div>`;
  const stage = container.querySelector(".drill-stage");
  const progressBar = container.querySelector(".drill-progress > div");
  const countEl = container.querySelector(".drill-count");
  const comboEl = container.querySelector(".drill-combo");

  function updateTop() {
    progressBar.style.width = `${(index / drills.length) * 100}%`;
    countEl.textContent = `${Math.min(index + 1, drills.length)} / ${drills.length}`;
    comboEl.innerHTML = combo >= 2 ? `🔥 ${combo} in a row` : "";
    if (combo >= 2) pop(comboEl);
  }

  function show() {
    if (destroyed) return;
    if (index >= drills.length) return finish();
    updateTop();
    const d = drills[index];
    let attempts = 0;
    let lastOk = false;
    let lastSaid = "";
    let recorded = false;

    const card = el(`
      <div class="drill-card">
        <div class="drill-meta">
          <span class="pill">${esc(DRILL_TYPES[d.t] || "Say it")}</span>
          ${d.ruleTitle ? `<span class="muted small">${esc(d.ruleTitle)}</span>` : ""}
        </div>
        <div class="drill-prompt">${esc(d.p)}</div>
        ${d.h ? `<button class="btn ghost small" data-act="hint">💡 Hint</button><div class="drill-hint hidden">${esc(d.h)}</div>` : ""}
        <div class="drill-actions">
          ${LISTENABLE.has(d.t) ? `<button class="btn icon" data-act="listen" title="Listen">🔊</button>` : ""}
          <button class="mic-big" data-act="mic" title="Speak your answer">🎤</button>
          <div class="drill-live muted">${support.stt ? "Tap the mic and say the whole sentence." : esc(micErrorMessage("unsupported"))}</div>
        </div>
        <form class="drill-type">
          <input placeholder="…or type your answer" autocomplete="off" />
          <button class="btn small" type="submit">Check</button>
          <button class="btn ghost small" type="button" data-act="reveal">Show answer</button>
        </form>
        <div class="drill-result"></div>
      </div>`);
    stage.innerHTML = "";
    stage.appendChild(card);

    const mic = card.querySelector('[data-act="mic"]');
    const live = card.querySelector(".drill-live");
    const result = card.querySelector(".drill-result");

    function record(ok) {
      if (recorded) return;
      recorded = true;
      if (track && !d.ai) recordDrill(d.id, ok);
    }

    function evaluate(said) {
      attempts++;
      lastSaid = said;
      const { ok, best, answer } = checkAttempt(d, said);
      lastOk = ok;
      const others = d.a.filter((a) => a !== answer);
      result.innerHTML = `
        <div class="drill-verdict ${ok ? "ok" : "no"}">
          <span class="verdict-icon">${ok ? "✓" : "✗"}</span>
          <div>
            <b>${ok ? ["Correct!", "Perfect!", "Nice one!", "Exactly right!"][Math.floor(Math.random() * 4)] : "Not quite – compare:"}</b>
            <div class="heard">You said: “${esc(said)}”</div>
          </div>
        </div>
        <div class="drill-answer">
          <span class="muted small">${d.t === "respond" && !ok ? "Example answer" : ok ? "Model answer" : "Correct answer"}:</span>
          <div class="word-diff">${best.words.map((w, i) => `<span class="${ok || w.ok ? "w-ok" : "w-miss"}" style="--i:${Math.min(i, 14)}">${esc(w.text)}</span>`).join(" ")}
            <button class="btn icon small" data-say="${esc(answer)}" title="Listen">🔊</button></div>
          ${others.length ? `<div class="muted small">Also correct: ${others.map(esc).join(" · ")}</div>` : ""}
        </div>
        <div class="row">
          ${ok ? "" : `<button class="btn" data-act="retry">🔁 Try again</button><button class="btn ghost small" data-act="override" title="Speech recognition can mishear – use this if you really said it right">I said it right ✓</button>`}
          <button class="btn primary" data-act="next">${index + 1 < drills.length ? "Next ➜" : "Finish 🏁"}</button>
        </div>`;
      result.querySelector("[data-say]").addEventListener("click", (e) => speak(e.currentTarget.dataset.say));
      if (ok) {
        if (attempts === 1) { combo++; record(true); }
        pop(result.querySelector(".verdict-icon"));
        if (combo > 0 && combo % 5 === 0) confetti(result.querySelector(".verdict-icon"), { count: 50 });
        card.classList.add("is-correct");
        speak(answer);
      } else {
        combo = 0;
        record(false);
        shake(result.querySelector(".drill-verdict"));
      }
      updateTop();
      result.querySelector('[data-act="next"]').focus({ preventScroll: true });
    }

    function listen() {
      if (turn) return turn.stop();
      turn = listenTurn({
        autoStop: true,
        silenceMs: 1700,
        onStart: () => {
          mic.className = "mic-big listening";
          mic.textContent = "⏹";
          live.innerHTML = `${WAVE} <span class="muted">Listening…</span>`;
        },
        onUpdate: (final, interim) => (live.innerHTML = `${WAVE} ${esc(final)} <i class="muted">${esc(interim)}</i>`),
        onDone: ({ text, error }) => {
          turn = null;
          mic.className = "mic-big";
          mic.textContent = "🎤";
          if (destroyed) return;
          if (!text.trim()) {
            live.innerHTML = `<span class="warn">${esc(micErrorMessage(error || "no-speech"))}</span>`;
            shake(live);
            return;
          }
          live.textContent = "";
          evaluate(text);
        },
      });
      setActive(turn);
    }

    card.addEventListener("click", (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (!act) return;
      if (act === "mic") listen();
      if (act === "listen") speak(d.p);
      if (act === "hint") card.querySelector(".drill-hint").classList.toggle("hidden");
      if (act === "retry") { result.innerHTML = ""; card.classList.remove("is-correct"); listen(); }
      if (act === "reveal") {
        attempts++;
        combo = 0;
        record(false);
        lastOk = false;
        result.innerHTML = `
          <div class="drill-answer">
            <span class="muted small">Answer:</span>
            <div class="word-diff">${esc(d.a[0])} <button class="btn icon small" data-say="${esc(d.a[0])}">🔊</button></div>
            ${d.a.length > 1 ? `<div class="muted small">Also correct: ${d.a.slice(1).map(esc).join(" · ")}</div>` : ""}
            <p class="muted small">Now say it out loud – tap the mic.</p>
          </div>
          <div class="row"><button class="btn primary" data-act="next">${index + 1 < drills.length ? "Next ➜" : "Finish 🏁"}</button></div>`;
        result.querySelector("[data-say]").addEventListener("click", (ev) => speak(ev.currentTarget.dataset.say));
        speak(d.a[0]);
        updateTop();
      }
      if (act === "override") {
        lastOk = true;
        if (recorded && track && !d.ai) recordDrill(d.id, true);
        toast("Marked as correct ✓");
        next();
      }
      if (act === "next") next();
    });

    card.querySelector(".drill-type").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = e.currentTarget.querySelector("input");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      evaluate(text);
    });

    function next() {
      turn?.cancel();
      turn = null;
      results.push({ drill: d, ok: lastOk, said: lastSaid });
      index++;
      card.classList.add("leaving");
      setTimeout(show, 160);
    }
  }

  function finish() {
    progressBar.style.width = "100%";
    countEl.textContent = `${drills.length} / ${drills.length}`;
    const right = results.filter((r) => r.ok).length;
    const pct = drills.length ? Math.round((right / drills.length) * 100) : 0;
    const missed = results.filter((r) => !r.ok);
    const seconds = (Date.now() - startedAt) / 1000;
    logActivity({ type: "drills", title: opts.logTitle || opts.title || "Practice drills", score: pct, seconds, xp: 5 + right * 2, detail: `${right}/${drills.length} correct` });

    stage.innerHTML = `
      <div class="drill-card drill-summary">
        <h3>🏁 Session complete</h3>
        <div class="summary-score score ${scoreClass(pct)}"><span data-count="${pct}" data-suffix="%">0%</span></div>
        <p><b>${right}</b> of ${drills.length} correct</p>
        ${missed.length ? `
          <h4>Review these</h4>
          <div class="review-list">
            ${missed.map((r) => `
              <div class="corr">
                <div class="muted small">${esc(r.drill.p)}</div>
                <div><b>${esc(r.drill.a[0])}</b> <button class="btn icon small" data-say="${esc(r.drill.a[0])}">🔊</button></div>
              </div>`).join("")}
          </div>` : `<p>Flawless! 🌟</p>`}
        <div class="row center">
          ${missed.length ? `<button class="btn primary" data-act="missed">🔁 Practise the ${missed.length} I missed</button>` : ""}
          <button class="btn" data-act="again">Another round</button>
        </div>
      </div>`;
    countAll(stage);
    if (pct >= 80) confetti(stage.querySelector(".summary-score"), { count: 90 });
    stage.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => speak(b.dataset.say)));
    stage.querySelector('[data-act="missed"]')?.addEventListener("click", () => {
      runDrills(container, missed.map((r) => r.drill), opts);
    });
    stage.querySelector('[data-act="again"]').addEventListener("click", () => {
      if (opts.onAgain) opts.onAgain();
      else runDrills(container, drills, opts);
    });
    opts.onFinish?.({ right, total: drills.length, pct });
  }

  show();

  return () => {
    destroyed = true;
    turn?.cancel();
  };
}
