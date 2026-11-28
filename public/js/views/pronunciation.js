// Pronunciation Lab: minimal pairs and sentences for sounds that are hard for Bangla speakers.
import { SOUND_GROUPS, findGroup } from "../data/pronunciation.js";
import { esc, el, phraseCard, scoreClass, setActive } from "../ui.js";
import { speak, Listener, micErrorMessage } from "../speech.js";
import { wordRecognized } from "../scoring.js";
import { getState, markPronunciation, logActivity, addSpeakingSeconds } from "../storage.js";

export default function pronunciationView(root, params) {
  const group = findGroup(params[0]);
  if (!group) {
    const done = getState().pronunciation;
    root.innerHTML = `
      <h1>👄 Pronunciation Lab</h1>
      <p class="lead">Sounds that are tricky for Bangla speakers. Clear pronunciation means people understand you the first time.</p>
      <div class="grid cards">
        ${SOUND_GROUPS.map((g) => {
          const d = done[g.id];
          return `
          <a class="tile" href="#/pronunciation/${g.id}">
            <span class="tile-icon">${g.icon}</span>
            <b>${esc(g.title)}</b>
            <span class="muted small">${esc(g.desc)}</span>
            ${d ? `<span class="badge ${scoreClass(d.best)}">best ${d.best}%</span>` : ""}
          </a>`;
        }).join("")}
      </div>`;
    return;
  }

  const startedAt = Date.now();
  const results = {}; // key -> score
  let logged = false;

  root.innerHTML = `
    <a href="#/pronunciation" class="btn ghost small">← All sounds</a>
    <h1>${group.icon} ${esc(group.title)}</h1>
    <p class="lead">${esc(group.desc)}</p>
    <div class="card how"><b>👄 How to make the sound:</b> ${esc(group.how)}</div>
    ${group.pairs.length ? `
      <h2>Minimal pairs</h2>
      <p class="muted">Listen to both words, then say each one. The app checks which word it heard.</p>
      <div class="pairs" id="pairs"></div>` : ""}
    <h2>Sentences</h2>
    <div class="phrases" id="sentences"></div>
    <div class="row"><button class="btn primary" id="doneBtn">✅ Finish practice</button> <span id="sum" class="muted"></span></div>`;

  const pairsEl = root.querySelector("#pairs");
  group.pairs.forEach((pair) => {
    const row = el(`<div class="pair"></div>`);
    pair.forEach((word) => row.appendChild(wordChip(word, (ok) => { results["w:" + word] = ok ? 100 : 0; update(); })));
    pairsEl.appendChild(row);
  });

  const sentEl = root.querySelector("#sentences");
  group.sentences.forEach((s) => {
    // Word-stress sentences show CAPITALS for stress but must be spoken normally.
    const hasStressMarks = /[a-z][A-Z]|^[A-Z]{2,}[a-z]/.test(s);
    const spoken = hasStressMarks ? capitalize(s.toLowerCase()) : s;
    sentEl.appendChild(
      phraseCard(spoken, {
        note: hasStressMarks ? `Stress: ${s}` : "",
        source: group.title,
        onScore: (score) => { results["s:" + s] = Math.max(results["s:" + s] || 0, score); update(); },
      })
    );
  });

  const sum = root.querySelector("#sum");
  function avg() {
    const v = Object.values(results);
    return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0;
  }
  function update() {
    sum.textContent = `${Object.keys(results).length} items practised · average ${avg()}%`;
  }

  function finish() {
    if (logged || !Object.keys(results).length) return;
    logged = true;
    markPronunciation(group.id, avg());
    logActivity({ type: "pronunciation", title: group.title, score: avg(), seconds: (Date.now() - startedAt) / 1000, xp: 10 });
  }

  root.querySelector("#doneBtn").addEventListener("click", () => {
    if (!Object.keys(results).length) return;
    finish();
    location.hash = "#/pronunciation";
  });

  return finish;
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function wordChip(word, onResult) {
  const chip = el(`
    <div class="word-chip">
      <button class="btn icon small" data-act="listen" title="Listen">🔊</button>
      <b>${esc(word)}</b>
      <button class="btn small mic" data-act="say">🎤</button>
      <span class="wc-res"></span>
    </div>`);
  const res = chip.querySelector(".wc-res");
  const mic = chip.querySelector('[data-act="say"]');
  chip.querySelector('[data-act="listen"]').addEventListener("click", () => speak(word, { slow: true }));
  mic.addEventListener("click", () => {
    const started = Date.now();
    const l = new Listener({
      alternatives: 5,
      onStart: () => { mic.classList.add("listening"); res.textContent = "…"; },
      onEnd: ({ text, alternatives, error }) => {
        mic.classList.remove("listening");
        addSpeakingSeconds((Date.now() - started) / 1000);
        if (!text) { res.innerHTML = `<span class="warn" title="${esc(micErrorMessage(error || "no-speech"))}">?</span>`; return; }
        const ok = wordRecognized(word, [text, ...alternatives]);
        res.innerHTML = ok ? `<span class="good">✓</span>` : `<span class="bad" title="Heard: ${esc(text)}">✗ “${esc(text)}”</span>`;
        onResult(ok);
      },
    });
    setActive(l);
    l.start();
  });
  return chip;
}
