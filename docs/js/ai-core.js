// Shared AI logic: prompts, output schemas and the request runner.
// Used by the Node server (server.js) AND directly in the browser (GitHub Pages mode).

export const DEFAULT_MODEL = "claude-opus-5-5";

// Models that support server-side refusal fallbacks.
export const FALLBACK_MODELS = ["claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1"];

// Keep these keys in sync with js/data/scenarios.js
const SCENARIOS = {
  free: "a relaxed chat between two friends. Talk about anything: life, food, films, travel, plans, opinions. Share your own (made-up but realistic) experiences too, like a real friend would.",
  new_friend:
    "meeting someone for the first time at a university welcome event. You are another international student (from Brazil). Small talk: where you're from, your course, first impressions of the city, hobbies.",
  flatmate:
    "living with a new flatmate in shared student housing. You are the flatmate (British, friendly, a bit messy). Talk about house rules, cleaning, cooking, bills, guests, weekend plans. Occasionally bring up a small problem to solve together.",
  cafe:
    "a busy coffee shop. You are the barista: fast, friendly, casual. Take the order, ask about size/milk/name, chat briefly, handle payment. Afterwards, small talk about the weather or their day.",
  professor:
    "office hours with a university professor. You are the professor (friendly, direct). The student may ask about assignments, deadlines, feedback or research opportunities.",
  group_project:
    "a group project meeting with classmates. You are a classmate who has strong opinions. Discuss dividing tasks, deadlines, ideas, and sometimes disagree politely so the student must negotiate.",
  part_time_job:
    "a part-time job interview at a campus coffee shop or supermarket. You are the manager. Ask about availability, experience, teamwork and handling difficult customers.",
  at_work:
    "the student's first week at a part-time job. You are a co-worker showing them around, explaining tasks and chatting during the break.",
  doctor:
    "a GP (doctor) appointment. You are the doctor. Ask about symptoms, how long, medicine, allergies, and give advice.",
  landlord:
    "a phone call with the landlord about a problem in the flat (heating broken, leaking tap, noisy neighbours). You are the landlord: a bit slow to help, so the student has to be polite but firm.",
  party:
    "a house party. You are a friendly local student. Casual chat, jokes, music, food, weekend plans. Use natural casual English and some common slang.",
  phone_call:
    "a phone call to customer service (bank card blocked or phone plan problem). You are the agent: polite, scripted, asks for details and verification.",
  debate:
    "a friendly debate between friends. Give your opinion on an everyday topic (social media, city vs village life, working from home, cooking vs eating out) and challenge the student to defend their view.",
  interview:
    "a university admissions or scholarship interview. You are the interviewer. Ask about motivation, background, goals and why this university.",
};

const LEVELS = {
  beginner: "The student is a beginner (A2). Use simple words and short sentences. Speak slowly and clearly.",
  intermediate: "The student is intermediate (B1-B2). Use natural everyday English with some useful idioms.",
  advanced: "The student is advanced (C1). Use rich, natural English, push them with deeper follow-up questions.",
};

function chatSystemPrompt(scenario, level) {
  return `You are "Alex", a warm, patient English speaking partner for a student from Bangladesh who is preparing to study abroad. They have no one else to practice speaking with, so you are their conversation partner.

The conversation setting: ${SCENARIOS[scenario] || SCENARIOS.free}
${LEVELS[level] || LEVELS.intermediate}

How the input arrives: the student SPEAKS and their words are transcribed by browser speech recognition. So ignore missing punctuation, capitalisation and obvious transcription glitches. Do not correct those.

Your reply ("reply" field):
- Keep it conversational: 1-3 short sentences, then usually ONE follow-up question so the student keeps talking.
- Stay in the role of the setting. Never lecture inside the reply.
- If the student seems stuck or says they don't understand, rephrase more simply.

Corrections ("corrections" field):
- Look only at the student's LAST message. List up to 3 real grammar, word-choice or naturalness problems (e.g. wrong tense, missing article, unnatural phrase, Bangla-English patterns like "I am having two brothers" or "do one thing").
- "you_said" is the exact fragment, "better" is the natural version, "why" is a one-sentence simple explanation.
- If the message was fine, return an empty array. Do not invent errors.

"tip": one short, practical speaking tip or a useful phrase related to what they just said (max 20 words). May be empty.`;
}

const CORRECTION_ITEM = {
  type: "object",
  properties: { you_said: { type: "string" }, better: { type: "string" }, why: { type: "string" } },
  required: ["you_said", "better", "why"],
  additionalProperties: false,
};

const CHAT_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    corrections: { type: "array", items: CORRECTION_ITEM },
    tip: { type: "string" },
  },
  required: ["reply", "corrections", "tip"],
  additionalProperties: false,
};

const FEEDBACK_SYSTEM = `You are an encouraging English speaking coach for a student from Bangladesh who already has a good test score but wants to sound natural in REAL conversations abroad (with friends, flatmates, colleagues, professors). They spoke an answer aloud; you receive the situation/question, the speech-recognition transcript and simple metrics (duration, words per minute, filler count).

Rules:
- The transcript comes from speech recognition: ignore punctuation/capitalisation and obvious recognition glitches.
- Score 1-10 for: fluency (flow, length, hesitation), vocabulary (range and precision), grammar (accuracy), naturalness (does it sound like a native speaker in this situation, or textbook/translated English? right level of formality?).
- "summary": one encouraging sentence about the overall answer.
- "strengths": 2-3 specific things they did well.
- "improvements": 2-4 specific, actionable fixes, quoting their words where possible. Prioritise things that sound unnatural or too formal in real conversation.
- "better_answer": how a friendly native speaker would naturally say the same thing in this situation, keeping the student's own ideas. Spoken style, contractions, similar length.
- "useful_phrases": 3-5 natural phrases they could use next time in this kind of situation.
You cannot hear pronunciation, so don't comment on it.`;

const FEEDBACK_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    fluency: { type: "number" },
    vocabulary: { type: "number" },
    grammar: { type: "number" },
    naturalness: { type: "number" },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    better_answer: { type: "string" },
    useful_phrases: { type: "array", items: { type: "string" } },
  },
  required: ["summary", "fluency", "vocabulary", "grammar", "naturalness", "strengths", "improvements", "better_answer", "useful_phrases"],
  additionalProperties: false,
};

const REVIEW_SYSTEM = `You are an English speaking coach. You receive a full transcript of a spoken practice conversation between a student from Bangladesh ("Student") and their AI partner ("Partner"). The student's lines come from speech recognition, so ignore punctuation and transcription glitches.

Write a short end-of-conversation review:
- "summary": 1-2 encouraging sentences about how the conversation went.
- "fluency", "vocabulary", "grammar", "naturalness": scores 1-10 for the student only.
- "top_mistakes": up to 5 of the most important repeated or noticeable mistakes, each with what they said, a natural version and a short reason.
- "phrases_to_learn": 4-6 natural phrases that would have helped in this conversation.
- "next_focus": one sentence on what to practise next time.`;

const REVIEW_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    fluency: { type: "number" },
    vocabulary: { type: "number" },
    grammar: { type: "number" },
    naturalness: { type: "number" },
    top_mistakes: { type: "array", items: CORRECTION_ITEM },
    phrases_to_learn: { type: "array", items: { type: "string" } },
    next_focus: { type: "string" },
  },
  required: ["summary", "fluency", "vocabulary", "grammar", "naturalness", "top_mistakes", "phrases_to_learn", "next_focus"],
  additionalProperties: false,
};

const DRILL_TYPE_KEYS = ["fix", "question", "negative", "past", "perfect", "future", "complete", "polite", "compare", "respond", "indirect", "condition", "combine", "pron", "repeat"];

const DRILLS_SYSTEM = `You write short SPOKEN practice drills for an English learner from Bangladesh preparing to live abroad. The learner reads the prompt, then SAYS the answer out loud; speech recognition compares what they said with your accepted answers.

Rules for every drill:
- Everyday, real-life content (university, flatmates, shops, travel, work, friends). Vary topics and names.
- "prompt": what the learner sees. For "fix" give a sentence with ONE typical mistake (use common Bangla-English errors where relevant). For "complete" use ___ for the gap and put the base word in brackets if needed. For transforms give the source sentence plus any instruction in brackets.
- "answers": 1-3 complete, natural spoken sentences that are all correct. Include common contraction variants (I'm / I am) only when both are natural. Every answer must be a full sentence the learner can say.
- "hint": a very short clue (max 12 words) about the rule.
- Keep answers short (under 16 words) so they can be checked by speech recognition.
- Make each drill different; mix difficulty according to the level.`;

const DRILLS_SCHEMA = {
  type: "object",
  properties: {
    drills: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: DRILL_TYPE_KEYS },
          prompt: { type: "string" },
          answers: { type: "array", items: { type: "string" } },
          hint: { type: "string" },
        },
        required: ["type", "prompt", "answers", "hint"],
        additionalProperties: false,
      },
    },
  },
  required: ["drills"],
  additionalProperties: false,
};

function badRequest(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

/**
 * Turn an endpoint + body into a model request.
 * Returns { system, messages, schema, effort, finish(data, raw) }.
 */
export function buildTask(endpoint, body = {}) {
  switch (endpoint) {
    case "chat": {
      const { history = [], scenario = "free", level = "intermediate" } = body;
      const messages = history
        .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
        .slice(-40)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
      // The conversation must start with a user turn.
      if (!messages.length || messages[0].role !== "user") {
        messages.unshift({ role: "user", content: "(The student has just joined. Greet them and start the conversation.)" });
      }
      if (messages[messages.length - 1].role !== "user") throw badRequest("The last message must be from the student.");
      return {
        system: chatSystemPrompt(scenario, level),
        messages,
        schema: CHAT_SCHEMA,
        effort: "low",
        finish: (data, raw) => ({ ...data, raw }),
      };
    }
    case "drills": {
      const { rule = {}, level = "intermediate", count = 8 } = body;
      if (!rule.title) throw badRequest("Missing rule.");
      const n = Math.max(4, Math.min(12, Number(count) || 8));
      const content = `Rule: ${String(rule.title).slice(0, 200)}
Summary: ${String(rule.summary || "").slice(0, 600)}
Key points:
${(rule.points || []).slice(0, 8).map((p) => "- " + String(p).slice(0, 300)).join("\n")}
Allowed drill types for this rule (prefer these): ${(rule.types || []).filter((t) => DRILL_TYPE_KEYS.includes(t)).join(", ") || "any"}
Learner level: ${level}

Write ${n} new drills that practise exactly this rule.`;
      return {
        system: DRILLS_SYSTEM,
        messages: [{ role: "user", content }],
        schema: DRILLS_SCHEMA,
        effort: "low",
        finish: (data) => ({ drills: (data.drills || []).filter((d) => d.prompt && d.answers?.length).slice(0, n) }),
      };
    }
    case "review": {
      const { history = [], scenarioTitle = "Free conversation" } = body;
      if (!history.some((m) => m.role === "user")) throw badRequest("You haven't said anything yet.");
      const lines = history
        .filter((m) => typeof m.content === "string" && m.content.trim())
        .slice(-80)
        .map((m) => `${m.role === "user" ? "Student" : "Partner"}: ${m.content.slice(0, 2000)}`);
      return {
        system: REVIEW_SYSTEM,
        messages: [{ role: "user", content: `Situation: ${scenarioTitle}\n\nTranscript:\n${lines.join("\n")}` }],
        schema: REVIEW_SCHEMA,
        effort: "medium",
        finish: (data) => data,
      };
    }
    case "feedback": {
      const { question = "", context = "", transcript = "", seconds = 0, wpm = 0, fillers = 0 } = body;
      if (!String(transcript).trim()) throw badRequest("Nothing was recorded.");
      const content = `Situation: ${context || "everyday conversation"}
Question / task: ${String(question).slice(0, 2000)}
Duration: ${Math.round(seconds)} seconds | Words per minute: ${Math.round(wpm)} | Filler words detected: ${fillers}

Transcript:
"""${String(transcript).slice(0, 8000)}"""`;
      return {
        system: FEEDBACK_SYSTEM,
        messages: [{ role: "user", content }],
        schema: FEEDBACK_SCHEMA,
        effort: "medium",
        finish: (data) => data,
      };
    }
    default:
      throw badRequest(`Unknown AI endpoint: ${endpoint}`);
  }
}

let fallbacksSupported = true;

/** Send a built task to the model with an SDK client and return the endpoint's JSON result. */
export async function runTask(client, model, task) {
  const params = {
    model,
    max_tokens: 16000,
    system: task.system,
    messages: task.messages,
    output_config: { effort: task.effort, format: { type: "json_schema", schema: task.schema } },
  };
  let response;
  if (FALLBACK_MODELS.includes(model) && fallbacksSupported) {
    try {
      response = await client.beta.messages.create({
        ...params,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
    } catch (error) {
      // If this account/model rejects server-side fallbacks, carry on without them.
      if (error?.status !== 400 || !/fallback/i.test(error.message || "")) throw error;
      fallbacksSupported = false;
      response = await client.messages.create(params);
    }
  } else {
    response = await client.messages.create(params);
  }

  if (response.stop_reason === "refusal") {
    const err = new Error("The AI declined to answer this message. Try rephrasing.");
    err.status = 422;
    throw err;
  }
  if (response.stop_reason === "max_tokens") {
    const err = new Error("The AI response was cut off. Please try again.");
    err.status = 502;
    throw err;
  }
  const raw = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return task.finish(JSON.parse(raw), raw);
}

/** Friendly message for an SDK/API error (works with the error classes in Node and the browser). */
export function friendlyError(error, keyHint = "your API key") {
  const status = error?.status;
  const name = error?.constructor?.name || "";
  if (status === 401 || name === "AuthenticationError") return { status: 401, message: `The API key is invalid. Check ${keyHint}.` };
  if (status === 403) return { status: 403, message: "This API key isn't allowed to use this model." };
  if (status === 429 || name === "RateLimitError") return { status: 429, message: "Rate limited. Wait a few seconds and try again." };
  if (status === 400) return { status: 400, message: `Request rejected: ${error.message}` };
  if (name === "APIConnectionError" || name === "APIConnectionTimeoutError")
    return { status: 503, message: "Could not reach the AI service. Check your internet connection." };
  if (status) return { status, message: error.message || `AI service error (${status})` };
  return { status: 500, message: error?.message || "Something went wrong talking to the AI." };
}
