// Motion helpers: stagger, count-up, confetti, shake, floating XP, and a live mic level meter.
// Motion identity: signature ease (0.2,0,0,1) · durations 150 / 280 / 500ms · entrance = rise + fade.

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const EASE_OUT = "cubic-bezier(0.2, 0, 0, 1)";

/** Micro-cascade entrance for children of list-like containers (total budget < 400ms). */
const STAGGER_SELECTORS = [
  ".grid.cards", ".plan", ".lesson-list", ".phrases", ".history", ".stats-row",
  ".pairs", ".chart-area", ".unit-list", ".tips", ".bands", ".metrics", ".chips",
];
export function stagger(root = document) {
  root.querySelectorAll(STAGGER_SELECTORS.join(",")).forEach((list) => {
    [...list.children].forEach((child, i) => {
      if (child.classList.contains("goal-line")) return;
      child.style.setProperty("--i", Math.min(i, 10));
      child.classList.add("stagger-item");
    });
  });
}

/** Animate a number from 0 to its value. */
export function countUp(el, to, { duration = 800, suffix = "", decimals = 0 } = {}) {
  if (reducedMotion() || !Number.isFinite(to)) {
    el.textContent = (Number.isFinite(to) ? to.toFixed(decimals) : to) + suffix;
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
    el.textContent = (to * eased).toFixed(decimals) + suffix;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Count up every [data-count] element inside root. */
export function countAll(root = document) {
  root.querySelectorAll("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    countUp(el, to, { suffix: el.dataset.suffix || "", duration: Number(el.dataset.duration) || 800 });
  });
}

const CONFETTI_COLORS = ["#6366f1", "#a855f7", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#f43f5e"];

/** Confetti burst from a point (or an element's centre). */
export function confetti(origin, { count = 70, spread = 1 } = {}) {
  if (reducedMotion()) return;
  let x = window.innerWidth / 2, y = window.innerHeight / 3;
  if (origin instanceof Element) {
    const r = origin.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 2;
  } else if (origin && typeof origin.x === "number") {
    ({ x, y } = origin);
  }
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  document.body.appendChild(layer);
  let alive = count;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    const size = 6 + Math.random() * 7;
    p.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size * (Math.random() > 0.5 ? 0.45 : 1)}px;background:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};border-radius:${Math.random() > 0.6 ? "50%" : "2px"}`;
    layer.appendChild(p);
    const angle = (Math.random() * Math.PI * 1.2 - Math.PI * 1.1) * spread; // mostly upward arc
    const power = 140 + Math.random() * 260;
    const dx = Math.cos(angle) * power;
    const dy = Math.sin(angle) * power;
    const rot = (Math.random() - 0.5) * 900;
    const dur = 1000 + Math.random() * 700;
    // Arc: burst out & up, then fall with gravity (keyframe at the apex keeps the path curved).
    p.animate(
      [
        { transform: "translate(-50%,-50%) translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: `translate(-50%,-50%) translate(${dx * 0.75}px, ${dy * 0.75}px) rotate(${rot * 0.5}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(-50%,-50%) translate(${dx}px, ${dy + 380}px) rotate(${rot}deg)`, opacity: 0 },
      ],
      { duration: dur, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)", fill: "forwards" }
    ).onfinish = () => {
      p.remove();
      if (--alive === 0) layer.remove();
    };
  }
}

/** Firm horizontal shake for errors (no overshoot). */
export function shake(el) {
  if (!el || reducedMotion()) return;
  el.animate(
    [{ transform: "translateX(0)" }, { transform: "translateX(-10px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(0)" }],
    { duration: 360, easing: "ease-in-out" }
  );
}

/** Success pop with a bounce settle. */
export function pop(el) {
  if (!el || reducedMotion()) return;
  el.animate(
    [{ transform: "scale(0.6)", opacity: 0 }, { transform: "scale(1.12)", opacity: 1, offset: 0.6 }, { transform: "scale(1)" }],
    { duration: 420, easing: "cubic-bezier(0.175, 0.885, 0.32, 1.275)" }
  );
}

/** "+25 XP" chip that floats up and fades. */
export function floatXP(xp, anchor) {
  const chip = document.createElement("div");
  chip.className = "xp-float";
  chip.textContent = `+${xp} XP ⭐`;
  document.body.appendChild(chip);
  let x = window.innerWidth - 120, y = 80;
  if (anchor) {
    const r = anchor.getBoundingClientRect();
    if (r.width) { x = r.left + r.width / 2; y = r.top; }
  }
  chip.style.left = x + "px";
  chip.style.top = y + "px";
  const anim = chip.animate(
    [
      { transform: "translate(-50%, 0) scale(0.6)", opacity: 0 },
      { transform: "translate(-50%, -24px) scale(1.08)", opacity: 1, offset: 0.25 },
      { transform: "translate(-50%, -34px) scale(1)", opacity: 1, offset: 0.7 },
      { transform: "translate(-50%, -60px) scale(0.95)", opacity: 0 },
    ],
    { duration: reducedMotion() ? 1200 : 1600, easing: EASE_OUT, fill: "forwards" }
  );
  anim.onfinish = () => chip.remove();
}

/** Move the sliding nav indicator to the active link. */
export function moveNavIndicator() {
  const nav = document.getElementById("nav");
  const ind = nav?.querySelector(".nav-indicator");
  const active = nav?.querySelector("a.active");
  if (!ind) return;
  if (!active) { ind.style.opacity = "0"; return; }
  const horizontal = getComputedStyle(nav).flexDirection === "row";
  ind.style.opacity = "1";
  if (horizontal) {
    ind.style.transform = `translateX(${active.offsetLeft}px)`;
    ind.style.width = active.offsetWidth + "px";
    ind.style.height = "";
  } else {
    ind.style.transform = `translateY(${active.offsetTop}px)`;
    ind.style.height = active.offsetHeight + "px";
    ind.style.width = "";
  }
}

// ---------- Live microphone level (drives --mic CSS variable, 0..1) ----------
let meterUsers = 0;
let meter = null; // { stream, ctx, raf }
let meterStarting = null;

export async function startMicMeter() {
  meterUsers++;
  if (meter || meterStarting || !navigator.mediaDevices?.getUserMedia) return;
  meterStarting = (async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (meterUsers === 0) { stream.getTracks().forEach((t) => t.stop()); return; }
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      const rootStyle = document.documentElement.style;
      let smooth = 0;
      const loop = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
        const level = Math.min(1, Math.sqrt(sum / data.length) * 5);
        smooth = smooth * 0.72 + level * 0.28; // soften jitter
        rootStyle.setProperty("--mic", smooth.toFixed(3));
        meter.raf = requestAnimationFrame(loop);
      };
      meter = { stream, ctx, raf: 0 };
      loop();
    } catch {
      /* meter is decoration only – ignore failures */
    } finally {
      meterStarting = null;
    }
  })();
}

export function stopMicMeter() {
  meterUsers = Math.max(0, meterUsers - 1);
  if (meterUsers > 0 || !meter) return;
  cancelAnimationFrame(meter.raf);
  meter.stream.getTracks().forEach((t) => t.stop());
  meter.ctx.close().catch(() => {});
  meter = null;
  document.documentElement.style.setProperty("--mic", "0");
}
