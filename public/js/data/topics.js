// Conversation questions for Topic Talk – the kind of things friends actually ask each other.
export const TOPICS = [
  {
    id: "you", icon: "🙂", title: "About you",
    questions: [
      "What's something most people don't know about you?",
      "How would your best friend describe you?",
      "What's the best decision you've ever made?",
      "What are you most excited about right now?",
      "What's a small thing that makes you really happy?",
      "If you had a completely free day, how would you spend it?",
    ],
  },
  {
    id: "food", icon: "🍛", title: "Food",
    questions: [
      "What's your favourite dish from home, and how is it made?",
      "What's the strangest food you've ever tried?",
      "Do you prefer cooking at home or eating out? Why?",
      "What food from home will you miss the most when you go abroad?",
      "Describe the perfect weekend breakfast.",
      "Is there any food you really can't stand?",
    ],
  },
  {
    id: "abroad", icon: "✈️", title: "Moving abroad",
    questions: [
      "Why did you decide to study abroad?",
      "What are you most nervous about when moving abroad?",
      "What do you think will be the biggest culture shock?",
      "How will you deal with feeling homesick?",
      "What do you want to experience abroad that you can't at home?",
      "What advice would you give someone moving to Bangladesh?",
    ],
  },
  {
    id: "films", icon: "🎬", title: "Films, music & shows",
    questions: [
      "What's a film you could watch again and again?",
      "What kind of music do you listen to when you're studying?",
      "Tell me about a TV series you binge-watched.",
      "Do you prefer watching films at home or at the cinema?",
      "Who is a singer or band you'd love to see live?",
      "What's the last thing you watched that really surprised you?",
    ],
  },
  {
    id: "travel", icon: "🗺️", title: "Travel",
    questions: [
      "What's the most beautiful place you've ever been to?",
      "Tell me about a trip that didn't go as planned.",
      "Do you prefer beaches, mountains or cities? Why?",
      "Where would you go if money were no problem?",
      "Do you like to plan everything or travel spontaneously?",
      "What do you always pack when you travel?",
    ],
  },
  {
    id: "work", icon: "💼", title: "Work & study",
    questions: [
      "Why did you choose your subject?",
      "What's your dream job, and why?",
      "Would you rather work from home or in an office?",
      "What's the hardest exam or project you've ever done?",
      "How do you stay motivated when studying gets boring?",
      "What skill would you like to get better at this year?",
    ],
  },
  {
    id: "tech", icon: "📱", title: "Technology",
    questions: [
      "How much time do you spend on your phone every day? Is it too much?",
      "Which app could you not live without?",
      "Do you think AI will make life better or worse?",
      "What did people do before smartphones to stay entertained?",
      "Should children have smartphones? At what age?",
      "What's a piece of technology you think is overrated?",
    ],
  },
  {
    id: "opinions", icon: "💭", title: "Opinions",
    questions: [
      "Is it better to live in a big city or a small town?",
      "Should people always tell the truth, even when it hurts?",
      "Is it important to have a lot of friends, or just a few close ones?",
      "Is money the key to happiness?",
      "Are people today more stressed than in the past?",
      "What's one rule in society you'd change?",
    ],
  },
  {
    id: "stories", icon: "📖", title: "Tell a story",
    questions: [
      "Tell me about a time you got lost.",
      "Tell me about the funniest thing that's happened to you.",
      "Tell me about a time you helped a stranger.",
      "Tell me about a time you were really embarrassed.",
      "Tell me about a festival or celebration you'll never forget.",
      "Tell me about a time you had to make a difficult decision.",
    ],
  },
  {
    id: "culture", icon: "🌏", title: "Culture",
    questions: [
      "How do people celebrate Eid or Pohela Boishakh in your family?",
      "What's something about Bangladeshi culture you're proud of?",
      "What's considered rude in your culture but normal elsewhere?",
      "How are weddings different in Bangladesh compared to Western countries?",
      "What do you think foreigners misunderstand about your country?",
      "What tradition would you like to keep alive when you live abroad?",
    ],
  },
];

export function randomQuestion() {
  const t = TOPICS[Math.floor(Math.random() * TOPICS.length)];
  const q = t.questions[Math.floor(Math.random() * t.questions.length)];
  return { topic: t, question: q };
}

/** Same question for the whole day. */
export function questionOfTheDay() {
  const all = TOPICS.flatMap((t) => t.questions.map((q) => ({ topic: t, question: q })));
  const d = new Date();
  const seed = d.getFullYear() * 400 + (d.getMonth() + 1) * 32 + d.getDate();
  return all[seed % all.length];
}
