// Browser mode: call the API directly with the key saved in Settings (used on GitHub Pages,
// where there is no server). The key is stored only in this browser's localStorage.
import { DEFAULT_MODEL, buildTask, runTask, friendlyError } from "./ai-core.js";

const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.14.0/+esm";
let cached = null; // { key, client }

async function getClient(apiKey) {
  if (cached && cached.key === apiKey) return cached.client;
  const { default: Anthropic } = await import(SDK_URL);
  // The key belongs to the person using this browser – it is never sent anywhere except the API.
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  cached = { key: apiKey, client };
  return client;
}

export async function browserAI(endpoint, body, { apiKey, model }) {
  if (!apiKey) throw new Error("Add your API key in Settings to use the AI partner.");
  try {
    const client = await getClient(apiKey);
    return await runTask(client, model || DEFAULT_MODEL, buildTask(endpoint, body));
  } catch (error) {
    if (error instanceof TypeError && /import|module|fetch/i.test(error.message)) {
      throw new Error("Couldn't load the AI library. Check your internet connection.");
    }
    throw new Error(friendlyError(error, "the API key in Settings").message);
  }
}

/** Quick check that a key works. Resolves to true or throws a friendly error. */
export async function testKey(apiKey, model) {
  await browserAI("chat", { history: [{ role: "user", content: "Hi!" }], scenario: "free", level: "intermediate" }, { apiKey, model });
  return true;
}
