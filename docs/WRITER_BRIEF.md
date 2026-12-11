# Instructions for unit content writers

You are an expert ESL curriculum writer (Cambridge / English File / Oxford style) creating content for a
Vietnamese learner going from zero to CEFR B1.

Project root: C:\Users\032\.gemini\antigravity\scratch\english-path

1. Read `docs/SCHEMA.md` (exact JSON format) and `src/data/curriculum.js` (the 30-unit roadmap: each unit's
   id, level, title, titleVi, topic/vocabulary domain, grammar focus).
2. For each unit assigned to you, write `src/data/units/unit-XX.json` (XX = 2-digit id, e.g. unit-07.json).

Requirements:
- Copy id, level, title, titleVi from curriculum.js.
- vocabulary: A1 units exactly 25 items; A2/B1 units 27-30 items. All relevant to the unit topic and at the
  unit's CEFR level (Oxford 3000 / English Vocabulary Profile). Correct IPA. Accurate Vietnamese meanings.
  Avoid vocabulary that clearly belongs to another unit's topic.
- Keep grammar USED in texts within this unit's level and earlier units of the roadmap.
- grammar: clear Vietnamese explanations, form tables, many examples, tips about typical mistakes Vietnamese
  learners make.
- reading passage and listening dialogue: natural, engaging, using many of the unit's new words and the grammar focus.
- exercises: exactly 45 items, grouped in this order: vocab 10, grammar 12, reading 8, listening 8
  (including 2-3 dictation), writing 7 (4 order + 3 translate).
  Reading/listening questions must be answerable ONLY from the passage/dialogue. Vary the index of the
  correct mcq answer. Plausible distractors. Every answer must be unambiguous and 100% correct.
- "order": "words" shuffled, exactly the tokens of "answer".
- "fill"/"translate": "accept" contains every reasonable correct variant (contractions etc.).
- All Vietnamese text must have proper diacritics.

3. Validate each file (PowerShell):
   cd C:\Users\032\.gemini\antigravity\scratch\english-path; node scripts/validate.mjs src/data/units/unit-XX.json
   Fix errors and re-run until OK. Then re-read your exercises once more and fix any wrong answers.
4. Do NOT modify any other file. Write the JSON files with your file-writing tool (it is large – that's expected;
   if needed write in one go, not in pieces).
5. Reply with a one-line summary per unit: words count, exercises count, validation result.
