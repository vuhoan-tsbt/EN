# Lesson JSON schema (src/data/units/unit-XX.json)

One file per unit. UTF-8, valid JSON (no comments, no trailing commas).
All Vietnamese text must have full diacritics (tiếng Việt có dấu).

```jsonc
{
  "id": 1,                         // number, matches curriculum
  "level": "A1",                   // "A1" | "A2" | "B1"
  "title": "Hello! Nice to meet you",
  "titleVi": "Chào hỏi & giới thiệu",
  "objectives": ["Chào hỏi và giới thiệu tên", "..."],   // 3-5 items, Vietnamese, "Sau bài này bạn có thể..."

  "vocabulary": [                  // 25-30 items (A1: exactly 25; A2/B1: 25-30)
    {
      "word": "hello",             // headword, lowercase unless proper noun; phrases allowed ("get up")
      "ipa": "/həˈləʊ/",           // British or American IPA, wrapped in slashes
      "pos": "exclamation",        // noun | verb | adjective | adverb | phrase | phrasal verb | preposition | pronoun | exclamation | determiner | conjunction | number
      "meaning": "xin chào",       // Vietnamese meaning, short
      "example": "Hello, my name is Anna.",   // natural English sentence at the unit level, contains the word
      "exampleVi": "Xin chào, tên tôi là Anna."
    }
  ],

  "grammar": {
    "title": "Động từ TO BE (am / is / are)",
    "intro": "Short Vietnamese intro (2-4 sentences) explaining WHEN and WHY we use it.",
    "sections": [                  // 2-4 sections
      {
        "heading": "1. Thể khẳng định",
        "explanation": "Vietnamese explanation, 1-4 sentences.",
        "table": [["Chủ ngữ", "to be", "Ví dụ"], ["I", "am", "I am a student."]],   // optional, first row = header
        "examples": [{ "en": "She is a doctor.", "vi": "Cô ấy là bác sĩ." }]          // 2-5 examples
      }
    ],
    "tips": ["Common mistake / tip in Vietnamese, e.g. Người Việt hay quên 'to be': ❌ I happy → ✅ I am happy."]  // 2-4 items
  },

  "reading": {
    "title": "Title in English",
    "text": "Passage. Paragraphs separated by \n\n. Length: A1 120-180 words, A2 180-250, B1 250-350. Uses the unit vocabulary and grammar heavily.",
    "translation": "Full Vietnamese translation of the passage (same paragraph breaks)."
  },

  "listening": {
    "title": "Title in English",
    "context": "Vietnamese one-line context, e.g. Anna gặp Tom ở trường lần đầu tiên.",
    "lines": [                     // 10-18 lines, a natural dialogue between 2 (max 3) speakers
      { "speaker": "Anna", "gender": "female", "text": "Hi! I'm Anna." },
      { "speaker": "Tom",  "gender": "male",   "text": "Hello, Anna. I'm Tom." }
    ]
  },

  "writing": {
    "prompt": "English task, e.g. Write a short paragraph to introduce yourself.",
    "promptVi": "Vietnamese version of the task",
    "minWords": 40,                // A1 30-50, A2 60-90, B1 100-140
    "checklist": ["Vietnamese checklist items the learner should include", "..."],   // 3-5
    "usefulPhrases": ["My name is ...", "I'm from ..."],                               // 4-8
    "sampleAnswer": "A model answer in English that meets minWords."
  },

  "exercises": [ /* 40-50 items, see below */ ]
}
```

## Exercises (40-50 per unit; target 45)

Every exercise has `"skill"`: `"vocab" | "grammar" | "reading" | "listening" | "writing"` and an
`"explanation"` in Vietnamese (why the answer is correct; short).

Required distribution (for a 45-item unit):
- vocab: 10  (mcq or fill)
- grammar: 12 (mcq or fill)
- reading: 8 (mcq or truefalse – ONLY about the reading passage)
- listening: 8 (mcq or truefalse about the dialogue, plus 2-3 `dictation`)
- writing: 7 (4 `order` + 3 `translate`)

Types:

```jsonc
// Multiple choice – exactly 4 options, "answer" = 0-based index of the correct option.
{ "type": "mcq", "skill": "grammar", "question": "She ___ a teacher.", "options": ["am", "is", "are", "be"], "answer": 1, "explanation": "..." }

// Fill in the blank – the question contains "___" exactly once. "answer" is the canonical answer;
// "accept" lists ALL acceptable answers (including the canonical one, include contractions variants).
{ "type": "fill", "skill": "grammar", "question": "They ___ (be) from Japan.", "answer": "are", "accept": ["are"], "hint": "Chủ ngữ số nhiều", "explanation": "..." }

// True / False
{ "type": "truefalse", "skill": "reading", "statement": "Anna is 20 years old.", "answer": true, "explanation": "..." }

// Sentence ordering (Duolingo style). "words" is the SHUFFLED list of tokens; joining the correctly ordered tokens
// with spaces must equal "answer" exactly (punctuation attached to the last word, e.g. "student.").
{ "type": "order", "skill": "writing", "vi": "Tôi là một học sinh.", "words": ["student.", "I", "a", "am"], "answer": "I am a student.", "explanation": "..." }

// Translate Vietnamese → English. "accept" = list of acceptable English answers (2-4 variants incl. contractions).
{ "type": "translate", "skill": "writing", "vi": "Cô ấy là bác sĩ.", "answer": "She is a doctor.", "accept": ["She is a doctor.", "She's a doctor."], "explanation": "..." }

// Dictation – the app reads "text" aloud with TTS; the learner types it.
{ "type": "dictation", "skill": "listening", "text": "Nice to meet you.", "explanation": "..." }
```

Comparison of answers in the app is case-insensitive and ignores final punctuation and extra spaces.
