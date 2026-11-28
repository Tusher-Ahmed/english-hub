// Text-to-speech and speech-to-text wrappers around the Web Speech API.
import { getSettings } from "./storage.js";
import { startMicMeter, stopMicMeter } from "./motion.js";

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export const support = {
  tts: "speechSynthesis" in window,
  stt: Boolean(Recognition),
};

let voicesCache = [];
function loadVoices() {
  if (!support.tts) return [];
  voicesCache = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
  return voicesCache;
}
if (support.tts) {
  loadVoices();
  speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

export function getVoices() {
  return voicesCache.length ? voicesCache : loadVoices();
}

function pickVoice() {
  const { voiceURI, accent } = getSettings();
  const voices = getVoices();
  if (voiceURI) {
    const v = voices.find((x) => x.voiceURI === voiceURI);
    if (v) return v;
  }
  const lang = accent || "en-US";
  // Prefer natural/online voices for the chosen accent.
  return (
    voices.find((v) => v.lang === lang && /natural|online|google/i.test(v.name)) ||
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    null
  );
}

/** Speak text aloud. Resolves when finished (or immediately if TTS is unavailable). */
export function speak(text, { rate, slow = false } = {}) {
  return new Promise((resolve) => {
    if (!support.tts || !text) return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice();
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = getSettings().accent || "en-US";
    }
    const base = rate ?? getSettings().rate ?? 1;
    u.rate = slow ? Math.max(0.5, base * 0.65) : base;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
    // Chrome sometimes pauses long utterances; keep it alive.
    const keepAlive = setInterval(() => {
      if (!speechSynthesis.speaking) return clearInterval(keepAlive);
      speechSynthesis.pause();
      speechSynthesis.resume();
    }, 10000);
    u.addEventListener("end", () => clearInterval(keepAlive));
  });
}

export function stopSpeaking() {
  if (support.tts) speechSynthesis.cancel();
}

/**
 * Listener wraps SpeechRecognition.
 *  - continuous: keep listening (auto-restarts after silence) until stop() is called.
 *  - onUpdate(finalText, interimText) is called as words arrive.
 *  - onEnd({ text, alternatives, error }) is called once when listening is over.
 */
export class Listener {
  constructor({ continuous = false, alternatives = 1, onUpdate, onEnd, onStart } = {}) {
    this.continuous = continuous;
    this.alternatives = alternatives;
    this.onUpdate = onUpdate || (() => {});
    this.onEnd = onEnd || (() => {});
    this.onStart = onStart || (() => {});
    this.finalText = "";
    this.altList = [];
    this.active = false;
    this.manualStop = false;
    this.error = null;
  }

  start() {
    if (!support.stt) {
      this.onEnd({ text: "", alternatives: [], error: "unsupported" });
      return;
    }
    stopSpeaking();
    this.finalText = "";
    this.altList = [];
    this.manualStop = false;
    this.error = null;
    this.active = true;
    startMicMeter();
    try {
      this._spawn();
    } catch (e) {
      this.active = false;
      stopMicMeter();
      this.onEnd({ text: "", alternatives: [], error: e.message || "start-failed" });
    }
  }

  _spawn() {
    const rec = new Recognition();
    this.rec = rec;
    rec.lang = getSettings().accent || "en-US";
    rec.continuous = this.continuous;
    rec.interimResults = true;
    rec.maxAlternatives = this.alternatives;

    rec.onstart = () => this.onStart();
    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          this.finalText = (this.finalText + " " + res[0].transcript).trim();
          for (let a = 0; a < res.length; a++) this.altList.push(res[a].transcript.trim());
        } else {
          interim += res[0].transcript;
        }
      }
      this.onUpdate(this.finalText, interim.trim());
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" && this.continuous) return; // keep going
      if (e.error === "aborted") return;
      this.error = e.error;
    };
    rec.onend = () => {
      const fatal = this.error === "not-allowed" || this.error === "service-not-allowed" || this.error === "audio-capture" || this.error === "network";
      if (this.continuous && !this.manualStop && !fatal) {
        // Chrome ends recognition after a pause; restart to keep listening.
        try {
          this._spawn();
          return;
        } catch {
          /* fall through */
        }
      }
      this.active = false;
      stopMicMeter();
      this.onEnd({ text: this.finalText, alternatives: this.altList, error: this.error });
    };
    rec.start();
  }

  stop() {
    this.manualStop = true;
    if (this.rec) {
      try {
        this.rec.stop();
      } catch {
        /* ignore */
      }
    }
  }
}

/**
 * Listen for one conversational turn. Keeps listening through short pauses and
 * finishes automatically after `silenceMs` of silence once you've started talking.
 * Returns { stop(), cancel() }. Calls onUpdate(final, interim) and onDone({ text, error, seconds }).
 */
export function listenTurn({ onUpdate, onDone, onStart, silenceMs = 2200, maxMs = 90000, autoStop = true } = {}) {
  let silenceTimer = null;
  let cancelled = false;
  const started = Date.now();
  const maxTimer = setTimeout(() => listener.stop(), maxMs);
  const listener = new Listener({
    continuous: true,
    onStart,
    onUpdate: (final, interim) => {
      onUpdate?.(final, interim);
      if (!autoStop) return;
      clearTimeout(silenceTimer);
      if ((final + interim).trim()) silenceTimer = setTimeout(() => listener.stop(), silenceMs);
    },
    onEnd: ({ text, error }) => {
      clearTimeout(silenceTimer);
      clearTimeout(maxTimer);
      if (cancelled) return;
      onDone?.({ text, error, seconds: (Date.now() - started) / 1000 });
    },
  });
  listener.start();
  return {
    stop: () => listener.stop(),
    cancel: () => {
      cancelled = true;
      listener.stop();
    },
  };
}

export function micErrorMessage(err) {
  switch (err) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was blocked. Click the 🔒 icon in the address bar and allow the microphone.";
    case "audio-capture":
      return "No microphone was found. Plug one in or check Windows sound settings.";
    case "network":
      return "Speech recognition needs an internet connection (Chrome sends audio to Google to transcribe).";
    case "no-speech":
      return "I didn't hear anything. Speak a little louder and closer to the mic.";
    case "unsupported":
      return "This browser has no speech recognition. Please use Google Chrome or Microsoft Edge.";
    default:
      return err ? `Speech recognition error: ${err}` : "";
  }
}

/** Simple audio recorder so the learner can hear themselves. */
export class Recorder {
  async start() {
    this.chunks = [];
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mr = new MediaRecorder(this.stream);
    this.mr.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.mr.start();
  }
  stop() {
    return new Promise((resolve) => {
      if (!this.mr || this.mr.state === "inactive") return resolve(null);
      this.mr.onstop = () => {
        this.stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(this.chunks, { type: this.mr.mimeType || "audio/webm" });
        resolve(URL.createObjectURL(blob));
      };
      this.mr.stop();
    });
  }
}
