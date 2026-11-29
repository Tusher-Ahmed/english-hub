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

- **Google Chrome or Microsoft Edge.** Speech recognition doesn't work in Firefox.
- A microphone (headphones with a mic work best, because the app won't hear its own voice)
- An internet connection. Chrome's speech recognition runs online.
- Node.js 18+ only if you want to run it locally.

## Publish on GitHub Pages (no server needed)

The whole site is in the `docs/` folder, so GitHub Pages can serve it directly:

1. On GitHub, open the repository → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/docs`**, then **Save**.
3. Wait 1–2 minutes. The site will be at `https://<your-username>.github.io/<repo-name>/`.

To use the AI partner on the published site, open **⚙️ Settings → AI partner**, paste your API key and press **Save & test**.
The key is saved only in that browser and sent only to the AI service.

## Run it locally

**Easy way (Windows):** double-click `start.bat`. It installs everything, creates `.env`, and opens the site.

**Manual way:**

```bash
npm install
copy .env.example .env      # (macOS/Linux: cp .env.example .env)
npm start
```

Then open **<http://localhost:3000>** in Chrome or Edge, and allow microphone access when the browser asks.

## Turn on the AI conversation partner (recommended)

Create an API key at <https://console.anthropic.com/>, then either:

- **In the browser (works everywhere, including GitHub Pages):** ⚙️ Settings → AI partner → paste the key → Save & test.
- **On the local server:** put `ANTHROPIC_API_KEY=sk-ant-...` in `.env` and restart. The key then stays on your computer's server.

The default model is `claude-opus-5-5`. To spend less, choose a cheaper model in Settings (or set `CLAUDE_MODEL=claude-haiku-5-5` in `.env`).

## Tips for the best results

- Turn on **Hands-free** (Settings). The mic starts by itself after your partner speaks and sends your answer when you pause, so it feels like a real conversation.
- Turn on **Listening challenge** to hide the partner's text, so you understand by ear like in real life.
- In Settings, choose the **accent** of the country you're going to (British, American, Australian, Canadian).
- Microsoft Edge has very natural "Online (Natural)" voices.
- Practise **every day for 20 minutes** rather than once a week for 2 hours.

## Project structure

```text
server.js                 Optional local server (serves docs/ and the /api endpoints)
docs/                     The website (published by GitHub Pages)
  index.html              App shell
  css/style.css           Styles (light + dark mode, mobile friendly)
  js/app.js               Router
  js/ai-core.js           AI prompts and requests (shared by server and browser)
  js/ai-browser.js        Calls the AI directly from the browser with the key in Settings
  js/speech.js            Text-to-speech, speech recognition, recorder
  js/scoring.js           Word-by-word matching and fluency metrics
  js/drills.js            Spoken drill runner with spaced repetition
  js/motion.js            Animations
  js/storage.js           Progress, streaks, settings (localStorage)
  js/ui.js                Shared widgets (phrase card, speaking box, feedback)
  js/data/                Lessons, rules, conversations, scenarios, topics, pronunciation
  js/views/               One file per page
```

To add your own lessons, rules or conversations, edit the files in `docs/js/data/`.
