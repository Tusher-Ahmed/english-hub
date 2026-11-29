// Shared UI helpers and speaking widgets.
import { speak, stopSpeaking, Listener, Recorder, micErrorMessage, support } from "./speech.js";
import { compareSentence, analyzeSpeech } from "./scoring.js";
import { savePhrase, addSpeakingSeconds, getSettings } from "./storage.js";
import { countUp, countAll, confetti, shake, pop, stagger } from "./motion.js";

/** Five bars that follow the live mic level (--mic). */
export const WAVE = `<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>`;

/** Reveal a score: count up, pop, and celebrate great results. */
export function revealScore(scoreEl, score, burstFrom) {
  countUp(scoreEl, score, { suffix: "%", duration: 700 });
  pop(scoreEl);
  if (score >= 90) setTimeout(() => confetti(burstFrom || scoreEl, { count: 40 }), 350);
}

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

let toastTimer;
export function toast(msg, ms = 2600) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

export function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export function scoreClass(score) {
  if (score >= 85) return "good";
  if (score >= 60) return "ok";
  return "bad";
}

export function scoreMessage(score) {
  if (score >= 95) return "Perfect! 🌟";
  if (score >= 85) return "Excellent! 🎉";
  if (score >= 70) return "Good – almost there 👍";
  if (score >= 50) return "Not bad – listen again and retry 🔁";
  return "Keep trying – listen slowly first 🐢";
}

// ---- Global control so only one mic session runs at a time ----
let active = null;
export function stopAll() {
  stopSpeaking();
  if (active) {
    try { active.stop(); } catch { /* ignore */ }
    active = null;
  }
}

/** Register a mic session (anything with stop()) so route changes / other widgets can stop it. */
export function setActive(ctrl) {
  if (active && active !== ctrl) {
    try { active.stop(); } catch { /* ignore */ }
  }
  active = ctrl;
}

// ---- AI status (filled by app.js) ----
// mode: "server" (local Node server has a key) | "browser" (key saved in Settings) | null
export const ai = { enabled: false, model: null, mode: null };

/** Decide how to reach the AI: the local server if it has a key, otherwise a key saved in Settings. */
export function refreshAIMode(serverStatus = ai._server) {
  ai._server = serverStatus;
  const { apiKey, aiModel } = getSettings();
  if (serverStatus?.ai) Object.assign(ai, { enabled: true, mode: "server", model: serverStatus.model });
  else if (apiKey) Object.assign(ai, { enabled: true, mode: "browser", model: aiModel || "claude-opus-5-5" });
  else Object.assign(ai, { enabled: false, mode: null, model: null });
}

export async function postJSON(url, body) {
  if (/^\/?api\//.test(url) && ai.mode === "browser") {
    const { browserAI } = await import("./ai-browser.js");
    const { apiKey, aiModel } = getSettings();
    return browserAI(url.replace(/^\/?api\//, ""), body, { apiKey, model: aiModel });
  }
  // Relative URL so it works under a sub-path too.
  const res = await fetch(url.replace(/^\//, ""), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

/**
 * A sentence the learner listens to and repeats. Scores word-by-word.
 * opts: { note, onScore(score, heard), saveable, compact }
 */
export function phraseCard(target, opts = {}) {
  const card = el(`
    <div class="phrase ${opts.compact ? "compact" : ""}">
      <div class="phrase-main">
        <div class="phrase-text">${esc(target)}</div>
        ${opts.note ? `<div class="phrase-note">${esc(opts.note)}</div>` : ""}
      </div>
      <div class="phrase-actions">
        <button class="btn icon" data-act="listen" title="Listen">🔊</button>
        <button class="btn icon" data-act="slow" title="Listen slowly">🐢</button>
        <button class="btn primary mic" data-act="speak" title="Say it">🎤 Say it</button>
        ${opts.saveable !== false ? `<button class="btn icon ghost" data-act="save" title="Save to phrasebook">⭐</button>` : ""}
      </div>
      <div class="phrase-result"></div>
    </div>`);
  const result = card.querySelector(".phrase-result");
  const micBtn = card.querySelector('[data-act="speak"]');

  card.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    if (act === "listen") speak(target);
    if (act === "slow") speak(target, { slow: true });
    if (act === "save") toast(savePhrase(target, opts.source || "") ? "Saved to your phrasebook ⭐" : "Already in your phrasebook");
    if (act === "speak") {
      if (micBtn.classList.contains("listening")) return active?.stop();
      stopAll();
      const started = Date.now();
      const listener = new Listener({
        continuous: false,
        alternatives: 3,
        onStart: () => {
          micBtn.classList.add("listening");
          micBtn.innerHTML = `${WAVE} Listening…`;
          card.classList.add("is-listening");
          result.innerHTML = `<span class="muted">Speak now…</span>`;
        },
        onUpdate: (final, interim) => {
          result.innerHTML = `<span class="muted">${esc(final)} <i>${esc(interim)}</i></span>`;
        },
        onEnd: ({ text, alternatives, error }) => {
          micBtn.classList.remove("listening");
          micBtn.textContent = "🎤 Say it";
          card.classList.remove("is-listening");
          active = null;
          addSpeakingSeconds((Date.now() - started) / 1000);
          if (!text) {
            result.innerHTML = `<span class="warn">${esc(micErrorMessage(error || "no-speech"))}</span>`;
            shake(card);
            return;
          }
          // Use the best-matching alternative (recognisers often guess wrong between similar phrases).
          const candidates = [text, ...alternatives];
          let best = compareSentence(target, text), heard = text;
          for (const c of candidates) {
            const r = compareSentence(target, c);
            if (r.score > best.score) { best = r; heard = c; }
          }
          result.innerHTML = `
            <div class="score-row">
              <span class="score ${scoreClass(best.score)}">0%</span>
              <span class="score-msg">${scoreMessage(best.score)}</span>
            </div>
            <div class="word-diff">${best.words.map((w, i) => `<span class="${w.ok ? "w-ok" : "w-miss"}" style="--i:${Math.min(i, 14)}">${esc(w.text)}</span>`).join(" ")}</div>
            <div class="heard">I heard: “${esc(heard)}”</div>`;
          card.classList.remove("scored-good", "scored-ok", "scored-bad");
          void card.offsetWidth;
          card.classList.add("scored-" + scoreClass(best.score));
          revealScore(result.querySelector(".score"), best.score, micBtn);
          if (best.score < 50) shake(result.querySelector(".word-diff"));
          opts.onScore?.(best.score, heard);
        },
      });
      active = listener;
      listener.start();
    }
  });
  return card;
}

/**
 * Free speaking box: prompt + optional prep timer + recording + live transcript + analysis + optional AI feedback.
 * opts: { prompt, hint, prepSeconds, targetSeconds, maxSeconds, context, onDone(result) }
 */
export function speakBox(opts) {
  const box = el(`
    <div class="speakbox">
      ${opts.prompt ? `<div class="sb-prompt">${opts.promptHTML || esc(opts.prompt)}</div>` : ""}
      ${opts.hint ? `<div class="sb-hint">💡 ${esc(opts.hint)}</div>` : ""}
      <div class="sb-controls">
        ${opts.prompt ? `<button class="btn icon" data-act="read" title="Hear the question">🔊</button>` : ""}
        ${opts.prepSeconds ? `<button class="btn" data-act="prep">⏱ Prep ${opts.prepSeconds}s</button>` : ""}
        <button class="btn primary mic" data-act="rec">🎤 Start speaking</button>
        <span class="sb-timer">0:00${opts.targetSeconds ? ` / aim ${fmtTime(opts.targetSeconds)}` : ""}</span>
      </div>
      <div class="sb-bar"><div class="sb-bar-fill"></div></div>
      ${opts.prepSeconds ? `<textarea class="sb-notes" rows="2" placeholder="Prep notes (keywords only)…"></textarea>` : ""}
      <div class="sb-transcript muted">Your words will appear here as you speak.</div>
      <div class="sb-analysis"></div>
    </div>`);

  const recBtn = box.querySelector('[data-act="rec"]');
  const timerEl = box.querySelector(".sb-timer");
  const bar = box.querySelector(".sb-bar-fill");
  const transcriptEl = box.querySelector(".sb-transcript");
  const analysisEl = box.querySelector(".sb-analysis");
  let timer = null, prepTimer = null, startedAt = 0, recorder = null, listener = null;

  const target = opts.targetSeconds || 0;
  const max = opts.maxSeconds || 0;

  function tick() {
    const s = (Date.now() - startedAt) / 1000;
    timerEl.textContent = fmtTime(s) + (target ? ` / aim ${fmtTime(target)}` : "");
    if (target) bar.style.width = Math.min(100, (s / target) * 100) + "%";
    if (target && s >= target) bar.classList.add("done");
    if (max && s >= max) stopRec();
  }

  async function startRec() {
    stopAll();
    clearInterval(prepTimer);
    analysisEl.innerHTML = "";
    transcriptEl.classList.remove("muted");
    transcriptEl.textContent = "Listening…";
    bar.classList.remove("done");
    bar.style.width = "0";
    recorder = null;
    if (window.MediaRecorder && navigator.mediaDevices?.getUserMedia) {
      try {
        recorder = new Recorder();
        await recorder.start();
      } catch {
        recorder = null;
      }
    }
    listener = new Listener({
      continuous: true,
      onUpdate: (final, interim) => {
        transcriptEl.innerHTML = `${esc(final)} <i class="muted">${esc(interim)}</i>`;
      },
      onEnd: finish,
    });
    active = { stop: stopRec };
    startedAt = Date.now();
    recBtn.classList.add("listening");
    recBtn.innerHTML = `${WAVE} Stop`;
    box.classList.add("is-listening");
    timer = setInterval(tick, 250);
    listener.start();
  }

  function stopRec() {
    clearInterval(timer);
    listener?.stop();
  }

  async function finish({ text, error }) {
    clearInterval(timer);
    active = null;
    recBtn.classList.remove("listening");
    recBtn.textContent = "🎤 Try again";
    box.classList.remove("is-listening");
    const seconds = (Date.now() - startedAt) / 1000;
    addSpeakingSeconds(seconds);
    const audioURL = recorder ? await recorder.stop() : null;

    if (!text) {
      transcriptEl.innerHTML = `<span class="warn">${esc(micErrorMessage(error || "no-speech"))}</span>`;
      shake(transcriptEl);
      return;
    }
    transcriptEl.textContent = text;
    const m = analyzeSpeech(text, seconds);
    analysisEl.innerHTML = `
      ${audioURL ? `<div class="sb-audio"><span>🎧 Listen to yourself:</span><audio controls src="${audioURL}"></audio></div>` : ""}
      <div class="metrics">
        <div class="metric"><b>${fmtTime(seconds)}</b><span>time</span></div>
        <div class="metric"><b data-count="${m.count}">0</b><span>words</span></div>
        <div class="metric"><b data-count="${m.wpm}">0</b><span>words/min</span></div>
        <div class="metric ${m.fillers > 3 ? "bad" : ""}"><b data-count="${m.fillers}">0</b><span>fillers</span></div>
        <div class="metric"><b data-count="${m.connectorsUsed.length}">0</b><span>linking words</span></div>
        <div class="metric"><b data-count="${m.variety}" data-suffix="%">0</b><span>word variety</span></div>
      </div>
      <ul class="tips-list">
        <li><b>Pace:</b> ${esc(m.paceLabel)}</li>
        ${m.connectorsUsed.length ? `<li><b>Linking words used:</b> ${m.connectorsUsed.map(esc).join(", ")}</li>` : `<li><b>Try linking words:</b> because, for example, however, on the other hand, as a result</li>`}
        ${m.fillers ? `<li><b>Fillers:</b> ${Object.entries(m.fillerHits).map(([k, v]) => `“${esc(k)}” ×${v}`).join(", ")} – replace with a short pause or “Let me think…”</li>` : ""}
        ${m.repeated.length ? `<li><b>Repeated words:</b> ${m.repeated.map(([w, c]) => `${esc(w)} ×${c}`).join(", ")} – try synonyms</li>` : ""}
        ${target && seconds < target * 0.7 ? `<li><b>Length:</b> try to keep talking for at least ${fmtTime(target)} – add a reason, an example or a personal story.</li>` : ""}
      </ul>
      ${ai.enabled ? `<button class="btn primary" data-act="ai">🤖 Get AI coach feedback</button>` : `<p class="muted small">Add an API key in <code>.env</code> to get AI feedback and a natural native-speaker version of your answer.</p>`}
      <div class="ai-feedback"></div>`;
    analysisEl.classList.remove("reveal");
    void analysisEl.offsetWidth;
    analysisEl.classList.add("reveal");
    stagger(analysisEl);
    countAll(analysisEl);
    if (target && seconds >= target && m.count > 20) confetti(recBtn, { count: 45 });
    const result = { text, seconds, metrics: m };
    opts.onDone?.(result);

    analysisEl.querySelector('[data-act="ai"]')?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const out = analysisEl.querySelector(".ai-feedback");
      btn.disabled = true;
      btn.textContent = "⏳ Analysing your answer…";
      try {
        const fb = await postJSON("/api/feedback", {
          question: opts.prompt || "Free speaking practice",
          context: opts.context || "",
          transcript: text,
          seconds,
          wpm: m.wpm,
          fillers: m.fillers,
        });
        out.innerHTML = renderFeedback(fb);
        stagger(out);
        countAll(out);
        out.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => speak(b.dataset.say)));
        btn.remove();
      } catch (err) {
        out.innerHTML = `<p class="warn">${esc(err.message)}</p>`;
        btn.disabled = false;
        btn.textContent = "🤖 Try AI feedback again";
      }
    });
  }

  box.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "read") speak(opts.speakText || opts.prompt);
    if (act === "rec") {
      if (recBtn.classList.contains("listening")) stopRec();
      else startRec();
    }
    if (act === "prep") {
      stopAll();
      let left = opts.prepSeconds;
      const btn = e.target.closest("button");
      clearInterval(prepTimer);
      btn.textContent = `⏱ ${left}s`;
      prepTimer = setInterval(() => {
        left--;
        btn.textContent = `⏱ ${left}s`;
        if (left <= 0) {
          clearInterval(prepTimer);
          btn.textContent = `⏱ Prep ${opts.prepSeconds}s`;
          toast("Time's up – start speaking! 🎤");
          speak("Please start speaking now.").then(() => {
            if (!recBtn.classList.contains("listening")) startRec();
          });
        }
      }, 1000);
    }
  });

  return box;
}

export function renderScores(fb) {
  const band = (v, label) => {
    const n = typeof v === "number" ? Math.max(0, Math.min(10, Math.round(v))) : 0;
    return `<div class="band" style="--v:${n * 10}"><b><span data-count="${n}">0</span><small>/10</small></b><span>${label}</span><i class="band-meter"></i></div>`;
  };
  return `
    <div class="bands">
      ${band(fb.fluency, "Fluency")}${band(fb.vocabulary, "Vocabulary")}${band(fb.grammar, "Grammar")}${band(fb.naturalness, "Naturalness")}
    </div>`;
}

export function renderFeedback(fb) {
  const list = (arr) => (arr || []).map((x) => `<li>${esc(x)}</li>`).join("");
  return `
    <div class="feedback">
      <p class="fb-summary">${esc(fb.summary)}</p>
      ${renderScores(fb)}
      <div class="fb-cols">
        <div><h4>✅ Strengths</h4><ul>${list(fb.strengths)}</ul></div>
        <div><h4>🔧 Improve</h4><ul>${list(fb.improvements)}</ul></div>
      </div>
      <h4>⭐ How a native speaker might say it <button class="btn icon small" data-say="${esc(fb.better_answer)}" title="Listen">🔊</button></h4>
      <p class="model-answer">${esc(fb.better_answer)}</p>
      <h4>🧩 Useful phrases</h4>
      <div class="chips">${(fb.useful_phrases || []).map((p) => `<button class="chip" data-say="${esc(p)}">🔊 ${esc(p)}</button>`).join("")}</div>
    </div>`;
}

export { support };
