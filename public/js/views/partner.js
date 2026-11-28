// Talk with Partner: a voice conversation with the AI in real-life situations.
import { SCENARIOS, findScenario } from "../data/scenarios.js";
import { esc, el, ai, postJSON, toast, stopAll, setActive, renderScores, WAVE } from "../ui.js";
import { stagger, countAll, confetti, shake } from "../motion.js";
import { speak, stopSpeaking, listenTurn, micErrorMessage, support } from "../speech.js";
import { getSettings, setSettings, logActivity, savePhrase } from "../storage.js";

export default function partnerView(root, params, query) {
  if (!ai.enabled) return renderNoAI(root);
  if (query.scenario) return startChat(root, findScenario(query.scenario), query.q || "");
  renderSetup(root);
}

function renderNoAI(root) {
  root.innerHTML = `
    <h1>💬 Talk with Partner</h1>
    <div class="card">
      <h3>Turn on your AI speaking partner</h3>
      <p>The AI partner holds a real spoken conversation with you – as a friend, flatmate, barista, professor, landlord and more – and corrects your mistakes as you go.</p>
      <ol class="steps">
        <li>Get an API key at <a href="https://console.anthropic.com/" target="_blank" rel="noopener">console.anthropic.com</a>.</li>
        <li>Open the file <code>.env</code> in the project folder and set <code>ANTHROPIC_API_KEY=your-key</code>.</li>
        <li>Restart the server (close the window and run <code>start.bat</code> again), then reload this page.</li>
      </ol>
      <p class="muted">Meanwhile, you can practise real conversations offline:</p>
      <a class="btn primary" href="#/roleplay">🎭 Go to Conversations</a>
    </div>`;
}

function renderSetup(root) {
  const s = getSettings();
  root.innerHTML = `
    <h1>💬 Talk with Partner</h1>
    <p class="lead">Pick a situation and just start talking. Your partner answers by voice, then it's your turn again – like a real conversation.</p>
    <div class="card options">
      <label>Your level
        <select id="lvl">
          <option value="beginner">Beginner – simple and slow</option>
          <option value="intermediate">Intermediate – natural everyday English</option>
          <option value="advanced">Advanced – fast, rich, challenging</option>
        </select>
      </label>
      <label class="check"><input type="checkbox" id="hands" ${s.handsFree !== false ? "checked" : ""}/> Hands-free (mic turns on automatically, sends when you pause)</label>
      <label class="check"><input type="checkbox" id="hide" ${s.hideText ? "checked" : ""}/> Listening challenge (hide partner's text until you tap it)</label>
    </div>
    <div class="grid cards">
      ${SCENARIOS.map(
        (sc) => `
        <button class="tile" data-key="${sc.key}">
          <span class="tile-icon">${sc.icon}</span>
          <b>${esc(sc.title)}</b>
          <span class="muted small">${esc(sc.desc)}</span>
        </button>`
      ).join("")}
    </div>`;
  root.querySelector("#lvl").value = s.level || "intermediate";
  root.querySelector("#lvl").addEventListener("change", (e) => setSettings({ level: e.target.value }));
  root.querySelector("#hands").addEventListener("change", (e) => setSettings({ handsFree: e.target.checked }));
  root.querySelector("#hide").addEventListener("change", (e) => setSettings({ hideText: e.target.checked }));
  root.querySelectorAll("[data-key]").forEach((b) =>
    b.addEventListener("click", () => {
      location.hash = `#/partner?scenario=${b.dataset.key}`;
    })
  );
}

function startChat(root, scenario, question) {
  const settings = getSettings();
  const handsFree = settings.handsFree !== false;
  const hideText = Boolean(settings.hideText);
  const level = settings.level || "intermediate";

  const messages = []; // { role, content, hidden?, corrections?, tip?, el? }
  const startedAt = Date.now();
  let turn = null;
  let busy = false;
  let ended = false;
  let logged = false;

  root.innerHTML = `
    <div class="chat">
      <div class="chat-head">
        <a href="#/partner" class="btn ghost small">← Situations</a>
        <div class="chat-title"><span>${scenario.icon}</span> <b>${esc(scenario.title)}</b> <span class="pill">${esc(level)}</span></div>
        <button class="btn small" id="endBtn">🏁 End & review</button>
      </div>
      <div class="chat-log" id="log"></div>
      <div class="chat-phrases">
        <span class="muted small">Useful:</span>
        ${scenario.phrases.map((p) => `<button class="chip" data-say="${esc(p)}">${esc(p)}</button>`).join("")}
      </div>
      <div class="chat-bar" id="bar">
        <button class="mic-big" id="mic" title="Tap to speak">🎤</button>
        <div class="chat-live" id="live">${support.stt ? "Starting conversation…" : esc(micErrorMessage("unsupported"))}</div>
        <form id="typeForm" class="type-form">
          <input id="typeIn" placeholder="…or type a message" autocomplete="off" />
          <button class="btn" type="submit">Send</button>
        </form>
      </div>
    </div>`;

  const log = root.querySelector("#log");
  const mic = root.querySelector("#mic");
  const live = root.querySelector("#live");

  root.querySelectorAll(".chat-phrases [data-say]").forEach((b) => b.addEventListener("click", () => speak(b.dataset.say)));

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function setMic(state, text) {
    mic.className = "mic-big " + state;
    mic.textContent = state === "listening" ? "⏹" : state === "thinking" ? "⏳" : state === "speaking" ? "🔊" : "🎤";
    if (text !== undefined) live.innerHTML = text;
  }

  function addPartnerBubble(msg) {
    const b = el(`
      <div class="msg partner">
        <div class="avatar">${scenario.icon}</div>
        <div class="bubble-wrap">
          <div class="bubble ${hideText ? "hidden-text" : ""}" title="${hideText ? "Tap to reveal" : ""}">${esc(msg.content)}</div>
          <div class="msg-tools">
            <button class="btn icon small" data-act="replay" title="Replay">🔊</button>
            <button class="btn icon small" data-act="slow" title="Slowly">🐢</button>
            <button class="btn icon small" data-act="save" title="Save phrase">⭐</button>
          </div>
          ${msg.tip ? `<div class="msg-tip">💡 ${esc(msg.tip)}</div>` : ""}
        </div>
      </div>`);
    b.querySelector(".bubble").addEventListener("click", (e) => e.currentTarget.classList.remove("hidden-text"));
    b.querySelector('[data-act="replay"]').addEventListener("click", () => speak(msg.content));
    b.querySelector('[data-act="slow"]').addEventListener("click", () => speak(msg.content, { slow: true }));
    b.querySelector('[data-act="save"]').addEventListener("click", () =>
      toast(savePhrase(msg.content, scenario.title) ? "Saved to phrasebook ⭐" : "Already saved")
    );
    log.appendChild(b);
    scrollDown();
    return b;
  }

  function addUserBubble(msg) {
    msg.el = el(`
      <div class="msg user">
        <div class="bubble-wrap">
          <div class="bubble">${esc(msg.content)}</div>
          <div class="corrections"></div>
        </div>
      </div>`);
    log.appendChild(msg.el);
    scrollDown();
  }

  function showCorrections(msg) {
    if (!msg?.el) return;
    const box = msg.el.querySelector(".corrections");
    const list = msg.corrections || [];
    if (!list.length) {
      box.innerHTML = `<div class="corr ok">✅ Sounds natural!</div>`;
      return;
    }
    box.innerHTML = list
      .map(
        (c) => `
        <div class="corr">
          <div><s>${esc(c.you_said)}</s> → <b>${esc(c.better)}</b>
            <button class="btn icon small" data-say="${esc(c.better)}" title="Listen">🔊</button>
            <button class="btn icon small" data-save="${esc(c.better)}" title="Save">⭐</button>
          </div>
          <div class="muted small">${esc(c.why)}</div>
        </div>`
      )
      .join("");
    box.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => speak(b.dataset.say)));
    box.querySelectorAll("[data-save]").forEach((b) =>
      b.addEventListener("click", () => toast(savePhrase(b.dataset.save, scenario.title) ? "Saved ⭐" : "Already saved"))
    );
  }

  async function askPartner() {
    if (ended) return;
    busy = true;
    setMic("thinking", `<span class="muted">${esc(scenario.title.split(" ")[0])} is thinking…</span>`);
    const typing = el(`<div class="msg partner typing"><div class="avatar">${scenario.icon}</div><div class="bubble"><span class="dots"><i></i><i></i><i></i></span></div></div>`);
    log.appendChild(typing);
    scrollDown();
    try {
      const data = await postJSON("/api/chat", {
        history: messages.map(({ role, content }) => ({ role, content })),
        scenario: scenario.key,
        level,
      });
      typing.remove();
      if (ended) return;
      const lastUser = [...messages].reverse().find((m) => m.role === "user" && !m.hidden);
      if (lastUser && !lastUser.corrections) {
        lastUser.corrections = data.corrections || [];
        showCorrections(lastUser);
      }
      const msg = { role: "assistant", content: data.reply, tip: data.tip };
      messages.push(msg);
      const bubble = addPartnerBubble(msg);
      busy = false;
      setMic("speaking", `<span class="muted">Listening to your partner… (tap the mic to answer now)</span>`);
      bubble.classList.add("speaking");
      await speak(data.reply);
      bubble.classList.remove("speaking");
      if (ended) return;
      if (turn) return; // user already tapped the mic during playback
      if (handsFree && support.stt) startTurn();
      else setMic("idle", `<span class="muted">Tap 🎤 and answer.</span>`);
    } catch (err) {
      typing.remove();
      busy = false;
      const errEl = el(`<div class="msg system"><span class="warn">${esc(err.message)}</span> <button class="btn small">Retry</button></div>`);
      errEl.querySelector("button").addEventListener("click", () => {
        errEl.remove();
        askPartner();
      });
      log.appendChild(errEl);
      scrollDown();
      shake(errEl);
      setMic("idle", "");
    }
  }

  function startTurn() {
    if (ended || busy || turn) return;
    stopSpeaking();
    turn = listenTurn({
      autoStop: handsFree,
      silenceMs: 2300,
      onStart: () =>
        setMic("listening", `${WAVE} <span class="muted">${handsFree ? "Your turn – speak. I'll send it when you pause." : "Speak, then tap ⏹ when you're finished."}</span>`),
      onUpdate: (final, interim) => {
        live.innerHTML = `${WAVE} ${esc(final)} <i class="muted">${esc(interim)}</i>`;
      },
      onDone: ({ text, error }) => {
        turn = null;
        if (ended) return;
        if (!text.trim()) {
          setMic("idle", `<span class="warn">${esc(micErrorMessage(error || "no-speech"))}</span> <span class="muted">Tap 🎤 to try again.</span>`);
          shake(live);
          return;
        }
        sendUser(text);
      },
    });
    setActive(turn);
  }

  function sendUser(text) {
    const msg = { role: "user", content: text.trim() };
    messages.push(msg);
    addUserBubble(msg);
    live.textContent = "";
    askPartner();
  }

  mic.addEventListener("click", () => {
    if (ended || busy) return;
    if (turn) return turn.stop();
    startTurn();
  });

  root.querySelector("#typeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = root.querySelector("#typeIn");
    const text = input.value.trim();
    if (!text || busy || ended) return;
    turn?.cancel();
    turn = null;
    stopSpeaking();
    input.value = "";
    sendUser(text);
  });

  function userTurns() {
    return messages.filter((m) => m.role === "user" && !m.hidden).length;
  }

  function logOnce() {
    if (logged || !userTurns()) return;
    logged = true;
    logActivity({
      type: "partner",
      title: scenario.title,
      seconds: (Date.now() - startedAt) / 1000,
      xp: 10 + userTurns() * 2,
      detail: `${userTurns()} turns`,
    });
  }

  root.querySelector("#endBtn").addEventListener("click", async () => {
    if (!userTurns()) return toast("Say something first! 🙂");
    ended = true;
    turn?.cancel();
    stopAll();
    logOnce();
    const bar = root.querySelector("#bar");
    bar.innerHTML = `<div class="review"><p class="muted">⏳ Reviewing your conversation…</p></div>`;
    try {
      const r = await postJSON("/api/review", {
        history: messages.filter((m) => !m.hidden).map(({ role, content }) => ({ role, content })),
        scenarioTitle: scenario.title,
      });
      bar.innerHTML = `
        <div class="review">
          <h3>🏁 Conversation review</h3>
          <p class="fb-summary">${esc(r.summary)}</p>
          ${renderScores(r)}
          ${r.top_mistakes?.length ? `<h4>🔧 Fix these</h4>${r.top_mistakes
            .map((c) => `<div class="corr"><div><s>${esc(c.you_said)}</s> → <b>${esc(c.better)}</b> <button class="btn icon small" data-say="${esc(c.better)}">🔊</button></div><div class="muted small">${esc(c.why)}</div></div>`)
            .join("")}` : ""}
          <h4>🧩 Phrases to learn</h4>
          <div class="chips">${(r.phrases_to_learn || []).map((p) => `<button class="chip" data-phrase="${esc(p)}">⭐ ${esc(p)}</button>`).join("")}</div>
          <p><b>Next time:</b> ${esc(r.next_focus)}</p>
          <div class="row">
            <a class="btn primary" href="#/partner?scenario=${scenario.key}&r=${Date.now()}">🔁 Talk again</a>
            <a class="btn" href="#/partner">Choose another situation</a>
          </div>
        </div>`;
      stagger(bar);
      countAll(bar);
      const avg = (r.fluency + r.vocabulary + r.grammar + r.naturalness) / 4;
      if (avg >= 7) setTimeout(() => confetti(bar.querySelector(".bands"), { count: 70 }), 500);
      bar.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => speak(b.dataset.say)));
      bar.querySelectorAll("[data-phrase]").forEach((b) =>
        b.addEventListener("click", () => {
          speak(b.dataset.phrase);
          if (savePhrase(b.dataset.phrase, scenario.title)) toast("Saved to phrasebook ⭐");
        })
      );
    } catch (err) {
      bar.innerHTML = `<div class="review"><p class="warn">${esc(err.message)}</p><a class="btn" href="#/partner">Back to situations</a></div>`;
    }
  });

  // Kick off: partner speaks first.
  if (question) {
    messages.push({ role: "user", content: `(I'd like to chat about this question: "${question}". Ask me about it in a natural, friendly way.)`, hidden: true });
  }
  askPartner();

  // Cleanup when leaving the page.
  return () => {
    ended = true;
    turn?.cancel();
    logOnce();
  };
}
