// Progress: streak, speaking time chart and history.
import { ALL_LESSONS } from "../data/lessons.js";
import { ROLEPLAYS } from "../data/roleplays.js";
import { esc, fmtTime } from "../ui.js";
import { getState, todayKey } from "../storage.js";

const TYPE_LABEL = {
  lesson: "🧭 Lesson", pronunciation: "👄 Pronunciation", roleplay: "🎭 Conversation",
  partner: "💬 AI partner", free: "🗣️ Topic talk", drills: "🏋️ Drills",
};

export default function progressView(root) {
  const st = getState();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = todayKey(d);
    days.push({ key, label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2), min: Math.round((st.days[key]?.seconds || 0) / 60) });
  }
  const maxMin = Math.max(st.settings.dailyGoalMin || 20, ...days.map((d) => d.min));
  const totalSec = Object.values(st.days).reduce((a, d) => a + (d.seconds || 0), 0);
  const conversations = st.history.filter((h) => h.type === "partner" || h.type === "roleplay").length;

  root.innerHTML = `
    <h1>📈 Progress</h1>
    <div class="stats-row">
      <div class="stat"><span class="stat-icon">🔥</span><b data-count="${st.streak.count || 0}">0</b><span>streak · best ${st.streak.best || 0}</span></div>
      <div class="stat"><span class="stat-icon">⏱</span><b data-count="${Math.round(totalSec / 60)}">0</b><span>minutes speaking</span></div>
      <div class="stat"><span class="stat-icon">💬</span><b data-count="${conversations}">0</b><span>conversations</span></div>
      <div class="stat"><span class="stat-icon">⭐</span><b data-count="${st.xp}">0</b><span>XP</span></div>
    </div>

    <h2>Last 14 days (minutes)</h2>
    <div class="card">
      <div class="chart" role="img" aria-label="Minutes practised per day for the last 14 days">
        <div class="chart-area">
          ${days.map((d) => `
            <div class="bar-col" title="${d.key}: ${d.min} min">
              <div class="bar" style="height:${(d.min / maxMin) * 100}%"><span class="bar-val">${d.min || ""}</span></div>
            </div>`).join("")}
          <div class="goal-line" style="bottom:${((st.settings.dailyGoalMin || 20) / maxMin) * 100}%"><span>goal</span></div>
        </div>
        <div class="chart-labels">${days.map((d) => `<span>${d.label}</span>`).join("")}</div>
      </div>
    </div>

    <div class="two-col">
      <div class="card">
        <h3>🧭 Lessons: ${Object.keys(st.lessons).length}/${ALL_LESSONS.length}</h3>
        <div class="progress-line"><div style="width:${(Object.keys(st.lessons).length / ALL_LESSONS.length) * 100}%"></div></div>
      </div>
      <div class="card">
        <h3>🎭 Conversations: ${Object.keys(st.roleplays).length}/${ROLEPLAYS.length}</h3>
        <div class="progress-line"><div style="width:${(Object.keys(st.roleplays).length / ROLEPLAYS.length) * 100}%"></div></div>
      </div>
    </div>

    <h2>Recent activity</h2>
    ${st.history.length ? `
    <div class="history">
      ${st.history.slice(0, 40).map((h) => `
        <div class="hist-item">
          <span class="hist-type">${TYPE_LABEL[h.type] || h.type}</span>
          <span class="hist-title">${esc(h.title)}${h.detail ? ` <span class="muted small">· ${esc(h.detail)}</span>` : ""}</span>
          <span class="muted small">${h.score != null ? h.score + "% · " : ""}${h.seconds ? fmtTime(h.seconds) + " · " : ""}${new Date(h.at).toLocaleString()}</span>
        </div>`).join("")}
    </div>` : `<div class="card"><p>No activity yet – start with <a href="#/">today's plan</a>.</p></div>`}`;
}
