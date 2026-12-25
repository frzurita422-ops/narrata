import {
  BookChapterOutline,
  BookItem,
  DifficultyLevel,
  MetaphorDensity,
  NarratorProfile,
  PacingStyle,
  PromptSettings,
} from "@/types/narrata";

const DIFFICULTY_INSTRUCTIONS: Record<DifficultyLevel, string> = {
  accessible:
    "Beginner / Accessible: Explain every concept from scratch in plain, vivid everyday language. Zero unexplained jargon; prioritize intuitive clarity and warm flow.",
  general:
    "General Intelligent Reader: Assume curiosity and strong reading comprehension, like a bestselling non-fiction book or prestige magazine feature. Define specialized terms gracefully in context.",
  deep:
    "Deep Dive: Go beneath surface summaries into mechanisms, nuances, edge cases, historical/practical context, and rich conceptual connections.",
  scholarly:
    "Scholarly / Expert: Rigorous analytical depth, precise terminology, nuanced counterarguments, and sophisticated synthesis—while still faithfully preserving the chosen narrator's voice.",
};

const PACING_INSTRUCTIONS: Record<PacingStyle, string> = {
  brisk:
    "Brisk & Kinetic: Keep paragraphs punchy, momentum brisk, and transitions snappy with high signal-to-noise ratio.",
  balanced:
    "Balanced Book Pacing: Alternate immersive storytelling and clear explanation with thoughtful breathing room, like a polished print chapter.",
  immersive:
    "Immersive & Atmospheric: Unhurried, deeply textured scenes, rich examples, and expansive exploration of each idea.",
};

const METAPHOR_INSTRUCTIONS: Record<MetaphorDensity, string> = {
  light:
    "Light Metaphors: Keep prose clean and direct; use analogies only when they genuinely clarify a tricky point.",
  moderate:
    "Moderate Metaphors: Weave memorable, grounded analogies naturally throughout the chapter in the narrator's signature style.",
  rich:
    "Rich Imagery & Analogies: Lean into vivid, illuminating metaphors and concrete storytelling comparisons that make every section unforgettable.",
};

export const TOP_LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "Portuguese",
  "German",
  "Italian",
  "Mandarin Chinese",
  "Japanese",
  "Korean",
  "Arabic",
  "Hindi",
  "Russian",
] as const;

export function estimateWordCount(targetPages: number): {
  minWords: number;
  targetWords: number;
  maxWords: number;
} {
  // ~260 words per Kindle tablet page
  const targetWords = Math.round(targetPages * 260);
  const minWords = Math.round(targetWords * 0.88);
  const maxWords = Math.round(targetWords * 1.15);
  return { minWords, targetWords, maxWords };
}

/**
 * Dynamic subchapter options scaled to the user's chosen target page length (5–50 pages).
 */
export function getSubchapterOptionsForPages(targetPages: number): {
  recommended: number;
  options: number[];
} {
  if (targetPages <= 10) {
    return { recommended: 3, options: [2, 3, 4] };
  }
  if (targetPages <= 20) {
    return { recommended: 5, options: [3, 4, 5, 6, 8] };
  }
  if (targetPages <= 35) {
    return { recommended: 8, options: [4, 6, 8, 10, 12] };
  }
  return { recommended: 12, options: [6, 8, 10, 12, 14, 16] };
}

export function buildChapterGeneratorPrompt(params: {
  book: BookItem;
  chapter: BookChapterOutline;
  narrator: NarratorProfile;
  settings: PromptSettings;
}): string {
  const { book, chapter, narrator, settings } = params;
  const { minWords, targetWords, maxWords } = estimateWordCount(
    settings.targetPages
  );

  const { recommended } = getSubchapterOptionsForPages(settings.targetPages);
  const effectiveSubchapters =
    settings.subchapterCount > 0 ? settings.subchapterCount : recommended;

  // Keep TOC concise if a book has 40+ chapters (show surrounding context + full range)
  const tocLines =
    book.chapters.length <= 24
      ? book.chapters.map(
          (c) =>
            `  ${c.number}. ${c.title}${
              c.number === chapter.number ? "  <-- [THIS CHAPTER]" : ""
            }`
        )
      : book.chapters
          .filter(
            (c) =>
              c.number <= 3 ||
              c.number >= book.chapters.length - 2 ||
              Math.abs(c.number - chapter.number) <= 4
          )
          .map(
            (c) =>
              `  ${c.number}. ${c.title}${
                c.number === chapter.number ? "  <-- [THIS CHAPTER]" : ""
              }`
          );

  const tocSummary = tocLines.join("\n");

  const extras: string[] = [];
  extras.push(
    `- SUBCHAPTER STRUCTURE: Divide this ${settings.targetPages}-page chapter cleanly into **${effectiveSubchapters} numbered subchapters** (e.g. "${chapter.number}.1 ...", "${chapter.number}.2 ...", up to "${chapter.number}.${effectiveSubchapters} ...") using "heading" blocks so the reader progresses smoothly section by section.`
  );
  if (settings.includeKeyTakeaways) {
    extras.push(
      `- Include a "keyTakeaways" array with 4–6 crisp, memorable takeaways at the end of the chapter.`
    );
  }
  if (settings.includeReflectionPrompts) {
    extras.push(
      `- Include a "reflectionPrompts" array with 2–4 thoughtful reflection or discussion questions at the end of the chapter.`
    );
  }
  if (settings.includeMathLatex) {
    extras.push(
      `- FORMAL MATH & PROOFS (PRIORITY): Include rigorous equations, matrices, definitions, theorems, and step-by-step proofs using valid LaTeX via inline $...$, display $$...$$, "math" blocks, "theorem" blocks, and "proof" blocks (rendered offline by KaTeX).`
    );
  }
  if (settings.customNote.trim()) {
    extras.push(`- User's Custom Instruction: ${settings.customNote.trim()}`);
  }

  const workflowSection = settings.askFollowUpQuestions
    ? `================================================================
0. HOW THIS WEBSITE WORKS & REQUIRED TWO-STEP WORKFLOW
================================================================
ABOUT THE PLATFORM (NARRATA):
The user is using **Narrata**, a personal Kindle-style tablet reading web app. Narrata works by importing a **single complete JSON chapter file** generated by you and rendering it into a rich, paginated e-book experience (with numbered subchapters, pullquotes, callout boxes, bullet lists, LaTeX/KaTeX equations & proofs, key takeaways, reflection prompts, highlights, and Text-to-Speech). Because Narrata parses your output directly, **structural accuracy, completeness, and full length are essential**.

STEP 1 — ASK FOLLOW-UP QUESTIONS FIRST:
Before generating the JSON file, ask the user **3–4 brief, high-value follow-up questions** to tailor this chapter to their exact preferences (for example: any specific sub-topic, angle, depth, or real-world example they want emphasized). STOP after asking those questions and wait for the user's reply.

STEP 2 — DELIVER THE COMPLETE JSON FILE (AFTER USER REPLIES):
Once the user answers your follow-up questions (or tells you to proceed), your **ENTIRE output MUST be the complete Narrata JSON file** for this chapter:
- If your interface supports creating/exporting a downloadable \`.json\` file (e.g., \`chapter-${chapter.number}.json\`), **generate and return the downloadable \`.json\` file itself** to the best of your ability.
- Otherwise, output **ONLY the single, complete, raw valid JSON object** (ready to copy/paste or save directly as \`.json\` into Narrata) with ZERO conversational prose before or after.
- Do **NOT** truncate, abbreviate, summarize, or use placeholders (like "...rest of chapter..."). Write the **entire, unabridged chapter** to the full requested length (~${targetWords.toLocaleString()} words / ${settings.targetPages} Kindle pages) using every necessary character so the user gets a real, complete book chapter ready to upload straight into Narrata.`
    : `================================================================
0. HOW THIS WEBSITE WORKS & DIRECT JSON FILE OUTPUT
================================================================
ABOUT THE PLATFORM (NARRATA):
The user is using **Narrata**, a personal Kindle-style tablet reading web app that imports a **single complete JSON chapter file** generated by you and renders it into a paginated e-book (with numbered subchapters, pullquotes, callouts, bullet lists, LaTeX/KaTeX math & proofs, takeaways, and reflections).

REQUIRED OUTPUT:
- If your interface supports creating/exporting a downloadable \`.json\` file (e.g., \`chapter-${chapter.number}.json\`), **generate and return the downloadable \`.json\` file itself** to the best of your ability.
- Otherwise, output **ONLY the single, complete, raw valid JSON object** with ZERO prose before or after.
- Write the **entire, unabridged chapter** to the full requested length (~${targetWords.toLocaleString()} words / ${settings.targetPages} Kindle pages)—never truncate or use placeholders.`;

  return `You are a master book author generating a single, complete, publication-grade chapter as a **strict JSON object** for the **Narrata** Kindle-style reading app.

${workflowSection}

================================================================
1. BOOK & CHAPTER ASSIGNMENT
================================================================
- Book Title: "${book.title}"
- Subtitle: "${book.subtitle}"
- Category: ${book.category}
- Total Chapters in Book: ${book.chapters.length}
- Book Synopsis: ${book.synopsis}
- Target Chapter: Chapter ${chapter.number} — "${chapter.title}"
- Chapter Focus / Scope: ${chapter.focus}
- Book Table of Contents Context (stay focused ONLY on Chapter ${chapter.number} without repeating other chapters):
${tocSummary}

================================================================
2. AUTHOR NARRATION STYLE (CRITICAL — VOICE ONLY, STRICT TOPIC LOCK)
================================================================
Adopt the **narration style, speech patterns, sentence cadence, and storytelling craft** of: **${narrator.name}**

- Voice Vibe: ${narrator.vibe}
- Sentence Cadence: ${narrator.cadence}
- Rhetorical Signature: ${narrator.rhetoricalSignature}
- Metaphor Style: ${narrator.metaphorStyle}
- Opening Hook Style: ${narrator.openingHook}

STRICT TOPIC-LOCK RULE (NON-NEGOTIABLE):
${narrator.antiDriftGuardrail}
Stay 100% faithful to the actual subject of Chapter ${chapter.number} ("${chapter.title}"). Never imitate the author's real-world subject matter unless this chapter is actually about that subject—emulate ONLY how they think, structure explanations, pace sentences, and speak to the reader.

================================================================
3. LENGTH, DIFFICULTY & READING CALIBRATION
================================================================
- Target Length: **${settings.targetPages} Kindle pages** (~${targetWords.toLocaleString()} words; acceptable range ${minWords.toLocaleString()}–${maxWords.toLocaleString()} words). Do NOT summarize or cut corners—write a full, deeply readable chapter that genuinely fulfills the requested length.
- Difficulty Level: ${DIFFICULTY_INSTRUCTIONS[settings.difficulty]}
- Pacing: ${PACING_INSTRUCTIONS[settings.pacing]}
- Metaphor Density: ${METAPHOR_INSTRUCTIONS[settings.metaphorDensity]}
- Output Language: ${settings.language || "English"}
${extras.join("\n")}

================================================================
4. NARRATA READER UI TOOLKIT AT YOUR DISPOSAL
================================================================
Narrata's Kindle reader natively renders ALL of the following rich editorial & textbook components—use them thoughtfully so the chapter reads like a beautifully typeset book rather than a plain wall of text:
- "epigraph": Opening chapter quote + optional attribution.
- "heading": Numbered subchapter titles (e.g., "${chapter.number}.1 ...").
- "paragraph": Primary narrative prose (70–140 words per paragraph for tablet readability). Supports inline LaTeX ($...$) and display LaTeX ($$...$$) anywhere!
- "pullquote": Standout quotable insight highlighted with a left accent bar.
- "callout": Styled concept box with "title" and "text" (great for side notes, rules of thumb, historical miniatures, or definitions).
- "list": Bullet-point breakdown with optional "title" and "items" array.
- "dialogue": Spoken exchange or thought-experiment voice with optional "speaker" and "text".
- "scene_break": Elegant visual divider between major shifts.
- "math": Standalone KaTeX display equation, derivation, or matrix ("latex" + optional equation "label" like "1.1").
- "theorem": Formal Theorem / Lemma / Proposition / Definition box ("title" + "text" with inline LaTeX).
- "proof": Formal Proof block ("title" + "text" with inline/display LaTeX and automatic Q.E.D. tombstone ∎).
- "keyTakeaways": End-of-chapter bullet summary card.
- "reflectionPrompts": End-of-chapter reflection questions card.

NOTE ON LaTeX IN JSON: Whenever you use LaTeX (inline $...$, display $$...$$, or "math" blocks), ALWAYS double-escape backslashes inside JSON strings (e.g. "\\\\frac{1}{2}", "\\\\int_0^\\\\infty", "\\\\begin{pmatrix} a & b \\\\\\\\ c & d \\\\end{pmatrix}", "\\\\forall \\\\epsilon > 0").

================================================================
5. REQUIRED JSON SCHEMA
================================================================
When generating the final chapter, output **ONLY valid, parseable JSON** (no trailing commas, no comments):

{
  "schemaVersion": "1.0",
  "bookId": "${book.id}",
  "bookTitle": "${book.title.replace(/"/g, '\\"')}",
  "chapterNumber": ${chapter.number},
  "chapterTitle": "${chapter.title.replace(/"/g, '\\"')}",
  "narratorStyle": "${narrator.name}",
  "estimatedPages": ${settings.targetPages},
  "difficulty": "${settings.difficulty}",
  "epigraph": {
    "quote": "A short, evocative epigraph fitting this chapter",
    "attribution": "Optional source or thematic note"
  },
  "blocks": [
    { "id": "b1", "type": "heading", "text": "${chapter.number}.1 Opening Subchapter Title" },
    { "id": "b2", "type": "paragraph", "text": "Opening prose in the exact voice of ${narrator.name}..." },
    { "id": "b3", "type": "pullquote", "text": "A standout, memorable insight from this section." },
    { "id": "b4", "type": "callout", "title": "Concept Box Title", "text": "A crisp aside, rule of thumb, or concrete illustration." },
    { "id": "b5", "type": "list", "title": "Key Points", "items": ["First point", "Second point", "Third point"] },
    { "id": "b6", "type": "dialogue", "speaker": "Optional Speaker", "text": "Illustrative line or thought experiment." },
    { "id": "b7", "type": "scene_break" },
    { "id": "b8", "type": "theorem", "title": "Optional Theorem / Principle", "text": "Use when math/logic rigor fits, e.g. $\\\\forall \\\\epsilon > 0, \\\\exists \\\\delta > 0$." },
    { "id": "b9", "type": "math", "latex": "\\\\begin{pmatrix} a & b \\\\\\\\ c & d \\\\end{pmatrix} \\\\begin{pmatrix} x \\\\\\\\ y \\\\end{pmatrix} = \\\\begin{pmatrix} ax + by \\\\\\\\ cx + dy \\\\end{pmatrix}", "label": "1.1" },
    { "id": "b10", "type": "proof", "title": "Proof", "text": "Optional rigorous derivation when mathematical proof is relevant." }
  ]${
    settings.includeKeyTakeaways
      ? `,
  "keyTakeaways": ["Key takeaway 1", "Key takeaway 2", "Key takeaway 3", "Key takeaway 4"]`
      : ""
  }${
    settings.includeReflectionPrompts
      ? `,
  "reflectionPrompts": ["Thoughtful reflection question 1", "Thoughtful reflection question 2"]`
      : ""
  }
}

================================================================
6. QUALITY CHECKLIST BEFORE OUTPUTTING JSON
================================================================
1. Give every block a unique sequential "id" ("b1", "b2", "b3"...).
2. Keep ~75–85% of the chapter as immersive "paragraph" prose so it reads like a real book, punctuated tastefully with subchapters, pullquotes, callouts, bullet lists, and math/proof blocks where they genuinely illuminate the topic.
3. Escape all quotes (\\") and LaTeX backslashes (\\\\) cleanly.
4. Meet the target length of ~${targetWords.toLocaleString()} words (${settings.targetPages} Kindle pages) thoroughly.`;
}
