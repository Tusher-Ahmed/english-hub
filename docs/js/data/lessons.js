// The step-by-step learning path. Each lesson: learn → listen & repeat phrases → speak freely.
export const UNITS = [
  {
    id: "u1",
    title: "Foundations",
    level: "A2 · Start here",
    icon: "🌱",
    description: "Talk about yourself with confidence. These are the first questions everyone abroad will ask you.",
    lessons: [
      {
        id: "u1l1",
        title: "Introducing yourself",
        goal: "Say who you are, where you're from and what you do in 30 seconds.",
        tips: [
          "Don't say “My good name is…” – that's Indian/Bangladeshi English. Just say “My name is…” or “I'm…”.",
          "Give a little extra detail after each fact. “I'm from Dhaka – it's the capital of Bangladesh.”",
          "End with a question to keep the conversation going: “How about you?”",
        ],
        phrases: [
          { en: "Hi, I'm Rahim. Nice to meet you.", note: "Natural greeting" },
          { en: "I'm from Dhaka, the capital of Bangladesh.", note: "Add a detail" },
          { en: "I just finished my bachelor's degree in computer science.", note: "Say what you do" },
          { en: "I'm planning to do my master's in Canada.", note: "Future plans" },
          { en: "In my free time, I enjoy reading and playing cricket.", note: "Hobbies" },
          { en: "What about you? Where are you from?", note: "Return the question" },
        ],
        tasks: [
          { prompt: "Introduce yourself: your name, hometown, studies and one hobby.", hint: "Use: I'm… / I'm from… / I studied… / In my free time…", targetSeconds: 40 },
          { prompt: "Tell me about your hometown. What is it famous for?", hint: "It's famous for… / The best thing about it is…", targetSeconds: 45 },
        ],
      },
      {
        id: "u1l2",
        title: "Family and home",
        goal: "Describe your family members and your home naturally.",
        tips: [
          "Say “I have two brothers”, not “I am having two brothers” – we don't use -ing for possession.",
          "“Cousin” is used for both male and female cousins in English.",
          "Use “There are four of us in my family” – very natural.",
        ],
        phrases: [
          { en: "There are five people in my family.", note: "Family size" },
          { en: "I have an elder sister and a younger brother.", note: "Siblings" },
          { en: "My father works for a private company.", note: "Jobs" },
          { en: "My mother is a homemaker, and she's an amazing cook.", note: "“Housewife” → “homemaker”" },
          { en: "We live in an apartment on the fourth floor.", note: "Home" },
          { en: "I'm really close to my grandmother.", note: "Relationships" },
        ],
        tasks: [
          { prompt: "Describe your family. Who are you closest to and why?", hint: "I'm closest to… because…", targetSeconds: 45 },
          { prompt: "Describe the home you live in now.", hint: "We live in… / My favourite room is… because…", targetSeconds: 40 },
        ],
      },
      {
        id: "u1l3",
        title: "Daily routine",
        goal: "Talk about your day using the present simple and time expressions.",
        tips: [
          "Present simple for habits: “I wake up at seven”, “She goes to work by bus.” Don't forget the -s for he/she/it.",
          "Sequence words make you sound fluent: first, then, after that, finally.",
          "Use frequency words: always, usually, often, sometimes, rarely, never.",
        ],
        phrases: [
          { en: "I usually wake up at around seven o'clock.", note: "Frequency + time" },
          { en: "First, I have a cup of tea and check my phone.", note: "Sequencing" },
          { en: "After that, I take a rickshaw to the university.", note: "Transport" },
          { en: "I spend most of the afternoon studying.", note: "spend + time + -ing" },
          { en: "In the evening, I sometimes hang out with my friends.", note: "hang out = spend free time" },
          { en: "I normally go to bed around midnight.", note: "End of day" },
        ],
        tasks: [
          { prompt: "Describe a normal weekday from morning to night.", hint: "First… then… after that… finally…", targetSeconds: 60 },
          { prompt: "How is your weekend different from your weekdays?", hint: "On weekdays I…, but at the weekend I…", targetSeconds: 45 },
        ],
      },
      {
        id: "u1l4",
        title: "Likes, dislikes and hobbies",
        goal: "Express preferences with variety, not just “I like”.",
        tips: [
          "Replace “I like” with: I'm into…, I'm a big fan of…, I really enjoy…, I can't stand…",
          "After love/enjoy/hate, use the -ing form: “I enjoy cooking.”",
          "Always add WHY. It makes your answer twice as long and twice as good.",
        ],
        phrases: [
          { en: "I'm really into photography these days.", note: "be into = like a lot" },
          { en: "I'm a huge fan of Bangladeshi street food.", note: "Strong like" },
          { en: "I don't mind doing housework.", note: "Neutral" },
          { en: "To be honest, I can't stand crowded places.", note: "Strong dislike" },
          { en: "I'd rather stay at home than go to a party.", note: "Preference" },
          { en: "It helps me relax after a long day.", note: "Give a reason" },
        ],
        tasks: [
          { prompt: "What do you like doing in your free time? Why?", hint: "I'm into… because… / It helps me…", targetSeconds: 45 },
          { prompt: "Is there anything you really can't stand? Explain.", hint: "To be honest, I can't stand… The reason is…", targetSeconds: 40 },
        ],
      },
    ],
  },
  {
    id: "u2",
    title: "Everyday Survival",
    level: "A2–B1",
    icon: "🛒",
    description: "Handle real daily situations abroad: food, shops, directions, transport and health.",
    lessons: [
      {
        id: "u2l1",
        title: "Ordering food and coffee",
        goal: "Order politely and ask about the menu.",
        tips: [
          "“Can I get…?” and “I'll have…” are the most natural ways to order. “Give me…” sounds rude.",
          "Always add please and thank you – politeness matters a lot in the UK, Canada and Australia.",
          "If you don't understand, say “Sorry, could you say that again?”",
        ],
        phrases: [
          { en: "Hi, can I get a medium latte, please?", note: "Ordering" },
          { en: "I'll have the chicken sandwich, please.", note: "Ordering food" },
          { en: "Does this have any pork in it?", note: "Asking about ingredients" },
          { en: "Could I have it to go, please?", note: "Takeaway (UK: “to take away”)" },
          { en: "Can we get the bill, please?", note: "US: “the check”" },
          { en: "Sorry, could you say that again?", note: "Didn't understand" },
        ],
        tasks: [
          { prompt: "You're at a café. Order a drink and something to eat, and ask one question about the menu.", hint: "Can I get… / Does it come with… / I'll have…", targetSeconds: 30 },
        ],
      },
      {
        id: "u2l2",
        title: "Shopping and paying",
        goal: "Ask for items, sizes and prices; pay and return things.",
        tips: [
          "“How much is this?” for one item, “How much are these?” for plural.",
          "Shop assistants ask “Can I help you?” – answer “I'm just looking, thanks.”",
          "To return something: “I'd like to return this. It doesn't fit.”",
        ],
        phrases: [
          { en: "I'm just looking, thanks.", note: "When you don't need help" },
          { en: "Do you have this in a larger size?", note: "Sizes" },
          { en: "How much does this cost?", note: "Price" },
          { en: "Can I pay by card?", note: "Payment" },
          { en: "I'd like to return this, please. It doesn't fit.", note: "Returns" },
          { en: "Is there a student discount?", note: "Save money!" },
        ],
        tasks: [
          { prompt: "You bought a jacket but it's too small. Explain to the shop assistant and ask for a different size or a refund.", hint: "I bought this… but… / Could I exchange it…", targetSeconds: 35 },
        ],
      },
      {
        id: "u2l3",
        title: "Asking for directions",
        goal: "Ask for and understand directions in a new city.",
        tips: [
          "Start with “Excuse me” to get attention politely.",
          "Repeat the directions back to check: “So, I go straight and turn left at the bank?”",
          "Key words: straight ahead, turn left/right, on the corner, opposite, next to, a five-minute walk.",
        ],
        phrases: [
          { en: "Excuse me, could you tell me how to get to the library?", note: "Polite question" },
          { en: "Is it within walking distance?", note: "Distance" },
          { en: "Go straight ahead and take the second left.", note: "Giving directions" },
          { en: "It's on the corner, opposite the bank.", note: "Location" },
          { en: "So I turn right at the traffic lights, right?", note: "Checking" },
          { en: "Thanks a lot, I really appreciate it.", note: "Thanking" },
        ],
        tasks: [
          { prompt: "Explain to a new student how to get from your home to the nearest market.", hint: "First go… then turn… it's next to…", targetSeconds: 40 },
        ],
      },
      {
        id: "u2l4",
        title: "Public transport",
        goal: "Buy tickets and ask questions on buses and trains.",
        tips: [
          "“Return ticket” (UK) = “round-trip ticket” (US). “Single” (UK) = “one-way” (US).",
          "Ask “Does this bus go to…?” before you get on.",
          "“Which platform does the train leave from?”",
        ],
        phrases: [
          { en: "Does this bus go to the city centre?", note: "Before boarding" },
          { en: "A return ticket to Manchester, please.", note: "UK style" },
          { en: "How often do the trains run?", note: "Frequency" },
          { en: "Which stop should I get off at for the university?", note: "Get off = leave the bus" },
          { en: "Is this seat taken?", note: "Very common!" },
          { en: "I think I missed my stop.", note: "Problems" },
        ],
        tasks: [
          { prompt: "Describe how people usually travel in your city, and compare it with how you'll travel abroad.", hint: "In Dhaka most people… but in… I'll probably…", targetSeconds: 50 },
        ],
      },
      {
        id: "u2l5",
        title: "At the doctor or pharmacy",
        goal: "Describe symptoms and understand advice.",
        tips: [
          "“I have a headache / a sore throat / a fever / a cough.”",
          "Describe time: “I've had it for three days” (present perfect + for).",
          "In the UK you register with a GP (General Practitioner) first.",
        ],
        phrases: [
          { en: "I'd like to make an appointment with a doctor.", note: "Booking" },
          { en: "I've had a bad headache for two days.", note: "Symptom + duration" },
          { en: "I feel dizzy and I can't sleep properly.", note: "Symptoms" },
          { en: "I'm allergic to penicillin.", note: "Allergies" },
          { en: "How many times a day should I take this?", note: "Medicine" },
          { en: "Do I need a prescription for this?", note: "Pharmacy" },
        ],
        tasks: [
          { prompt: "You've had a fever and sore throat for three days. Explain your symptoms to a doctor.", hint: "I've had… for… / It started when… / I've already taken…", targetSeconds: 40 },
        ],
      },
    ],
  },
  {
    id: "u3",
    title: "Study Abroad Essentials",
    level: "B1",
    icon: "✈️",
    description: "The high-stakes conversations: visa, immigration, admission interviews, banking and housing.",
    lessons: [
      {
        id: "u3l1",
        title: "Airport and immigration",
        goal: "Answer border officer questions calmly and clearly.",
        tips: [
          "Keep answers short, clear and honest. Officers want facts, not stories.",
          "Have your documents ready: passport, visa, CAS/I-20/offer letter, accommodation address.",
          "If you didn't hear, say “Sorry, could you repeat that, please?” – never just guess.",
        ],
        phrases: [
          { en: "I'm here to study for a master's degree.", note: "Purpose of visit" },
          { en: "I'll be studying at the University of Toronto.", note: "Where" },
          { en: "My course lasts for two years.", note: "Duration" },
          { en: "I'll be staying in university accommodation.", note: "Where you'll live" },
          { en: "Here is my offer letter and my visa.", note: "Documents" },
          { en: "My tuition fees are paid by my parents.", note: "Funding" },
        ],
        tasks: [
          { prompt: "An immigration officer asks: “What is the purpose of your visit, and how long will you stay?” Answer.", hint: "I'm here to… at… My course lasts…", targetSeconds: 25 },
          { prompt: "“How will you support yourself while you're studying?”", hint: "My parents / a scholarship / my savings…", targetSeconds: 25 },
        ],
      },
      {
        id: "u3l2",
        title: "Visa interview",
        goal: "Explain your study plan, funding and future plans convincingly.",
        tips: [
          "Know WHY this course, WHY this university, WHY this country – with specific reasons.",
          "Show ties to home: family, job prospects, property, plans to return.",
          "Speak in complete but concise sentences. Practise until answers feel natural, not memorised.",
        ],
        phrases: [
          { en: "I chose this program because it focuses on data science and machine learning.", note: "Why this course" },
          { en: "The university is ranked among the top fifty in my field.", note: "Why this university" },
          { en: "My father is sponsoring my studies, and he runs a business in Chittagong.", note: "Sponsor" },
          { en: "After graduation, I plan to return to Bangladesh and work in the tech industry.", note: "Future plans" },
          { en: "This degree will help me get a senior position back home.", note: "Career benefit" },
          { en: "I have strong family ties in Bangladesh.", note: "Ties to home" },
        ],
        tasks: [
          { prompt: "“Why did you choose this university instead of one in your own country?”", hint: "Specific course, facilities, research, ranking…", targetSeconds: 40 },
          { prompt: "“What will you do after you finish your studies?”", hint: "I plan to… because… This degree will help me…", targetSeconds: 40 },
        ],
      },
      {
        id: "u3l3",
        title: "Admissions interview",
        goal: "Talk about your academic background, motivation and goals.",
        tips: [
          "Use the STAR method for examples: Situation, Task, Action, Result.",
          "Mention a specific project, paper, or professor at the university you're interested in.",
          "It's fine to pause: “That's a great question. Let me think for a moment.”",
        ],
        phrases: [
          { en: "I've always been passionate about renewable energy.", note: "Motivation" },
          { en: "In my final year project, I designed a solar-powered water pump.", note: "Experience" },
          { en: "I'm particularly interested in Professor Smith's research on climate modelling.", note: "Specific interest" },
          { en: "My long-term goal is to work in sustainable development.", note: "Goals" },
          { en: "One of my strengths is that I'm very organised.", note: "Strengths" },
          { en: "That's a great question. Let me think for a moment.", note: "Buy time" },
        ],
        tasks: [
          { prompt: "“Tell us about yourself and why you want to join this program.”", hint: "Background → key experience → why this program → goal", targetSeconds: 90 },
          { prompt: "“Describe a challenge you faced in your studies and how you overcame it.”", hint: "Situation → Task → Action → Result", targetSeconds: 75 },
        ],
      },
      {
        id: "u3l4",
        title: "Opening a bank account",
        goal: "Handle banking, phone SIM and other setup tasks.",
        tips: [
          "Banks need: passport, visa/BRP, proof of address and a letter from the university.",
          "“Current account” (UK) = “checking account” (US).",
          "Ask about fees: “Are there any monthly fees?”",
        ],
        phrases: [
          { en: "I'd like to open a student bank account.", note: "Purpose" },
          { en: "What documents do I need to bring?", note: "Requirements" },
          { en: "Are there any monthly fees?", note: "Costs" },
          { en: "How long will it take to get my debit card?", note: "Timing" },
          { en: "Can I transfer money from abroad into this account?", note: "International transfer" },
          { en: "I'd like a prepaid SIM card with plenty of data.", note: "Phone" },
        ],
        tasks: [
          { prompt: "Call a bank: say you are a new international student, and ask what you need to open an account.", hint: "Hi, I'm a new… I'd like to… Could you tell me…", targetSeconds: 35 },
        ],
      },
      {
        id: "u3l5",
        title: "Renting accommodation",
        goal: "Ask about a room, the rent and the rules.",
        tips: [
          "Key words: rent, deposit, bills included, landlord, lease/tenancy agreement, flatmate (UK) / roommate (US).",
          "Always ask “Are bills included?” – electricity, gas, water and internet can be expensive.",
          "Ask to see the room by video call if you're still abroad.",
        ],
        phrases: [
          { en: "I'm calling about the room advertised online.", note: "Opening" },
          { en: "How much is the rent per month?", note: "Price" },
          { en: "Are the bills included in the rent?", note: "Very important" },
          { en: "How much is the deposit?", note: "Deposit" },
          { en: "Is it close to public transport?", note: "Location" },
          { en: "Could I see the room on a video call?", note: "Viewing" },
        ],
        tasks: [
          { prompt: "You're calling a landlord about a room. Ask at least four questions.", hint: "rent, bills, deposit, location, rules, when available…", targetSeconds: 45 },
        ],
      },
    ],
  },
  {
    id: "u4",
    title: "University Life",
    level: "B1–B2",
    icon: "🎓",
    description: "Make friends, talk to professors, join discussions and give presentations.",
    lessons: [
      {
        id: "u4l1",
        title: "Making friends and small talk",
        goal: "Start and keep a casual conversation going.",
        tips: [
          "Safe small-talk topics: the weather, the course, weekend plans, food, travel, sport.",
          "Avoid at first: salary, religion, politics, weight, age, “Are you married?”",
          "Ask open questions (How/What/Why) instead of yes/no questions.",
        ],
        phrases: [
          { en: "Hey, are you in the data analysis class too?", note: "Opener" },
          { en: "How are you finding the course so far?", note: "Open question" },
          { en: "Have you got any plans for the weekend?", note: "Weekend" },
          { en: "That sounds amazing! How was it?", note: "Showing interest" },
          { en: "We should grab a coffee sometime.", note: "Making plans" },
          { en: "Anyway, it was great talking to you. See you around!", note: "Ending politely" },
        ],
        tasks: [
          { prompt: "Imagine you've just met a classmate from Germany. Start the conversation and ask three questions.", hint: "Hi, I'm… / How are you finding… / What made you choose…", targetSeconds: 45 },
        ],
      },
      {
        id: "u4l2",
        title: "Talking to professors",
        goal: "Ask for help, extensions and feedback politely.",
        tips: [
          "Abroad, professors are approachable. Asking questions is seen as a strength, not a weakness.",
          "Use softeners: “I was wondering if…”, “Would it be possible to…?”",
          "Don't call them “Sir/Madam” – use “Professor Smith” or “Dr. Smith” (or their first name if they ask).",
        ],
        phrases: [
          { en: "Hi Professor Brown, do you have a minute?", note: "Opening" },
          { en: "I was wondering if you could explain this part again.", note: "Polite request" },
          { en: "Would it be possible to get an extension on the assignment?", note: "Extension" },
          { en: "I had a family emergency last week.", note: "Reason" },
          { en: "Could you give me some feedback on my draft?", note: "Feedback" },
          { en: "Thank you so much for your time.", note: "Closing" },
        ],
        tasks: [
          { prompt: "You were sick last week and need two more days for your essay. Ask your professor politely.", hint: "I was wondering if… because… I've already…", targetSeconds: 40 },
        ],
      },
      {
        id: "u4l3",
        title: "Group discussions: agreeing and disagreeing",
        goal: "Share your view in seminars without sounding rude or shy.",
        tips: [
          "Disagree politely: “I see your point, but…”, “I'm not sure I agree, because…”.",
          "Build on others: “Just to add to what Maria said…”",
          "Jump in politely: “Sorry, can I just add something?” – seminars reward participation.",
        ],
        phrases: [
          { en: "I completely agree with you on that.", note: "Agree" },
          { en: "I see your point, but I think there's another way to look at it.", note: "Polite disagreement" },
          { en: "Sorry to interrupt, but can I just add something?", note: "Joining in" },
          { en: "Just to build on what Maria said…", note: "Linking ideas" },
          { en: "Could you clarify what you mean by that?", note: "Clarifying" },
          { en: "So, to sum up, we all agree that…", note: "Summarising" },
        ],
        tasks: [
          { prompt: "A classmate says: “Online classes are better than classroom learning.” Respond with your opinion – agree partly and disagree partly.", hint: "I see your point… However… For example…", targetSeconds: 60 },
        ],
      },
      {
        id: "u4l4",
        title: "Giving a short presentation",
        goal: "Structure a 2-minute presentation with signposting.",
        tips: [
          "Signposting tells listeners where you are: “First…”, “Moving on to…”, “To conclude…”.",
          "Speak slower than normal and pause after key points.",
          "Practise out loud at least 3 times – recording yourself is the fastest way to improve.",
        ],
        phrases: [
          { en: "Good morning, everyone. Today I'm going to talk about…", note: "Opening" },
          { en: "My presentation is divided into three parts.", note: "Outline" },
          { en: "Let's move on to the next point.", note: "Transition" },
          { en: "As you can see from this graph…", note: "Visuals" },
          { en: "To sum up, the key takeaway is…", note: "Conclusion" },
          { en: "Thank you for listening. Are there any questions?", note: "Ending" },
        ],
        tasks: [
          { prompt: "Give a 2-minute presentation about your country to international classmates.", hint: "Intro → geography & people → food & culture → why visit → conclusion", targetSeconds: 120 },
        ],
      },
      {
        id: "u4l5",
        title: "When you don't understand",
        goal: "Never get stuck: clarify, rephrase and check understanding.",
        tips: [
          "Native speakers talk fast. Asking them to repeat is normal – they won't mind.",
          "Paraphrase to check: “So what you're saying is…?”",
          "If you forget a word, describe it: “It's a kind of… / It's the thing you use to…”.",
        ],
        phrases: [
          { en: "Sorry, I didn't quite catch that.", note: "Didn't hear" },
          { en: "Could you speak a bit more slowly, please?", note: "Too fast" },
          { en: "What does that word mean?", note: "Vocabulary" },
          { en: "So what you're saying is that the deadline has changed?", note: "Checking" },
          { en: "I'm not sure how to say this in English, but it's a kind of…", note: "Forgot the word" },
          { en: "Let me put it another way.", note: "Rephrasing yourself" },
        ],
        tasks: [
          { prompt: "Describe a Bangladeshi food or object without saying its name, as if you forgot the English word.", hint: "It's a kind of… It's made from… You use it when…", targetSeconds: 40 },
        ],
      },
    ],
  },
  {
    id: "u5",
    title: "Fluency Builders",
    level: "B2",
    icon: "⚡",
    description: "Speak longer and more naturally: link ideas, tell stories, give opinions and imagine.",
    lessons: [
      {
        id: "u5l1",
        title: "Linking your ideas",
        goal: "Use connectors so your speech flows instead of short broken sentences.",
        tips: [
          "Addition: also, as well as, on top of that, what's more.",
          "Contrast: but, however, although, on the other hand, whereas.",
          "Cause/result: because, since, so, as a result, that's why.",
        ],
        phrases: [
          { en: "I love living in the city because there's always something to do.", note: "because" },
          { en: "Although it's expensive, it's worth it.", note: "although" },
          { en: "On the other hand, the traffic can be a nightmare.", note: "contrast" },
          { en: "On top of that, the air pollution is getting worse.", note: "addition" },
          { en: "As a result, many people are moving to the suburbs.", note: "result" },
          { en: "That's why I'd prefer to live somewhere quieter.", note: "conclusion" },
        ],
        tasks: [
          { prompt: "Talk about the advantages and disadvantages of living in a big city. Use at least four linking words.", hint: "because / although / on the other hand / as a result", targetSeconds: 75 },
        ],
      },
      {
        id: "u5l2",
        title: "Telling a story",
        goal: "Narrate past events with past tenses and storytelling phrases.",
        tips: [
          "Past simple for the main events, past continuous for the background: “I was walking home when it started to rain.”",
          "Story phrases: “It all started when…”, “Suddenly…”, “In the end…”.",
          "Add feelings: “I was so nervous”, “I couldn't believe it!”",
        ],
        phrases: [
          { en: "It all started when I was in my second year of university.", note: "Beginning" },
          { en: "I was waiting for the bus when I saw an old friend.", note: "Past continuous + past simple" },
          { en: "Suddenly, the lights went out.", note: "Surprise" },
          { en: "I couldn't believe my eyes!", note: "Emotion" },
          { en: "In the end, everything worked out fine.", note: "Ending" },
          { en: "Looking back, it was one of the best days of my life.", note: "Reflection" },
        ],
        tasks: [
          { prompt: "Tell the story of a memorable day in your life.", hint: "It all started when… Suddenly… In the end… Looking back…", targetSeconds: 90 },
        ],
      },
      {
        id: "u5l3",
        title: "Giving opinions",
        goal: "State an opinion, support it with reasons and examples.",
        tips: [
          "Use the OREO pattern: Opinion → Reason → Example → Opinion again.",
          "Vary your openers: In my view…, Personally…, I'd say that…, From my experience…",
          "Show balance: “Having said that…”, “It depends on…”",
        ],
        phrases: [
          { en: "Personally, I think social media does more harm than good.", note: "Opinion" },
          { en: "The main reason is that it's very addictive.", note: "Reason" },
          { en: "For example, my cousin spends six hours a day on TikTok.", note: "Example" },
          { en: "Having said that, it can be useful for staying in touch.", note: "Balance" },
          { en: "It really depends on how you use it.", note: "Nuance" },
          { en: "So overall, I'd say the negatives outweigh the positives.", note: "Conclusion" },
        ],
        tasks: [
          { prompt: "Should university education be free for everyone? Give your opinion using Opinion → Reason → Example → Opinion.", hint: "Personally… The main reason… For example… So overall…", targetSeconds: 75 },
        ],
      },
      {
        id: "u5l4",
        title: "Describing people and places",
        goal: "Use rich adjectives instead of “good”, “nice” and “very”.",
        tips: [
          "Instead of very good → excellent, fantastic, outstanding. Very bad → awful, terrible.",
          "Describe people's personality, not just looks: easy-going, hard-working, generous, reliable.",
          "Places: bustling, peaceful, picturesque, crowded, vibrant, run-down.",
        ],
        phrases: [
          { en: "She's one of the most generous people I've ever met.", note: "Superlative + present perfect" },
          { en: "He's really easy-going and has a great sense of humour.", note: "Personality" },
          { en: "Cox's Bazar has a breathtaking beach that stretches for miles.", note: "Place" },
          { en: "The old part of Dhaka is bustling and full of history.", note: "Atmosphere" },
          { en: "It's a peaceful little village surrounded by rice fields.", note: "Countryside" },
          { en: "What I like most about her is that she's always honest.", note: "Emphasis structure" },
        ],
        tasks: [
          { prompt: "Describe a person who has influenced you a lot.", hint: "personality adjectives + a story that shows it", targetSeconds: 75 },
          { prompt: "Describe a beautiful place in Bangladesh you'd recommend to a foreigner.", hint: "where, what it looks like, what to do, why recommend", targetSeconds: 75 },
        ],
      },
      {
        id: "u5l5",
        title: "Imagining and hypothesising",
        goal: "Talk about unreal situations with conditionals.",
        tips: [
          "Second conditional for imaginary present/future: “If I had more time, I would learn to swim.”",
          "Use “were” for all persons in formal English: “If I were you…”",
          "Third conditional for the past: “If I had studied harder, I would have passed.”",
        ],
        phrases: [
          { en: "If I won the lottery, I would travel around the world.", note: "2nd conditional" },
          { en: "If I were you, I'd apply for that scholarship.", note: "Advice" },
          { en: "I'd probably choose to live near the sea.", note: "would" },
          { en: "If I had known about the deadline, I would have applied earlier.", note: "3rd conditional" },
          { en: "Imagine if we could study any subject for free.", note: "Imagine" },
          { en: "Suppose you could change one thing about your city. What would it be?", note: "Suppose" },
        ],
        tasks: [
          { prompt: "If you could live anywhere in the world, where would you live and why?", hint: "If I could… I would… because… I'd also…", targetSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: "u6",
    title: "Natural Conversation",
    level: "B2–C1",
    icon: "🏆",
    description: "Sound like a natural speaker: idioms, tough questions, comparisons and keeping a conversation alive.",
    lessons: [
      {
        id: "u6l1",
        title: "Natural expressions and idioms",
        goal: "Use a few common idioms naturally (don't overdo it!).",
        tips: [
          "Use idioms that native speakers actually use today, not old-fashioned ones like “raining cats and dogs”.",
          "One or two idioms per answer is enough. Using them correctly matters more than using many.",
          "Phrasal verbs are even more important than idioms: figure out, come up with, put off.",
        ],
        phrases: [
          { en: "I was over the moon when I got my offer letter.", note: "over the moon = very happy" },
          { en: "Moving abroad is a big step, but I'm ready for it.", note: "big step" },
          { en: "I tend to put things off until the last minute.", note: "put off = delay" },
          { en: "It took me a while to figure out how the system works.", note: "figure out = understand" },
          { en: "Learning a language doesn't happen overnight.", note: "overnight = very quickly" },
          { en: "I'm a bit of a night owl.", note: "night owl = stays up late" },
        ],
        tasks: [
          { prompt: "Talk about a time you were really happy or proud. Try to use one idiom and one phrasal verb.", hint: "over the moon / figure out / come up with / pay off", targetSeconds: 60 },
        ],
      },
      {
        id: "u6l1b",
        title: "Casual English and slang",
        goal: "Understand and use the relaxed English that friends actually speak.",
        tips: [
          "Friends rarely say “How are you?” – they say “How's it going?”, “What's up?” or (UK) “You alright?”.",
          "“Cheers” in the UK means thanks. “No worries” (Australia/UK) means you're welcome.",
          "Shortened forms are normal in speech: gonna, wanna, kinda, dunno – understand them, use them with friends only.",
        ],
        phrases: [
          { en: "Hey, how's it going?", note: "Casual greeting" },
          { en: "Not bad, just been really busy with uni.", note: "Casual answer (uni = university)" },
          { en: "Cheers, mate. I owe you one.", note: "Thanks (UK/Aus)" },
          { en: "No worries, it's all good.", note: "You're welcome / no problem" },
          { en: "I'm kind of tired, to be honest.", note: "kind of = a little" },
          { en: "Do you fancy grabbing some food later?", note: "fancy = want (UK)" },
        ],
        tasks: [
          { prompt: "A friend texts “What's up? Fancy doing something this weekend?” Reply out loud casually and suggest a plan.", hint: "Not much! / Yeah, sounds good / How about… / I'm free on…", targetSeconds: 35 },
        ],
      },
      {
        id: "u6l2",
        title: "Handling difficult questions",
        goal: "Stay fluent even when you don't know what to say.",
        tips: [
          "Buy time naturally: “That's an interesting question…”, “I've never really thought about that, but…”.",
          "If you have no idea, speculate: “I'm not an expert, but I'd guess that…”.",
          "Never stay silent for long. A short thinking phrase is much better than “umm…”.",
        ],
        phrases: [
          { en: "That's an interesting question. I've never really thought about it before.", note: "Buying time" },
          { en: "I'm not an expert on this, but I'd guess that…", note: "Speculating" },
          { en: "Off the top of my head, I'd say…", note: "Quick answer" },
          { en: "Well, it's hard to say, but I suppose…", note: "Uncertain" },
          { en: "There are a couple of ways to look at this.", note: "Structuring" },
          { en: "Let me give you an example.", note: "Moving to an example" },
        ],
        tasks: [
          { prompt: "“Do you think robots will replace teachers in the future?”", hint: "Buy time → opinion → reason → example → balance", targetSeconds: 60 },
          { prompt: "“Why do you think some people are happier than others?”", hint: "There are a couple of ways to look at this…", targetSeconds: 60 },
        ],
      },
      {
        id: "u6l3",
        title: "Comparing and contrasting",
        goal: "Compare past and present, two places or two options with precision.",
        tips: [
          "Comparatives: much/far/a bit + better, more expensive, less crowded.",
          "“Whereas” and “while” contrast two facts in one sentence.",
          "Past vs present: “People used to…, but nowadays they…”",
        ],
        phrases: [
          { en: "Life in the city is much faster than in the countryside.", note: "much + comparative" },
          { en: "People used to write letters, but nowadays they just send messages.", note: "used to" },
          { en: "Whereas my parents' generation valued stability, mine values freedom.", note: "whereas" },
          { en: "Studying abroad is far more expensive, but the experience is priceless.", note: "far more" },
          { en: "There's not much difference between the two.", note: "Similarity" },
          { en: "Compared to ten years ago, technology plays a much bigger role in education.", note: "compared to" },
        ],
        tasks: [
          { prompt: "Compare education in Bangladesh with education in the country you want to study in.", hint: "whereas / much more / compared to / used to", targetSeconds: 90 },
        ],
      },
      {
        id: "u6l4",
        title: "Talking about the future",
        goal: "Discuss plans, predictions and ambitions with various future forms.",
        tips: [
          "“Going to” for plans: “I'm going to study engineering.”",
          "Present continuous for arrangements: “I'm flying to London next month.”",
          "Predictions: will, might, is likely to, there's a good chance that…",
        ],
        phrases: [
          { en: "I'm going to start my master's next September.", note: "Plan" },
          { en: "I'm flying to London on the fifteenth.", note: "Arrangement" },
          { en: "In ten years, I hope to be running my own company.", note: "Ambition" },
          { en: "There's a good chance that remote work will become the norm.", note: "Prediction" },
          { en: "I might do a PhD, but I haven't decided yet.", note: "Possibility" },
          { en: "By the time I graduate, I'll have lived abroad for two years.", note: "Future perfect" },
        ],
        tasks: [
          { prompt: "Where do you see yourself in ten years? Talk about your career, where you'll live and your personal life.", hint: "I hope to… I'm going to… There's a good chance… I might…", targetSeconds: 90 },
        ],
      },
      {
        id: "u6l5",
        title: "Keeping a conversation alive",
        goal: "React, show interest and ask follow-ups so conversations don't die after one answer.",
        tips: [
          "React before you answer: “Oh really?”, “No way!”, “That makes sense.” Silence feels cold in English.",
          "Ask follow-up questions about what they just said: “What was that like?”, “How did you get into that?”",
          "Share something related about yourself, then pass the turn back: “Same here! … What about you?”",
        ],
        phrases: [
          { en: "Oh really? That's so interesting!", note: "Reacting" },
          { en: "No way! What happened next?", note: "Surprise + follow-up" },
          { en: "How did you get into that?", note: "Follow-up question" },
          { en: "Same here, actually. I've been doing it for about a year.", note: "Sharing" },
          { en: "That reminds me of something that happened to me.", note: "Linking your story" },
          { en: "Anyway, enough about me. How's your week been?", note: "Passing the turn" },
        ],
        tasks: [
          { prompt: "Your friend says: “I just got back from a trip to Scotland!” React, ask three follow-up questions and share something of your own.", hint: "React → ask → share → ask again", targetSeconds: 50 },
          { prompt: "Someone at a party says: “I'm a nurse.” Keep the conversation going for as long as you can.", hint: "Oh nice! How long… What's the best part… That must be…", targetSeconds: 50 },
        ],
      },
    ],
  },
];

export const ALL_LESSONS = UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unitId: u.id, unitTitle: u.title })));

export function findLesson(id) {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function nextLesson(progressLessons) {
  return ALL_LESSONS.find((l) => !progressLessons[l.id]) || null;
}
