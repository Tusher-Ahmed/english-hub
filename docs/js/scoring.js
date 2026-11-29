// Compare what the learner said with a target sentence, and measure fluency.

const CONTRACTIONS = {
  "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "he's": "he is",
  "she's": "she is", "it's": "it is", "that's": "that is", "there's": "there is", "what's": "what is",
  "where's": "where is", "who's": "who is", "how's": "how is", "let's": "let us",
  "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
  "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will", "it'll": "it will",
  "he'll": "he will", "she'll": "she will",
  "i'd": "i would", "you'd": "you would", "we'd": "we would", "they'd": "they would", "he'd": "he would", "she'd": "she would",
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "can not", "cannot": "can not",
  "won't": "will not", "wouldn't": "would not", "shouldn't": "should not", "couldn't": "could not",
  "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
  "haven't": "have not", "hasn't": "has not", "hadn't": "had not", "gonna": "going to", "wanna": "want to",
};

const NUMBERS = {
  "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven",
  "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "15": "fifteen", "20": "twenty",
  "30": "thirty", "50": "fifty", "100": "hundred",
};

export function normalizeWords(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => {
      w = w.replace(/^'+|'+$/g, "");
      if (CONTRACTIONS[w]) return CONTRACTIONS[w].split(" ");
      if (NUMBERS[w]) return [NUMBERS[w]];
      return w ? [w] : [];
    });
}

/** Original target words (for display) aligned with normalized tokens. */
function displayTokens(text) {
  return String(text || "").split(/\s+/).filter(Boolean);
}

/**
 * Word-level comparison using longest common subsequence.
 * Returns { score 0-100, words: [{ text, ok }], missed: [...] }
 */
export function compareSentence(target, spoken) {
  const shown = displayTokens(target);
  // Map each shown word to its normalized pieces.
  const pieces = shown.map((w) => normalizeWords(w));
  const tgt = pieces.flat();
  const said = normalizeWords(spoken);
  if (!tgt.length) return { score: 0, words: [], missed: [], extraWords: [] };

  const n = tgt.length, m = said.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = tgt[i] === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const matched = new Array(n).fill(false);
  const usedSaid = new Array(m).fill(false);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (tgt[i] === said[j]) { matched[i] = true; usedSaid[j] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const extraWords = said.filter((w, idx) => !usedSaid[idx] && !SPOKEN_FILLERS.has(w));

  let k = 0;
  const words = shown.map((text, idx) => {
    const count = pieces[idx].length;
    let ok = true;
    for (let c = 0; c < count; c++) if (!matched[k + c]) ok = false;
    k += count;
    return { text, ok: count === 0 ? true : ok };
  });
  const hits = matched.filter(Boolean).length;
  // Small penalty for lots of extra words.
  const extra = Math.max(0, m - n);
  const score = Math.max(0, Math.round((hits / n) * 100 - extra * 2));
  return { score, words, missed: words.filter((w) => !w.ok).map((w) => w.text), extraWords };
}

const SPOKEN_FILLERS = new Set(["um", "umm", "uh", "uhh", "er", "erm", "ah", "hmm", "well", "so", "okay", "ok", "oh"]);

/** Does any recognised alternative contain the target word? */
export function wordRecognized(target, alternatives) {
  const t = normalizeWords(target).join(" ");
  return alternatives.some((alt) => {
    const a = normalizeWords(alt).join(" ");
    return a === t || (" " + a + " ").includes(" " + t + " ");
  });
}

const FILLERS = ["um", "umm", "uh", "uhh", "er", "erm", "ah", "hmm", "like", "you know", "basically", "actually", "i mean", "kind of", "sort of", "so yeah"];
const CONNECTORS = [
  "because", "however", "although", "for example", "for instance", "moreover", "in addition", "on the other hand",
  "as a result", "therefore", "firstly", "secondly", "finally", "in my opinion", "personally", "while", "whereas",
  "not only", "as well as", "that's why", "which means", "in contrast", "to be honest", "overall", "in conclusion",
  "apart from", "besides", "unless", "since", "so that", "even though",
];

function countPhrase(text, phrase) {
  const re = new RegExp(`\\b${phrase.replace(/\s+/g, "\\s+")}\\b`, "gi");
  return (text.match(re) || []).length;
}

/** Fluency metrics for free speech. */
export function analyzeSpeech(text, seconds) {
  const clean = String(text || "").toLowerCase();
  const words = normalizeWords(text);
  const count = words.length;
  const minutes = Math.max(seconds, 1) / 60;
  const wpm = count ? Math.round(count / minutes) : 0;

  const fillerHits = {};
  let fillers = 0;
  for (const f of FILLERS) {
    const c = countPhrase(clean, f);
    if (c) { fillerHits[f] = c; fillers += c; }
  }
  const connectorsUsed = CONNECTORS.filter((c) => countPhrase(clean, c) > 0);
  const unique = new Set(words);
  const variety = count ? Math.round((unique.size / count) * 100) : 0;
  const longWords = [...unique].filter((w) => w.length >= 8);

  // Repeated words (excluding very common ones) hint at limited vocabulary.
  const STOP = new Set("the a an and or but to of in on at for is are was were be been it i you he she we they my your this that with as so very really just do did have has had not no yes can will would there their them me".split(" "));
  const freq = {};
  for (const w of words) if (!STOP.has(w) && w.length > 2) freq[w] = (freq[w] || 0) + 1;
  const repeated = Object.entries(freq).filter(([, c]) => c >= 3).sort((a, b) => b[1] - a[1]).slice(0, 5);

  let paceLabel = "—";
  if (count) {
    if (wpm < 80) paceLabel = "Slow – try to keep talking without long pauses";
    else if (wpm < 110) paceLabel = "A bit slow – good for clarity, push a little more";
    else if (wpm <= 160) paceLabel = "Natural pace 👍";
    else paceLabel = "Fast – slow down a little for clarity";
  }

  return { count, wpm, fillers, fillerHits, connectorsUsed, variety, longWords, repeated, paceLabel, seconds };
}
