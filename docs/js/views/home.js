// Today: daily plan, streak, question of the day.
import { nextLesson, ALL_LESSONS } from "../data/lessons.js";
import { questionOfTheDay } from "../data/topics.js";
import { SOUND_GROUPS } from "../data/pronunciation.js";
import { ROLEPLAYS } from "../data/roleplays.js";
import { esc, speakBox, ai } from "../ui.js";
import { getState, todayKey, logActivity, drillStats } from "../storage.js";
import { RULES, ALL_DRILLS } from "../data/rules.js";

export default function homeView(root) {
  const st = getState();
  const today = st.days[todayKey()] || { seconds: 0, activities: 0 };
  const goal = (st.settings.dailyGoalMin || 20) * 60;
  const pct = Math.min(100, Math.round((today.seconds / goal) * 100));
  const todays = st.history.filter((h) => sameLocalDay(h.at));
  const didType = (t) => todays.some((h) => h.type === t);

  const lesson = nextLesson(st.lessons);
  const rp = ROLEPLAYS.find((r) => !st.roleplays[r.id]) || ROLEPLAYS[new Date().getDate() % ROLEPLAYS.length];
  const sound = SOUND_GROUPS[new Date().getDate() % SOUND_GROUPS.length];
  const qotd = questionOfTheDay();
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const plan = [
    { done: didType("pronunciation"), icon: "👄", title: `Warm up: ${sound.title}`, sub: "5 minutes of sound practice", href: `#/pronunciation/${sound.id}` },
    lesson
      ? { done: didType("lesson"), icon: "🧭", title: `Lesson: ${lesson.title}`, sub: lesson.goal, href: `#/lesson/${lesson.id}` }
      : { done: didType("lesson"), icon: "🧭", title: "Review any lesson", sub: "You've finished the path – repeat your weakest lessons", href: "#/path" },
    (() => {
      const ds = drillStats(ALL_DRILLS.map((d) => d.id));
      const rule = RULES[new Date().getDate() % RULES.length];
      return ds.due
        ? { done: didType("drills"), icon: "🏋️", title: `Practice Gym: review ${Math.min(ds.due, 20)} drills`, sub: "Spaced repetition – these are due today", href: "#/gym?start=1" }
        : { done: didType("drills"), icon: "📘", title: `Rule of the day: ${rule.title}`, sub: `${rule.drills.length} spoken drills`, href: `#/rules/${rule.id}` };
    })(),
    { done: didType("roleplay"), icon: "🎭", title: `Conversation: ${rp.title}`, sub: `You: ${rp.you}`, href: `#/roleplay/${rp.id}` },
    ai.enabled
      ? { done: didType("partner"), icon: "💬", title: "Talk with your AI partner", sub: "At least 10 turns in any situation", href: "#/partner" }
      : { done: didType("free"), icon: "🗣️", title: "Topic talk", sub: "Answer 3 questions out loud", href: "#/free" },
  ];

  const doneCount = plan.filter((p) => p.done).length;
  root.innerHTML = `
    <div class="hero">
      <div class="hero-text">
        <span class="hero-kicker">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span>
        <h1>${greet}! <span class="wave-hand">👋</span></h1>
        <p>Fluency comes from speaking every day. Follow today's plan – about ${st.settings.dailyGoalMin || 20} minutes.</p>
        <div class="row">
          <a class="btn light big" href="${ai.enabled ? "#/partner" : "#/roleplay"}">🎤 Start talking</a>
          <span class="hero-plan">${doneCount}/${plan.length} done today</span>
        </div>
      </div>
      <div class="ring" style="--p:${pct}">
        <div><b data-count="${Math.floor(today.seconds / 60)}">0</b><span>of ${st.settings.dailyGoalMin || 20} min</span></div>
      </div>
      <div class="hero-orbs" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>

    <div class="stats-row">
      <div class="stat"><span class="stat-icon">🔥</span><b data-count="${st.streak.count || 0}">0</b><span>day streak</span></div>
      <div class="stat"><span class="stat-icon">⭐</span><b data-count="${st.xp}">0</b><span>XP earned</span></div>
      <div class="stat"><span class="stat-icon">📚</span><b><span data-count="${Object.keys(st.lessons).length}">0</span><small>/${ALL_LESSONS.length}</small></b><span>lessons</span></div>
      <div class="stat"><span class="stat-icon">🎭</span><b><span data-count="${Object.keys(st.roleplays).length}">0</span><small>/${ROLEPLAYS.length}</small></b><span>conversations</span></div>
    </div>

    <h2>📋 Today's plan</h2>
    <div class="plan">
      ${plan.map((p) => `
        <a class="plan-item ${p.done ? "done" : ""}" href="${p.href}">
          <span class="plan-check">${p.done ? "✓" : p.icon}</span>
          <span class="plan-info"><b>${esc(p.title)}</b><span class="muted small">${esc(p.sub)}</span></span>
          <span class="plan-go">➜</span>
        </a>`).join("")}
    </div>

    <h2>❓ Question of the day <span class="pill">${qotd.topic.icon} ${esc(qotd.topic.title)}</span></h2>
    <div id="qotd"></div>
    ${ai.enabled ? `<p><a class="btn" href="#/partner?scenario=free&q=${encodeURIComponent(qotd.question)}">💬 Discuss this with your AI partner</a></p>` : ""}

    <div class="card tip-card">
      <h3>💡 How to get fluent without a partner</h3>
      <ul>
        <li><b>Speak out loud every day</b> – even 15 minutes beats 2 hours once a week.</li>
        <li><b>Think in English:</b> describe what you're doing in your head (“Now I'm making tea…”).</li>
        <li><b>Shadowing:</b> play a sentence, then repeat it at the same time, copying the rhythm.</li>
        <li><b>Record yourself</b> and listen back. It feels strange at first – that's normal.</li>
        <li><b>Don't translate from Bangla.</b> Learn whole phrases (“I'm into…”, “Do you fancy…?”) and reuse them.</li>
      </ul>
    </div>`;

  let counted = false;
  root.querySelector("#qotd").appendChild(
    speakBox({
      prompt: qotd.question,
      hint: "Answer like you're talking to a friend: give your answer, a reason and a short example or story.",
      targetSeconds: 60,
      context: "Casual conversation with a friend",
      onDone: (r) => {
        if (counted) return;
        counted = true;
        logActivity({ type: "free", title: "Question of the day", seconds: r.seconds, xp: 10 });
      },
    })
  );
}

function sameLocalDay(iso) {
  return todayKey(new Date(iso)) === todayKey();
}
