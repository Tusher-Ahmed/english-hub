import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { DEFAULT_MODEL, buildTask, runTask, friendlyError } from "./docs/js/ai-core.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.join(here, "docs"); // the static site (also what GitHub Pages publishes)
const PORT = Number(process.env.PORT) || 3000;
const MODEL = process.env.CLAUDE_MODEL || DEFAULT_MODEL;
const AI_ENABLED = Boolean(process.env.ANTHROPIC_API_KEY);

const client = AI_ENABLED ? new Anthropic() : null;
const app = express();
app.use(express.json({ limit: "200kb" }));
app.use(express.static(SITE));

app.get("/api/status", (req, res) => {
  res.json({ ai: AI_ENABLED, model: AI_ENABLED ? MODEL : null });
});

// POST /api/chat | /api/drills | /api/review | /api/feedback – see docs/js/ai-core.js for the request bodies.
app.post("/api/:endpoint", async (req, res) => {
  if (!AI_ENABLED) {
    return res.status(503).json({ error: "AI partner is off. Add ANTHROPIC_API_KEY to the .env file (or your key in Settings) and restart." });
  }
  try {
    const task = buildTask(req.params.endpoint, req.body || {});
    res.json(await runTask(client, MODEL, task));
  } catch (error) {
    const { status, message } = friendlyError(error, "ANTHROPIC_API_KEY in the .env file");
    console.error("[AI error]", status, error?.message || error);
    res.status(status).json({ error: message });
  }
});

// SPA fallback
app.get(/^\/(?!api\/).*/, (req, res) => {
  res.sendFile(path.join(SITE, "index.html"));
});

app.listen(PORT, () => {
  console.log(`\n  English Speaking Coach is running:  http://localhost:${PORT}`);
  console.log(`  AI partner: ${AI_ENABLED ? `ON (${MODEL})` : "OFF (add ANTHROPIC_API_KEY to .env, or paste a key in Settings)"}`);
  console.log("  Open it in Google Chrome or Microsoft Edge for speech recognition.\n");
});
