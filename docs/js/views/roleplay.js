// Conversations: scripted real-life dialogues. The partner speaks, you answer in your own words.
import { ROLEPLAYS, findRoleplay } from "../data/roleplays.js";
import { esc, el, ai, toast, setActive, stopAll, scoreClass, revealScore, WAVE } from "../ui.js";
import { confetti, countAll, shake } from "../motion.js";
import { speak, stopSpeaking, listenTurn, micErrorMessage } from "../speech.js";
import { compareSentence } from "../scoring.js";
import { getState, getSettings, logActivity, markRoleplay, savePhrase } from "../storage.js";

// Map scripted conversations to the closest AI partner situation.
const AI_MATCH = {
  "rp-welcome": "new_friend", "rp-flatmate": "flatmate", "rp-coffee": "cafe", "rp-professor": "professor",
  "rp-group": "group_project", "rp-job": "part_time_job", "rp-landlord": "landlord", "rp-doctor": "doctor",
  "rp-party": "party", "rp-bank": "phone_call", "rp-plans": "free", "rp-supermarket": "at_work",
};

export default function roleplayView(root, params) {
  if (params[0]) {
    const rp = findRoleplay(params[0]);
    if (rp) return play(root, rp);
  }
  const done = getState().roleplays;
  root.innerHTML = `
    <h1>🎭 Conversations</h1>
    <p class="lead">Real situations you'll face abroad. Your partner speaks – you reply <b>in your own words</b>. Stuck? Tap “Help me” to see natural answers. Works offline, no AI needed.</p>
    <div class="grid cards">
      ${ROLEPLAYS.map((r) => {
        const d = done[r.id];
        return `
        <a class="tile" href="#/roleplay/${r.id}">
          <span class="tile-icon">${r.icon}</span>
          <b>${esc(r.title)}</b>
          <span class="muted small">You: ${esc(r.you)} · ${r.steps.length} turns</span>
          ${d ? `<span class="badge ${scoreClass(d.best)}">✓ best ${d.best}%</span>` : ""}
        </a>`;
      }).join("")}
    </div>`;
}

function play(root, rp) {
  const hideText = Boolean(getSettings().hideText);
  let step = 0;
  let turn = null;
  const scores = [];
  const startedAt = Date.now();
  let finished = false;

  root.innerHTML = `
    <div class="chat">
      <div class="chat-head">
        <a href="#/roleplay" class="btn ghost small">← All</a>
        <div class="chat-title"><span>${rp.icon}</span> <b>${esc(rp.title)}</b></div>
        <span class="pill" id="stepPill"></span>
      </div>
      <div class="rp-roles muted small">You are: <b>${esc(rp.you)}</b> · Talking to: <b>${esc(rp.partner)}</b></div>
      <div class="chat-log" id="log"></div>
      <div class="chat-bar column" id="bar"></div>
    </div>`;
  const log = root.querySelector("#log");
  const bar = root.querySelector("#bar");
  const pill = root.querySelector("#stepPill");

  const scroll = () => (log.scrollTop = log.scrollHeight);

  function partnerSays(text) {
    const b = el(`
      <div class="msg partner">
        <div class="avatar">${rp.icon}</div>
        <div class="bubble-wrap">
          <div class="bubble ${hideText ? "hidden-text" : ""}">${esc(text)}</div>
          <div class="msg-tools">
            <button class="btn icon small" data-act="replay">🔊</button>
            <button class="btn icon small" data-act="slow">🐢</button>
          </div>
        </div>
      </div>`);
    b.querySelector(".bubble").addEventListener("click", (e) => e.currentTarget.classList.remove("hidden-text"));
    b.querySelector('[data-act="replay"]').addEventListener("click", () => speak(text));
    b.querySelector('[data-act="slow"]').addEventListener("click", () => speak(text, { slow: true }));
    log.appendChild(b);
    scroll();
    b.classList.add("speaking");
    return speak(text).then(() => b.classList.remove("speaking"));
  }

  function renderBar(state, extra = "") {
    const s = rp.steps[step];
    pill.textContent = `Turn ${Math.min(step + 1, rp.steps.length)} / ${rp.steps.length}`;
    bar.innerHTML = `
      <div class="rp-controls">
        <button class="mic-big ${state === "listening" ? "listening" : ""}" id="mic">${state === "listening" ? "⏹" : "🎤"}</button>
        <div class="chat-live" id="live">${extra || (state === "listening" ? `${WAVE} <span class="muted">Speak your reply… (tap ⏹ when done)</span>` : `<span class="muted">Tap 🎤 and reply in your own words.</span>`)}</div>
        <button class="btn" id="helpBtn">💡 Help me</button>
      </div>
      <div class="rp-help hidden" id="help">
        <div class="muted small">Natural ways to answer:</div>
        ${s.replies.map((r) => `<div class="rp-example"><button class="btn icon small" data-say="${esc(r)}">🔊</button> ${esc(r)}</div>`).join("")}
      </div>`;
    bar.querySelector("#mic").addEventListener("click", () => (turn ? turn.stop() : listen()));
    bar.querySelector("#helpBtn").addEventListener("click", () => bar.querySelector("#help").classList.toggle("hidden"));
    bar.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => speak(b.dataset.say)));
  }

  function listen() {
    stopSpeaking();
    turn = listenTurn({
      autoStop: true,
      silenceMs: 2500,
      onStart: () => renderBar("listening"),
      onUpdate: (final, interim) => {
        const liveEl = bar.querySelector("#live");
        if (liveEl) liveEl.innerHTML = `${WAVE} ${esc(final)} <i class="muted">${esc(interim)}</i>`;
      },
      onDone: ({ text, error }) => {
        turn = null;
        if (finished) return;
        if (!text.trim()) {
          renderBar("idle", `<span class="warn">${esc(micErrorMessage(error || "no-speech"))}</span>`);
          return shake(bar.querySelector("#live"));
        }
        handleAnswer(text);
      },
    });
    setActive(turn);
  }

  function handleAnswer(text) {
    const s = rp.steps[step];
    let best = { score: 0 }, bestReply = s.replies[0];
    for (const r of s.replies) {
      const c = compareSentence(r, text);
      if (c.score > best.score) { best = c; bestReply = r; }
    }
    // Free answers are welcome: score is "closeness to an example", but any real reply counts.
    const words = text.trim().split(/\s+/).length;
    const effort = Math.min(100, 40 + words * 6);
    const score = Math.round(Math.max(best.score, effort * 0.85));
    scores.push(score);

    const u = el(`
      <div class="msg user">
        <div class="bubble-wrap">
          <div class="bubble">${esc(text)}</div>
          <div class="corrections">
            <div class="corr">
              <div class="muted small">A natural way to say it:</div>
              <div><b>${esc(bestReply)}</b> <button class="btn icon small" data-say="${esc(bestReply)}">🔊</button> <button class="btn icon small" data-save="${esc(bestReply)}">⭐</button></div>
            </div>
          </div>
        </div>
      </div>`);
    u.querySelector("[data-say]").addEventListener("click", (e) => speak(e.currentTarget.dataset.say));
    u.querySelector("[data-save]").addEventListener("click", (e) => toast(savePhrase(e.currentTarget.dataset.save, rp.title) ? "Saved ⭐" : "Already saved"));
    log.appendChild(u);
    scroll();

    bar.innerHTML = `
      <div class="rp-controls">
        <span class="score ${scoreClass(score)}">0%</span>
        <span class="chat-live">${words < 4 ? "Try a longer, fuller answer next time." : "Nice reply! 👍"}</span>
        <button class="btn" id="retry">🔁 Say it again</button>
        <button class="btn primary" id="next">${step + 1 < rp.steps.length ? "Next ➜" : "Finish 🏁"}</button>
      </div>`;
    revealScore(bar.querySelector(".score"), score);
    bar.querySelector("#retry").addEventListener("click", () => {
      scores.pop();
      u.remove();
      renderBar("idle");
      listen();
    });
    bar.querySelector("#next").addEventListener("click", nextStep);
  }

  async function nextStep() {
    step++;
    if (step >= rp.steps.length) return finish();
    renderBar("idle", `<span class="muted">Listen…</span>`);
    await partnerSays(rp.steps[step].partner);
    if (!finished && !turn) listen();
  }

  function finish() {
    finished = true;
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    markRoleplay(rp.id, avg);
    logActivity({ type: "roleplay", title: rp.title, score: avg, seconds: (Date.now() - startedAt) / 1000, xp: 15 });
    const aiKey = AI_MATCH[rp.id];
    bar.innerHTML = `
      <div class="review">
        <h3>🏁 Conversation complete!</h3>
        <p>Average: <span class="score ${scoreClass(avg)}"><span data-count="${avg}" data-suffix="%">0%</span></span></p>
        <p class="muted">Tip: do it again with “Listening challenge” on (Settings) – just listen, without reading.</p>
        <div class="row">
          <a class="btn" href="#/roleplay/${rp.id}?r=${Date.now()}">🔁 Again</a>
          ${ai.enabled && aiKey ? `<a class="btn primary" href="#/partner?scenario=${aiKey}">💬 Practise this freely with the AI partner</a>` : ""}
          <a class="btn" href="#/roleplay">More conversations</a>
        </div>
      </div>`;
    countAll(bar);
    confetti(bar.querySelector("h3"), { count: 80 });
  }

  // Start
  (async () => {
    renderBar("idle", `<span class="muted">Listen…</span>`);
    await partnerSays(rp.steps[0].partner);
    if (!finished && !turn) listen();
  })();

  return () => {
    finished = true;
    turn?.cancel();
    stopAll();
  };
}
