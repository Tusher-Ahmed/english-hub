// Phrasebook: phrases you saved (⭐) from lessons, conversations and AI corrections.
import { el, phraseCard } from "../ui.js";
import { getState, removePhrase } from "../storage.js";

export default function phrasebookView(root) {
  const list = getState().phrasebook;
  root.innerHTML = `
    <h1>⭐ Phrasebook</h1>
    <p class="lead">Phrases you saved. Review them often – say each one out loud until it feels like your own.</p>
    ${list.length ? "" : `<div class="card"><p>No phrases yet. Tap ⭐ next to any phrase or correction to save it here.</p></div>`}
    <div class="phrases" id="list"></div>`;
  const box = root.querySelector("#list");
  list.forEach((p) => {
    const wrap = el(`<div class="pb-item"></div>`);
    wrap.appendChild(phraseCard(p.text, { note: `${p.source ? p.source + " · " : ""}${p.at}`, saveable: false }));
    const del = el(`<button class="btn ghost small pb-del" title="Remove">🗑 Remove</button>`);
    del.addEventListener("click", () => {
      removePhrase(p.text);
      wrap.remove();
    });
    wrap.appendChild(del);
    box.appendChild(wrap);
  });
}
