// Lộ trình 30 bài: A1 (1-10) → A2 (11-20) → B1 (21-30)
// Nội dung chi tiết của từng bài nằm trong src/data/units/unit-XX.json
export const levels = [
  {
    code: 'A1',
    name: 'A1 – Sơ cấp (Beginner)',
    desc: 'Giới thiệu bản thân, nói về gia đình, thói quen hằng ngày, đồ ăn, nhà cửa. Nắm vững động từ "to be", thì hiện tại đơn và hiện tại tiếp diễn.',
    color: '#22c55e'
  },
  {
    code: 'A2',
    name: 'A2 – Sơ trung cấp (Elementary)',
    desc: 'Kể chuyện quá khứ, so sánh, nói về kế hoạch tương lai, sức khỏe, trải nghiệm. Thì quá khứ đơn, hiện tại hoàn thành, so sánh, câu điều kiện loại 1.',
    color: '#3b82f6'
  },
  {
    code: 'B1',
    name: 'B1 – Trung cấp (Intermediate)',
    desc: 'Giao tiếp độc lập trong hầu hết tình huống: công việc, học tập, tin tức, văn hóa. Câu bị động, mệnh đề quan hệ, câu điều kiện loại 2, câu tường thuật.',
    color: '#a855f7'
  }
]

export const curriculum = [
  // ---------- A1 ----------
  { id: 1, level: 'A1', title: 'Hello! Nice to meet you', titleVi: 'Chào hỏi & giới thiệu', topic: 'greetings, names, introducing yourself, numbers 0-20, alphabet & spelling names', grammar: 'Verb "to be" (am/is/are) – affirmative; subject pronouns (I, you, he, she, it, we, they)', icon: '👋' },
  { id: 2, level: 'A1', title: 'My family', titleVi: 'Gia đình tôi', topic: 'family members, describing people (age, tall, short, young, old), numbers 20-100', grammar: 'Possessive adjectives (my, your, his, her...) and possessive \'s; "to be" negative and yes/no questions', icon: '👨‍👩‍👧' },
  { id: 3, level: 'A1', title: 'Things around me', titleVi: 'Đồ vật quanh tôi', topic: 'classroom & personal objects, colours, basic adjectives (big, small, new, old)', grammar: 'a/an, regular & irregular plural nouns, this/that/these/those', icon: '🎒' },
  { id: 4, level: 'A1', title: 'Jobs and countries', titleVi: 'Nghề nghiệp & quốc gia', topic: 'jobs, workplaces, countries and nationalities', grammar: 'Wh- questions with "to be" (what, where, who, how old, how); short answers', icon: '🌍' },
  { id: 5, level: 'A1', title: 'My daily routine', titleVi: 'Thói quen hằng ngày', topic: 'daily activities (get up, have breakfast, go to work), telling the time, days of the week', grammar: 'Present simple – affirmative (I work / she works), spelling of -s/-es; prepositions of time (at, on, in)', icon: '⏰' },
  { id: 6, level: 'A1', title: 'Free time', titleVi: 'Thời gian rảnh & sở thích', topic: 'hobbies, leisure activities, weekend, months & seasons', grammar: 'Present simple – negative and questions (do/does, don\'t/doesn\'t); adverbs of frequency (always, usually, often, sometimes, never)', icon: '🎨' },
  { id: 7, level: 'A1', title: 'Food and drink', titleVi: 'Đồ ăn & thức uống', topic: 'food, drinks, meals, ordering in a café or restaurant', grammar: 'Countable & uncountable nouns; some/any; How much / How many; would like', icon: '🍜' },
  { id: 8, level: 'A1', title: 'My home and my town', titleVi: 'Nhà & thị trấn của tôi', topic: 'rooms, furniture, places in a town, asking for directions', grammar: 'There is / There are (affirmative, negative, questions); prepositions of place (in, on, under, next to, between, opposite)', icon: '🏠' },
  { id: 9, level: 'A1', title: 'I can do it!', titleVi: 'Khả năng & thể thao', topic: 'sports, abilities, skills, musical instruments', grammar: 'can / can\'t for ability and permission; like / love / hate + -ing', icon: '⚽' },
  { id: 10, level: 'A1', title: 'What are you doing now?', titleVi: 'Đang làm gì? – Thời tiết & quần áo', topic: 'weather, clothes, actions happening now, phone calls', grammar: 'Present continuous (am/is/are + -ing) – all forms; present simple vs present continuous', icon: '🌦️' },

  // ---------- A2 ----------
  { id: 11, level: 'A2', title: 'Last weekend', titleVi: 'Cuối tuần trước', topic: 'past weekend activities, past time expressions (yesterday, last..., ago), childhood places', grammar: 'Past simple of "to be" (was/were); past simple of regular verbs (-ed) – affirmative, pronunciation of -ed', icon: '📅' },
  { id: 12, level: 'A2', title: 'Travel stories', titleVi: 'Chuyện du lịch', topic: 'holidays, transport, hotels, airports, travel problems', grammar: 'Past simple of irregular verbs; past simple negative and questions (did/didn\'t)', icon: '✈️' },
  { id: 13, level: 'A2', title: 'Shopping', titleVi: 'Mua sắm & tiền bạc', topic: 'shops, prices, money, sizes, buying clothes, complaining politely', grammar: 'Comparative and superlative adjectives (-er/-est, more/most, good/better/best); as...as', icon: '🛍️' },
  { id: 14, level: 'A2', title: 'Plans for the future', titleVi: 'Kế hoạch tương lai', topic: 'plans, arrangements, invitations, celebrations and parties', grammar: 'be going to (plans & predictions with evidence); present continuous for future arrangements', icon: '🗓️' },
  { id: 15, level: 'A2', title: 'Health and the body', titleVi: 'Sức khỏe & cơ thể', topic: 'body parts, illnesses, at the doctor\'s, healthy lifestyle', grammar: 'should / shouldn\'t for advice; imperatives; What\'s the matter?', icon: '🩺' },
  { id: 16, level: 'A2', title: 'Rules at school and work', titleVi: 'Quy định ở trường & nơi làm việc', topic: 'school subjects, workplace, rules, signs and notices', grammar: 'must / mustn\'t; have to / don\'t have to; can for permission', icon: '🏫' },
  { id: 17, level: 'A2', title: 'Life experiences', titleVi: 'Trải nghiệm cuộc sống', topic: 'experiences, adventures, achievements, unusual activities', grammar: 'Present perfect with ever / never; been vs gone; present perfect vs past simple', icon: '🏆' },
  { id: 18, level: 'A2', title: 'Technology', titleVi: 'Công nghệ & giao tiếp', topic: 'devices, internet, social media, apps, communication', grammar: 'will / won\'t (predictions, instant decisions, offers, promises); might for possibility', icon: '📱' },
  { id: 19, level: 'A2', title: 'Films and music', titleVi: 'Phim ảnh & âm nhạc', topic: 'types of films, music, entertainment, opinions and reviews', grammar: '-ed vs -ing adjectives (bored/boring); adverbs of manner; too / enough', icon: '🎬' },
  { id: 20, level: 'A2', title: 'Our planet', titleVi: 'Thiên nhiên & môi trường', topic: 'nature, animals, environment, recycling, natural disasters', grammar: 'First conditional (If + present simple, will + verb); unless', icon: '🌱' },

  // ---------- B1 ----------
  { id: 21, level: 'B1', title: 'Friends and relationships', titleVi: 'Bạn bè & các mối quan hệ', topic: 'personality adjectives, friendship, relationships, phrasal verbs (get on with, fall out, make up)', grammar: 'Present perfect with for / since, just / already / yet; present perfect continuous (introduction)', icon: '🤝' },
  { id: 22, level: 'B1', title: 'Learning and education', titleVi: 'Học tập & giáo dục', topic: 'education system, studying, exams, memories of school', grammar: 'Past continuous; past continuous vs past simple (when / while)', icon: '🎓' },
  { id: 23, level: 'B1', title: 'City life', titleVi: 'Cuộc sống đô thị', topic: 'city problems, transport, changes in towns, comparing past and present', grammar: 'used to / didn\'t use to; be used to vs used to (awareness)', icon: '🏙️' },
  { id: 24, level: 'B1', title: 'News and media', titleVi: 'Tin tức & truyền thông', topic: 'newspapers, TV, online news, inventions and products', grammar: 'Passive voice – present simple and past simple (is made / was invented), by + agent', icon: '📰' },
  { id: 25, level: 'B1', title: 'Work and careers', titleVi: 'Công việc & sự nghiệp', topic: 'job applications, interviews, workplace skills, career plans', grammar: 'Gerunds and infinitives (enjoy doing, want to do, verb + preposition + -ing)', icon: '💼' },
  { id: 26, level: 'B1', title: 'Stories and mysteries', titleVi: 'Câu chuyện & bí ẩn', topic: 'storytelling, mysteries, crimes, strange events, sequencing words', grammar: 'Past perfect; narrative tenses (past simple, past continuous, past perfect)', icon: '🔍' },
  { id: 27, level: 'B1', title: 'Customs and culture', titleVi: 'Phong tục & văn hóa', topic: 'traditions, festivals, etiquette, cultural differences, Vietnamese culture', grammar: 'Defining relative clauses (who, which, that, where, whose)', icon: '🏮' },
  { id: 28, level: 'B1', title: 'Dreams and wishes', titleVi: 'Ước mơ & giả định', topic: 'dreams, wishes, imaginary situations, money and lifestyle choices', grammar: 'Second conditional (If + past simple, would + verb); first vs second conditional', icon: '💭' },
  { id: 29, level: 'B1', title: 'What did they say?', titleVi: 'Giao tiếp & tường thuật', topic: 'conversations, messages, gossip, phone calls, interviews', grammar: 'Reported speech (statements & questions; say vs tell; tense backshift)', icon: '💬' },
  { id: 30, level: 'B1', title: 'Our future world', titleVi: 'Thế giới tương lai – Tổng ôn B1', topic: 'global issues, future of cities, jobs and science, predictions', grammar: 'Modals of deduction (must, might, could, can\'t) + B1 grammar review (mixed tenses, passive, conditionals)', icon: '🚀' }
]
