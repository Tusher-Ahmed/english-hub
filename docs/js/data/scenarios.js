// AI partner situations. Keys must match SCENARIOS in server.js.
export const SCENARIOS = [
  { key: "free", icon: "☕", title: "Chat with a friend", desc: "Talk about anything – life, food, films, plans.", phrases: ["What have you been up to lately?", "Oh, that sounds fun!", "To be honest, I'm not really into that.", "What about you?"] },
  { key: "new_friend", icon: "👋", title: "Meeting someone new", desc: "Welcome-week small talk with another international student.", phrases: ["Hi, I'm… nice to meet you!", "What are you studying?", "How are you finding the city so far?", "We should hang out sometime."] },
  { key: "flatmate", icon: "🏠", title: "Your new flatmate", desc: "House rules, cleaning, cooking, bills – and small problems.", phrases: ["Do you mind if I…?", "Shall we make a cleaning rota?", "Could you keep it down a bit at night?", "No worries, I'll sort it out."] },
  { key: "cafe", icon: "🥤", title: "Coffee shop", desc: "Order quickly and chat with a busy barista.", phrases: ["Can I get a…, please?", "Just regular milk, thanks.", "Sorry, what was that?", "Have a good one!"] },
  { key: "party", icon: "🎉", title: "House party", desc: "Casual chat, jokes and slang with local students.", phrases: ["How do you know the host?", "This song is a vibe!", "I'm gonna grab a drink, want anything?", "It was great chatting with you."] },
  { key: "group_project", icon: "👥", title: "Group project", desc: "Divide tasks, share ideas and disagree politely.", phrases: ["How about we split it into three parts?", "I see your point, but…", "Can we agree on a deadline?", "I'm happy to take the research part."] },
  { key: "professor", icon: "🎓", title: "Professor's office hours", desc: "Ask for help, feedback or an extension.", phrases: ["Do you have a minute?", "I was wondering if…", "Could you explain… again?", "Thanks so much for your time."] },
  { key: "part_time_job", icon: "💼", title: "Part-time job interview", desc: "Talk about your availability and experience.", phrases: ["I'm available on weekends and evenings.", "In my previous role, I…", "I work well in a team.", "When would I be able to start?"] },
  { key: "at_work", icon: "🛒", title: "First week at work", desc: "Learn tasks and chat with a co-worker on a break.", phrases: ["Sorry, how do I…?", "Just to double-check…", "How long have you worked here?", "Got it, thanks!"] },
  { key: "doctor", icon: "🩺", title: "Doctor's appointment", desc: "Describe symptoms and understand advice.", phrases: ["I've had… for three days.", "It hurts when I…", "I'm allergic to…", "How often should I take it?"] },
  { key: "landlord", icon: "🔧", title: "Complaining to the landlord", desc: "Be polite but firm about a problem in the flat.", phrases: ["I'm calling about the heating.", "It's been broken for a week now.", "When can someone come and fix it?", "I'd really appreciate it if…"] },
  { key: "phone_call", icon: "📞", title: "Customer service call", desc: "Sort out a blocked card or phone plan problem.", phrases: ["I'm calling because my card has been blocked.", "Could you spell that, please?", "Sorry, the line is bad.", "Is there anything else I need to do?"] },
  { key: "debate", icon: "⚖️", title: "Friendly debate", desc: "Defend your opinion on everyday topics.", phrases: ["Personally, I think…", "I see where you're coming from, but…", "For example…", "Fair point, but…"] },
  { key: "interview", icon: "📋", title: "Admission / scholarship interview", desc: "Talk about your motivation and goals.", phrases: ["I've always been passionate about…", "In my final-year project…", "My long-term goal is…", "That's a great question."] },
];

export function findScenario(key) {
  return SCENARIOS.find((s) => s.key === key) || SCENARIOS[0];
}
