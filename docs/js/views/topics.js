// Topic Talk: answer real conversation questions out loud.
import { TOPICS } from "../data/topics.js";
import { esc, speakBox, ai } from "../ui.js";
import { logActivity } from "../storage.js";

export default function topicsView(root, params) {
  const topic = TOPICS.find((t) => t.id === params[0]);
  if (!topic) {
    root.innerHTML = `
      <h1>🗣️ Topic Talk</h1>
      <p class="lead">Questions people really ask each other. Pick a topic and answer out loud – aim for about a minute each, like you're chatting with a friend.</p>
      <div class="grid cards">
        ${TOPICS.map((t) => `
          <a class="tile" href="#/free/${t.id}">
            <span class="tile-icon">${t.icon}</span>
            <b>${esc(t.title)}</b>
            <span class="muted small">${t.questions.length} questions</span>
          </a>`).join("")}
      </div>`;
    return;
  }

  let i = Math.floor(Math.random() * topic.questions.length);
  root.innerHTML = `
    <a href="#/free" class="btn ghost small">← Topics</a>
    <h1>${topic.icon} ${esc(topic.title)}</h1>
    <div id="box"></div>
    <div class="row">
      <button class="btn" id="nextQ">Next question ➜</button>
      ${ai.enabled ? `<a class="btn" id="aiLink" href="#">💬 Talk about this with the AI partner</a>` : ""}
    </div>
    <details class="card">
      <summary>All questions in this topic</summary>
      <ol>${topic.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>
    </details>`;

  const box = root.querySelector("#box");
  function show() {
    const q = topic.questions[i];
    box.innerHTML = "";
    box.appendChild(
      speakBox({
        prompt: q,
        hint: "Answer → reason → example or story. Then ask yourself a follow-up question and answer that too!",
        targetSeconds: 60,
        context: "Casual conversation with a friend",
        onDone: (r) => logActivity({ type: "free", title: `${topic.title}: ${q}`, seconds: r.seconds, xp: 8 }),
      })
    );
    const link = root.querySelector("#aiLink");
    if (link) link.href = `#/partner?scenario=free&q=${encodeURIComponent(q)}`;
  }
  show();
  root.querySelector("#nextQ").addEventListener("click", () => {
    i = (i + 1) % topic.questions.length;
    show();
  });
}
