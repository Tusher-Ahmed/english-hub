// Settings: voice, accent, speed, goals, mic test, backup.
import { esc, toast, ai, refreshAIMode } from "../ui.js";
import { speak, getVoices, Listener, micErrorMessage, support } from "../speech.js";
import { getSettings, setSettings, exportData, importData, resetAll } from "../storage.js";

export default function settingsView(root) {
  const s = getSettings();
  root.innerHTML = `
    <h1>⚙️ Settings</h1>

    <div class="card form">
      <h3>🔊 Voice</h3>
      <label>Accent
        <select id="accent">
          <option value="en-US">American (en-US)</option>
          <option value="en-GB">British (en-GB)</option>
          <option value="en-AU">Australian (en-AU)</option>
          <option value="en-CA">Canadian (en-CA)</option>
        </select>
      </label>
      <label>Voice <select id="voice"></select></label>
      <label>Speaking speed: <b id="rateVal">${s.rate}</b>
        <input type="range" id="rate" min="0.6" max="1.3" step="0.05" value="${s.rate}" />
      </label>
      <button class="btn" id="testVoice">▶ Test voice</button>
      <p class="muted small">Tip: Microsoft Edge has very natural “Online (Natural)” voices. The accent also sets what the speech recogniser expects.</p>
    </div>

    <div class="card form">
      <h3>💬 Conversation</h3>
      <label>Level for AI partner
        <select id="level">
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </label>
      <label class="check"><input type="checkbox" id="hands" ${s.handsFree !== false ? "checked" : ""}/> Hands-free conversation (auto mic, sends when you pause)</label>
      <label class="check"><input type="checkbox" id="hide" ${s.hideText ? "checked" : ""}/> Listening challenge (hide partner text until tapped)</label>
      <label>Daily goal (minutes)
        <input type="number" id="goal" min="5" max="180" step="5" value="${s.dailyGoalMin}" />
      </label>
    </div>

    <div class="card form" id="aiCard">
      <h3>🤖 AI partner</h3>
      <p class="muted">Status: <b id="aiStatus"></b></p>
      <p class="muted small">Paste your API key from <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a>. It's saved <b>only in this browser</b> and sent only to the AI service – never to GitHub or anywhere else. Don't save it on a shared computer.</p>
      <label>API key
        <input type="password" id="apiKey" placeholder="sk-ant-..." autocomplete="off" spellcheck="false" />
      </label>
      <label>Model
        <select id="aiModel">
          <option value="claude-opus-5-5">Opus 5.5 – best quality</option>
          <option value="claude-sonnet-5-5">Sonnet 5.5 – fast and cheaper</option>
          <option value="claude-haiku-5-5">Haiku 5.5 – cheapest</option>
        </select>
      </label>
      <div class="row">
        <button class="btn primary" id="saveKey">💾 Save & test</button>
        <button class="btn danger" id="removeKey">Remove key</button>
      </div>
    </div>

    <div class="card form">
      <h3>🎤 Microphone test</h3>
      <p class="muted">${support.stt ? "Say something and check it's understood." : esc(micErrorMessage("unsupported"))}</p>
      <button class="btn primary" id="micTest" ${support.stt ? "" : "disabled"}>🎤 Test microphone</button>
      <p id="micOut" class="heard"></p>
    </div>

    <div class="card form">
      <h3>💾 Your data</h3>
      <p class="muted">Progress is saved in this browser only. Export a backup to move it to another computer.</p>
      <div class="row">
        <button class="btn" id="export">⬇ Export backup</button>
        <label class="btn">⬆ Import backup <input type="file" id="import" accept=".json,application/json" hidden /></label>
        <button class="btn danger" id="reset">🗑 Reset everything</button>
      </div>
    </div>`;

  const $ = (id) => root.querySelector("#" + id);
  $("accent").value = s.accent;
  $("level").value = s.level || "intermediate";

  function fillVoices() {
    const accent = $("accent").value;
    const voices = getVoices();
    const matching = voices.filter((v) => v.lang === accent);
    const others = voices.filter((v) => v.lang !== accent);
    $("voice").innerHTML =
      `<option value="">Automatic (best for accent)</option>` +
      [...matching, ...others].map((v) => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`).join("");
    $("voice").value = getSettings().voiceURI || "";
  }
  fillVoices();
  if (support.tts) speechSynthesis.addEventListener?.("voiceschanged", fillVoices);

  $("accent").addEventListener("change", (e) => { setSettings({ accent: e.target.value, voiceURI: "" }); fillVoices(); });
  $("voice").addEventListener("change", (e) => setSettings({ voiceURI: e.target.value }));
  $("rate").addEventListener("input", (e) => { $("rateVal").textContent = e.target.value; setSettings({ rate: Number(e.target.value) }); });
  $("testVoice").addEventListener("click", () => speak("Hi there! How's it going? I'm really glad you're practising your English today."));
  $("level").addEventListener("change", (e) => setSettings({ level: e.target.value }));
  $("hands").addEventListener("change", (e) => setSettings({ handsFree: e.target.checked }));
  $("hide").addEventListener("change", (e) => setSettings({ hideText: e.target.checked }));
  $("goal").addEventListener("change", (e) => setSettings({ dailyGoalMin: Math.max(5, Number(e.target.value) || 20) }));

  // ---- AI key ----
  function showAIStatus() {
    $("aiStatus").textContent = ai.mode === "server"
      ? `✅ On – using the key on the local server (${ai.model})`
      : ai.mode === "browser"
        ? `✅ On – using your saved key (${ai.model})`
        : "❌ Off – add a key below";
  }
  $("apiKey").value = getSettings().apiKey ? "••••••••••••••••" : "";
  $("aiModel").value = getSettings().aiModel || "claude-opus-5-5";
  showAIStatus();
  $("aiModel").addEventListener("change", (e) => { setSettings({ aiModel: e.target.value }); refreshAIMode(); showAIStatus(); });
  $("saveKey").addEventListener("click", async () => {
    const typed = $("apiKey").value.trim();
    const key = typed.startsWith("•") ? getSettings().apiKey : typed;
    if (!key) return toast("Paste your API key first");
    const btn = $("saveKey");
    btn.disabled = true;
    btn.textContent = "⏳ Testing…";
    try {
      const { testKey } = await import("../ai-browser.js");
      await testKey(key, $("aiModel").value);
      setSettings({ apiKey: key, aiModel: $("aiModel").value });
      refreshAIMode();
      $("apiKey").value = "••••••••••••••••";
      toast("✅ Key works – the AI partner is on!");
    } catch (err) {
      toast("❌ " + err.message, 5000);
    } finally {
      btn.disabled = false;
      btn.textContent = "💾 Save & test";
      showAIStatus();
    }
  });
  $("removeKey").addEventListener("click", () => {
    setSettings({ apiKey: "" });
    $("apiKey").value = "";
    refreshAIMode();
    showAIStatus();
    toast("Key removed from this browser");
  });

  $("micTest").addEventListener("click", () => {
    const out = $("micOut");
    new Listener({
      onStart: () => (out.textContent = "Listening… say something!"),
      onUpdate: (f, i) => (out.textContent = `${f} ${i}`),
      onEnd: ({ text, error }) => (out.textContent = text ? `✅ I heard: “${text}”` : `❌ ${micErrorMessage(error || "no-speech")}`),
    }).start();
  });

  $("export").addEventListener("click", () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `speaking-coach-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("import").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      importData(await file.text());
      refreshAIMode();
      toast("Backup imported ✅");
      settingsView(root);
    } catch (err) {
      toast("Import failed: " + err.message);
    }
  });
  $("reset").addEventListener("click", () => {
    if (confirm("Delete all progress, streaks and saved phrases? This cannot be undone.")) {
      resetAll();
      toast("Everything was reset.");
      settingsView(root);
    }
  });
}
