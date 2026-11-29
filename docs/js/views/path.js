// Learning Path (units → lessons) and the lesson page.
import { UNITS, findLesson, ALL_LESSONS, nextLesson } from "../data/lessons.js";
import { esc, el, phraseCard, speakBox, toast, scoreClass } from "../ui.js";
import { getState, markLesson, logActivity } from "../storage.js";
import { confetti, countAll, shake } from "../motion.js";

export function pathView(root) {
  const done = getState().lessons;
  const next = nextLesson(done);
  const total = ALL_LESSONS.length;
  const completed = ALL_LESSONS.filter((l) => done[l.id]).length;

  root.innerHTML = `
    <h1>🧭 Learning Path</h1>
    <p class="lead">Go step by step. Each lesson: learn the key phrases → listen and repeat them → use them in your own answers.</p>
    <div class="card progress-card">
      <div class="progress-line"><div style="width:${(completed / total) * 100}%"></div></div>
      <span><b>${completed}</b> of ${total} lessons complete</span>
      ${next ? `<a class="btn primary" href="#/lesson/${next.id}">Continue: ${esc(next.title)} ➜</a>` : `<span class="badge good">All done! 🏆</span>`}
    </div>
    ${UNITS.map((u, ui) => {
      const doneCount = u.lessons.filter((l) => done[l.id]).length;
      return `
      <section class="unit">
        <div class="unit-head">
          <span class="unit-icon">${u.icon}</span>
          <div>
            <h2>Unit ${ui + 1}: ${esc(u.title)} <span class="pill">${esc(u.level)}</span></h2>
            <p class="muted">${esc(u.description)}</p>
          </div>
          <span class="unit-count">${doneCount}/${u.lessons.length}</span>
        </div>
        <div class="lesson-list">
          ${u.lessons.map((l, li) => {
            const d = done[l.id];
            const isNext = next && next.id === l.id;
            return `
            <a class="lesson-item ${d ? "done" : ""} ${isNext ? "next" : ""}" href="#/lesson/${l.id}">
              <span class="lesson-num">${d ? "✓" : li + 1}</span>
              <span class="lesson-info"><b>${esc(l.title)}</b><span class="muted small">${esc(l.goal)}</span></span>
              ${d ? `<span class="badge ${scoreClass(d.best)}">${d.best}%</span>` : isNext ? `<span class="badge">Up next</span>` : ""}
            </a>`;
          }).join("")}
        </div>
      </section>`;
    }).join("")}`;
}

export function lessonView(root, params) {
  const lesson = findLesson(params[0]);
  if (!lesson) {
    root.innerHTML = `<p>Lesson not found. <a href="#/path">Back to the path</a></p>`;
    return;
  }
  const idx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const next = ALL_LESSONS[idx + 1];
  const startedAt = Date.now();
  const phraseScores = {};
  let tasksDone = 0;

  root.innerHTML = `
    <a href="#/path" class="btn ghost small">← Learning Path</a>
    <div class="lesson-head">
      <span class="muted">${esc(lesson.unitTitle)} · Lesson ${idx + 1} of ${ALL_LESSONS.length}</span>
      <h1>${esc(lesson.title)}</h1>
      <p class="lead">🎯 ${esc(lesson.goal)}</p>
    </div>

    <section class="step">
      <h2><span class="step-num">1</span> Learn</h2>
      <div class="card"><ul class="tips">${lesson.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
    </section>

    <section class="step">
      <h2><span class="step-num">2</span> Listen & repeat</h2>
      <p class="muted">Tap 🔊 to hear it, then 🎤 to say it. Aim for 85%+. Green words were understood; red ones need work.</p>
      <div id="phrases" class="phrases"></div>
    </section>

    <section class="step">
      <h2><span class="step-num">3</span> Speak freely</h2>
      <p class="muted">Now use the phrases in your own answer. Don't read – just talk. Keep going until the bar is full.</p>
      <div id="tasks"></div>
    </section>

    <section class="step finish">
      <button class="btn primary big" id="finishBtn">✅ Complete lesson</button>
      <span id="finishMsg" class="muted"></span>
    </section>`;

  const phrasesEl = root.querySelector("#phrases");
  lesson.phrases.forEach((p, i) => {
    phrasesEl.appendChild(
      phraseCard(p.en, {
        note: p.note,
        source: lesson.title,
        onScore: (score) => {
          phraseScores[i] = Math.max(phraseScores[i] || 0, score);
          updateFinish();
        },
      })
    );
  });

  const tasksEl = root.querySelector("#tasks");
  lesson.tasks.forEach((t) => {
    let counted = false;
    tasksEl.appendChild(
      speakBox({
        prompt: t.prompt,
        hint: t.hint,
        targetSeconds: t.targetSeconds,
        prepSeconds: t.prepSeconds,
        context: `Lesson: ${lesson.title}. Goal: ${lesson.goal}`,
        onDone: () => {
          if (!counted) { counted = true; tasksDone++; }
          updateFinish();
        },
      })
    );
  });

  const finishBtn = root.querySelector("#finishBtn");
  const finishMsg = root.querySelector("#finishMsg");

  function avgScore() {
    const vals = Object.values(phraseScores);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / lesson.phrases.length) : 0;
  }

  function updateFinish() {
    const tried = Object.keys(phraseScores).length;
    finishMsg.textContent = `Phrases practised: ${tried}/${lesson.phrases.length} · Speaking tasks: ${tasksDone}/${lesson.tasks.length}`;
  }
  updateFinish();

  finishBtn.addEventListener("click", () => {
    const tried = Object.keys(phraseScores).length;
    if (tried < Math.ceil(lesson.phrases.length / 2)) { shake(finishBtn); return toast("Practise at least half of the phrases first 🎤"); }
    if (tasksDone < 1) { shake(finishBtn); return toast("Do at least one “Speak freely” task first 🗣️"); }
    const score = avgScore();
    markLesson(lesson.id, score);
    logActivity({ type: "lesson", title: lesson.title, score, seconds: (Date.now() - startedAt) / 1000, xp: 25 });
    const done = el(`
      <div class="card celebrate">
        <h2>🎉 Lesson complete!</h2>
        <p>Phrase score: <span class="score ${scoreClass(score)}"><span data-count="${score}" data-suffix="%">0%</span></span> · +25 XP</p>
        <div class="row">
          ${next ? `<a class="btn primary" href="#/lesson/${next.id}">Next: ${esc(next.title)} ➜</a>` : ""}
          <a class="btn" href="#/path">Back to the path</a>
        </div>
      </div>`);
    finishBtn.parentElement.replaceWith(done);
    done.scrollIntoView({ behavior: "smooth", block: "center" });
    countAll(done);
    setTimeout(() => confetti(done.querySelector("h2"), { count: 110 }), 300);
  });
}
