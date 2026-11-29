// Pronunciation groups focused on sounds that are commonly difficult for Bangla speakers.
export const SOUND_GROUPS = [
  {
    id: "v-b", title: "V vs B / Bh", icon: "🅥",
    desc: "Bangla has no /v/ sound, so “very” often becomes “bery” or “bhery”.",
    how: "For /v/, gently bite your bottom lip with your top teeth and push air out with voice. For /b/, close both lips completely.",
    pairs: [["very", "berry"], ["vote", "boat"], ["vest", "best"], ["van", "ban"], ["curve", "curb"]],
    sentences: ["Victor values his very valuable violin.", "I have a very busy evening with my visitors.", "We visited the village by van."],
  },
  {
    id: "w-v", title: "W vs V", icon: "🅦",
    desc: "Many speakers mix these up: “wine” and “vine” sound the same.",
    how: "For /w/, round your lips like you're saying “oo” – teeth don't touch the lip. For /v/, top teeth touch the bottom lip.",
    pairs: [["wine", "vine"], ["west", "vest"], ["wet", "vet"], ["while", "vile"], ["worse", "verse"]],
    sentences: ["We went west in the winter.", "Would you like a glass of water?", "The weather was wonderful on Wednesday."],
  },
  {
    id: "th-voiceless", title: "TH (think, three)", icon: "👅",
    desc: "“Three” often becomes “tree” and “thank” becomes “tank”.",
    how: "Put the tip of your tongue lightly between your teeth and blow air out softly. No voice.",
    pairs: [["three", "tree"], ["thin", "tin"], ["thank", "tank"], ["thick", "tick"], ["both", "boat"]],
    sentences: ["I think there are three things to thank him for.", "My birthday is on the thirtieth of this month.", "Thanks for the thoughtful gift."],
  },
  {
    id: "th-voiced", title: "TH (this, they)", icon: "🗣️",
    desc: "“They” often becomes “day” or “de”.",
    how: "Same tongue position as “think”, but turn your voice on – you should feel a buzz on your tongue.",
    pairs: [["they", "day"], ["then", "den"], ["those", "doze"], ["breathe", "breed"], ["though", "dough"]],
    sentences: ["This is the other one.", "They said that they would be there together.", "My brother and father love the weather here."],
  },
  {
    id: "s-sh", title: "S vs SH", icon: "🐍",
    desc: "“See” and “she” can sound the same, which can cause confusion.",
    how: "For /s/, tongue behind the top teeth, lips spread – a thin hiss. For /ʃ/, round your lips and pull the tongue back – a wider “shh”.",
    pairs: [["see", "she"], ["sip", "ship"], ["sort", "short"], ["mass", "mash"], ["sell", "shell"]],
    sentences: ["She sells seashells by the seashore.", "Should I sit in the shade?", "The ship sails on Sunday."],
  },
  {
    id: "s-z", title: "S vs Z", icon: "⚡",
    desc: "Final -s in plurals is often /z/: “dogs”, “plays”. Bangla speakers often say a hard /s/ or /j/.",
    how: "Same mouth position for both. /z/ is /s/ with your voice on – feel a buzz in your throat.",
    pairs: [["sip", "zip"], ["sue", "zoo"], ["price", "prize"], ["bus", "buzz"], ["place", "plays"]],
    sentences: ["The zoo is closed on Thursdays.", "She was busy with her zoology exams.", "His dogs love easy days."],
  },
  {
    id: "i-ee", title: "Short i vs long ee", icon: "🐑",
    desc: "“Ship” vs “sheep”, “live” vs “leave” – the vowel length changes the meaning.",
    how: "Long /iː/: smile, tense lips, hold it longer. Short /ɪ/: relaxed mouth, quick and short.",
    pairs: [["ship", "sheep"], ["live", "leave"], ["sit", "seat"], ["fill", "feel"], ["bit", "beat"]],
    sentences: ["Please leave the keys in the green bin.", "This little sheep is sleeping.", "Did you eat the cheese pizza?"],
  },
  {
    id: "f-p", title: "F vs P / Ph", icon: "💨",
    desc: "“Fan” can become “phan” (aspirated p) in Bangla-influenced speech.",
    how: "For /f/, top teeth on your bottom lip, blow air – no lip closure. For /p/, close both lips and release a puff.",
    pairs: [["fan", "pan"], ["fast", "past"], ["fine", "pine"], ["coffee", "copy"], ["full", "pull"]],
    sentences: ["My friend found a fantastic coffee place.", "Fifty five people came to the festival.", "I feel fine after my flight."],
  },
  {
    id: "r-l", title: "R vs L", icon: "🌀",
    desc: "Clear R and L are important; also don't roll the R like in Bangla.",
    how: "For /r/, curl the tongue back without touching the roof of the mouth. For /l/, touch the tip of your tongue behind your top teeth.",
    pairs: [["light", "right"], ["glass", "grass"], ["fly", "fry"], ["collect", "correct"], ["lead", "read"]],
    sentences: ["Really, the red lorry is lovely.", "I'd like to rent a room near the library.", "Please write your full address clearly."],
  },
  {
    id: "connected", title: "Connected speech", icon: "🔗",
    desc: "Native speakers link words together. Learning this helps you understand them AND sound natural.",
    how: "Link a final consonant to the next vowel (“turn‿off”), reduce small words (“to” → /tə/, “and” → /ən/) and don't stress every word.",
    pairs: [],
    sentences: [
      "What do you want to do this weekend?",
      "Can I have a cup of tea, please?",
      "I'm going to pick it up at about eight.",
      "Did you get a chance to look at it?",
      "Turn it off and put it away.",
      "Not at all, it's an honour.",
    ],
  },
  {
    id: "stress", title: "Word stress", icon: "🎯",
    desc: "Stressing the wrong syllable makes words hard to understand, even if the sounds are correct.",
    how: "Make the stressed syllable LONGER, LOUDER and HIGHER. Listen to the model and copy the rhythm.",
    pairs: [],
    sentences: [
      "PHOtograph, phoTOgrapher, photoGRAPHic.",
      "I'm interested in eCOnomics and deVELopment.",
      "The comPUter is in the laBORatory.",
      "It was a deLIcious and COMfortable evening.",
      "Can you deVELop the aDVERtisement by Monday?",
    ],
  },
];

export function findGroup(id) {
  return SOUND_GROUPS.find((g) => g.id === id);
}
