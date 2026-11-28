# 🎙️ English Speaking Coach

A personal website for practising **spoken English conversation** when you don't have a speaking partner.
You speak into your microphone, the app listens, answers you by voice, and corrects your mistakes.

## What's inside

| Section | What you do |
|---|---|
| **🏠 Today** | A daily plan (warm-up → lesson → conversation → free talk), streak, daily-minutes goal and a question of the day. |
| **💬 Talk with Partner** | A real, hands-free voice conversation with an AI partner in 14 situations: friend, new classmate, flatmate, barista, party, group project, professor, job interview, co-worker, doctor, landlord, customer service, debate and admission interview. You get gentle corrections after each turn and a full review at the end. *(Needs an API key – see below.)* |
| **🎭 Conversations** | 12 scripted real-life dialogues that work **offline**. The partner speaks, you reply in your own words, then you see natural example answers. |
| **🧭 Learning Path** | 6 units / 30 step-by-step lessons, from introducing yourself to natural conversation, idioms and slang. Each lesson: learn → listen and repeat (scored word by word) → speak freely. |
| **📘 Rules** | The 20 essential rules for speaking: tenses (present, past, present perfect, future), questions, polite questions, he/she and subject–verb agreement, conditionals, comparisons, articles, countable/uncountable, in/on/at, -ing vs to, politeness, **common Bangla-English mistakes**, short answers and question tags, fillers and linking, -ed and -s endings, silent letters, stress and intonation. Each rule has a simple explanation, examples to repeat, common mistakes and spoken drills. |
| **🏋️ Practice Gym** | 167 spoken drills (fix the mistake, make a question, say it in the past, make it polite…). Your answers are checked by speech. Spaced repetition brings back what you got wrong, and a "My mistakes" round reviews them. With the AI on: unlimited new drills for any rule. |
| **🗣️ Topic Talk** | 60 real conversation questions in 10 topics. Records you, plays it back and measures pace, filler words, linking words and vocabulary variety. |
| **👄 Pronunciation** | Minimal pairs and sentences for sounds that are hard for Bangla speakers (v/b, w/v, th, s/sh, s/z, i/ee, f/p, r/l), connected speech and word stress. |
| **⭐ Phrasebook** | Every phrase or correction you star, ready to practise again. |
| **📈 Progress** | Streak, minutes per day, lessons and conversations completed, and history. |

Your progress is saved in your browser (localStorage). Nothing is uploaded except
the text you send to the AI partner.

## Requirements

- **Node.js 18+** (you have it if `node --version` works)
- **Google Chrome or Microsoft Edge.** Speech recognition doesn't work in Firefox.
- A microphone (headphones with a mic work best, because the app won't hear its own voice)
- An internet connection. Chrome's speech recognition runs online.

## Run it

**Easy way (Windows):** double-click `start.bat`. It installs everything, creates `.env`, and opens the site.

**Manual way:**

```bash
npm install
copy .env.example .env      # (macOS/Linux: cp .env.example .env)
npm start
```

Then open **http://localhost:3000** in Chrome or Edge, and allow microphone access when the browser asks.

## Turn on the AI conversation partner (recommended)

1. Create an API key at https://console.anthropic.com/
2. Open `.env` and set:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
3. Restart the server.

It uses `claude-opus-5-5` by default. To spend less, set `CLAUDE_MODEL=claude-haiku-5-5` in `.env`.
Keep your API key in `.env`. It stays on the server and never reaches the browser.

## Tips for the best results

- Turn on **Hands-free** (Settings). The mic starts by itself after your partner speaks and sends your answer when you pause, so it feels like a real conversation.
- Turn on **Listening challenge** to hide the partner's text, so you understand by ear like in real life.
- In Settings, choose the **accent** of the country you're going to (British, American, Australian, Canadian).
- Microsoft Edge has very natural "Online (Natural)" voices.
- Practise **every day for 20 minutes** rather than once a week for 2 hours.

## Project structure

```
server.js                 Express server + Claude API endpoints (/api/chat, /api/review, /api/feedback)
public/
  index.html              App shell
  css/style.css           Styles (light + dark mode, mobile friendly)
  js/app.js               Router
  js/speech.js            Text-to-speech, speech recognition, recorder
  js/scoring.js           Word-by-word matching and fluency metrics
  js/storage.js           Progress, streaks, settings (localStorage)
  js/ui.js                Shared widgets (phrase card, speaking box, feedback)
  js/data/                Lessons, conversations, scenarios, topics, pronunciation
  js/views/               One file per page
```

To add your own lessons or conversations, edit the files in `public/js/data/`.
