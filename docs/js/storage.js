// Progress is stored in the browser (localStorage) – nothing leaves your computer.
const KEY = "speaking-coach-v1";

const DEFAULT = {
  xp: 0,
  streak: { count: 0, last: null, best: 0 },
  lessons: {}, // id -> { best, date }
  pronunciation: {}, // groupId -> { best, date }
  roleplays: {}, // id -> { best, date }
  days: {}, // "YYYY-MM-DD" -> { seconds, activities }
  history: [], // recent activities
  phrasebook: [], // saved phrases
  drills: {}, // drillId -> { box 0-4, due "YYYY-MM-DD", seen, right }
  settings: { accent: "en-US", rate: 0.95, voiceURI: "", level: "intermediate", dailyGoalMin: 20, apiKey: "", aiModel: "claude-opus-5-5" },
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT), ...parsed, settings: { ...DEFAULT.settings, ...(parsed.settings || {}) } };
  } catch {
    return structuredClone(DEFAULT);
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked – ignore */
  }
  window.dispatchEvent(new CustomEvent("progress-changed"));
}

export function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function touchStreak() {
  const today = todayKey();
  const s = state.streak;
  if (s.last === today) return;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  s.count = s.last === todayKey(y) ? s.count + 1 : 1;
  s.last = today;
  s.best = Math.max(s.best || 0, s.count);
}

export function getState() {
  return state;
}

export function getSettings() {
  return state.settings;
}

export function setSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  save();
}

/** Record practice. type: lesson | pronunciation | roleplay | ielts | partner | free */
export function logActivity({ type, title, score = null, seconds = 0, xp = 5, detail = null }) {
  touchStreak();
  const day = (state.days[todayKey()] ||= { seconds: 0, activities: 0 });
  day.seconds += Math.round(seconds);
  day.activities += 1;
  state.xp += xp;
  state.history.unshift({ type, title, score, seconds: Math.round(seconds), xp, detail, at: new Date().toISOString() });
  state.history = state.history.slice(0, 300);
  save();
  window.dispatchEvent(new CustomEvent("xp-gained", { detail: { xp } }));
}

export function addSpeakingSeconds(seconds) {
  if (!seconds) return;
  touchStreak();
  const day = (state.days[todayKey()] ||= { seconds: 0, activities: 0 });
  day.seconds += Math.round(seconds);
  save();
}

function markBest(bucket, id, score) {
  const prev = state[bucket][id];
  state[bucket][id] = { best: Math.max(prev?.best || 0, score), date: todayKey() };
  save();
}

export const markLesson = (id, score) => markBest("lessons", id, score);
export const markPronunciation = (id, score) => markBest("pronunciation", id, score);
export const markRoleplay = (id, score) => markBest("roleplays", id, score);

// ---- Spaced repetition for drills (Leitner boxes) ----
const BOX_DAYS = [0, 1, 3, 7, 16];

export function recordDrill(id, correct) {
  const d = (state.drills[id] ||= { box: 0, due: todayKey(), seen: 0, right: 0 });
  d.seen += 1;
  if (correct) {
    d.right += 1;
    d.box = Math.min(BOX_DAYS.length - 1, d.box + 1);
  } else {
    d.box = 0;
  }
  const due = new Date();
  due.setDate(due.getDate() + BOX_DAYS[d.box]);
  d.due = todayKey(due);
  save();
}

export function drillStats(ids) {
  const today = todayKey();
  let seen = 0, mastered = 0, due = 0;
  for (const id of ids) {
    const d = state.drills[id];
    if (!d) continue;
    seen++;
    if (d.box >= 3) mastered++;
    if (d.due <= today) due++;
  }
  return { total: ids.length, seen, mastered, due };
}

/** Pick a practice set: due/weak items first, then new ones, then the rest. */
export function pickDrills(drills, count = 10) {
  const today = todayKey();
  const shuffle = (arr) => arr.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const due = [], fresh = [], later = [];
  for (const d of drills) {
    const s = state.drills[d.id];
    if (!s) fresh.push(d);
    else if (s.due <= today) due.push(d);
    else later.push(d);
  }
  due.sort((a, b) => state.drills[a.id].box - state.drills[b.id].box);
  return [...due, ...shuffle(fresh), ...shuffle(later)].slice(0, count);
}

export function savePhrase(text, source = "") {
  if (state.phrasebook.some((p) => p.text === text)) return false;
  state.phrasebook.unshift({ text, source, at: todayKey() });
  save();
  return true;
}

export function removePhrase(text) {
  state.phrasebook = state.phrasebook.filter((p) => p.text !== text);
  save();
}

export function exportData() {
  // Never put the API key in a backup file.
  const { apiKey, ...settings } = state.settings;
  void apiKey;
  return JSON.stringify({ ...state, settings }, null, 2);
}

export function importData(json) {
  const parsed = JSON.parse(json);
  if (typeof parsed !== "object" || parsed === null || !("xp" in parsed)) throw new Error("Not a Speaking Coach backup file");
  const keepKey = state.settings.apiKey;
  state = { ...structuredClone(DEFAULT), ...parsed, settings: { ...DEFAULT.settings, ...(parsed.settings || {}), apiKey: keepKey } };
  save();
}

export function resetAll() {
  const { apiKey, aiModel } = state.settings;
  state = structuredClone(DEFAULT);
  state.settings.apiKey = apiKey; // progress reset shouldn't silently remove the key
  state.settings.aiModel = aiModel;
  save();
}
