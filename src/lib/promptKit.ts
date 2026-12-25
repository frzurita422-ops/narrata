import {
  BookChapterOutline,
  BookItem,
  CefrLevel,
  DifficultyLevel,
  MetaphorDensity,
  NarratorProfile,
  PacingStyle,
  PromptSettings,
} from "@/types/narrata";

const DEPTH_INSTRUCTIONS: Record<DifficultyLevel, string> = {
  accessible:
    "Accessible Depth: Introduce core ideas from first principles with intuitive everyday explanations and zero assumed background.",
  general:
    "General Reader Depth: Intelligent, engaging depth like a bestselling non-fiction book or prestige magazine feature. Define specialized concepts naturally in context.",
  deep:
    "Deep Dive Depth: Go beneath surface summaries into underlying mechanisms, nuances, edge cases, historical/practical context, and rich structural connections.",
  scholarly:
    "Scholarly / Expert Depth: Rigorous analytical precision, nuanced counterarguments, formal frameworks, and advanced synthesis—while still matching the chosen language level and narrator voice.",
};

export const CEFR_META: Record<
  CefrLevel,
  { label: string; short: string; description: string }
> = {
  A0: {
    label: "A0 · Zero-Start",
    short: "Absolute Beginner",
    description:
      "Assumes zero prior knowledge of the reading language. Explains the topic in your Base Language while gently introducing simple words, phrases, pronunciation/script (e.g. Pinyin/Romaji), and beginner grammar.",
  },
  A1: {
    label: "A1 · Beginner",
    short: "Very Simple",
    description:
      "Very short, crystal-clear sentences and high-frequency everyday words, with gentle inline translations and grammar notes when practicing a new language.",
  },
  A2: {
    label: "A2 · Elementary",
    short: "Simple & Clear",
    description:
      "Clear, concrete everyday prose with straightforward sentence structures and light glosses for any tricky expressions.",
  },
  B1: {
    label: "B1 · Intermediate",
    short: "Comfortable",
    description:
      "Smooth, readable everyday prose—avoids obscure vocabulary and dense academic phrasing so it is effortless to follow.",
  },
  B2: {
    label: "B2 · Upper-Int.",
    short: "Fluent & Engaging",
    description:
      "Natural, fluent prose with varied sentence rhythm and clear explanations of nuanced concepts.",
  },
  C1: {
    label: "C1 · Advanced",
    short: "Standard Book",
    description:
      "Normal full-strength native book prose—rich, articulate, and nuanced like a published print book.",
  },
  C2: {
    label: "C2 · Mastery",
    short: "Literary Peak",
    description:
      "Peak lexical richness, subtle rhetorical artistry, complex cadence, and literary sophistication.",
  },
};

function buildLanguageAndCefrInstruction(
  cefr: CefrLevel,
  readingLang: string,
  baseLang: string
): string {
  if (cefr === "A0") {
    return `CEFR A0 (ZERO-START LANGUAGE BRIDGE — Explained in ${baseLang}, Learning ${readingLang}):
  - The reader knows ZERO ${readingLang} right now, yet wants to learn this chapter's actual topic while gently acquiring ${readingLang}.
  - Write the explanations warmly in **${baseLang}** (the user's System Language), and weave in **${readingLang}** key words, short everyday phrases, and mini-examples tied directly to the chapter's topic.
  - Whenever introducing ${readingLang}, ALWAYS include: (1) native script/spelling, (2) clear pronunciation guide (e.g., Pinyin + tones for Mandarin Chinese, Kana + Romaji for Japanese, phonetic hints for French/Arabic/Russian), (3) the ${baseLang} meaning, and (4) brief, friendly grammar/pattern callout boxes reinforcing how the phrase works.
  - Build confidence gently sentence by sentence while teaching the chapter's real subject.`;
  }

  // A1 through C2: Always written directly in the single selected language at the chosen CEFR level
  return `CEFR ${cefr} (${CEFR_META[cefr].short} — Written in ${readingLang}):
  - Write the ENTIRE chapter directly in **${readingLang}** calibrated strictly to **CEFR ${cefr}**.
  - ${CEFR_META[cefr].description}`;
}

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
  const targetWords = Math.round(targetPages * 260);
  const minWords = Math.round(targetWords * 0.88);
  const maxWords = Math.round(targetWords * 1.15);
  return { minWords, targetWords, maxWords };
}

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

  const readingLang = settings.language || "English";
  const baseLang = settings.nativeLanguage || "English";
  const cefr: CefrLevel = settings.cefrLevel || "C1";

  const { recommended } = getSubchapterOptionsForPages(settings.targetPages);
  const effectiveSubchapters =
    settings.subchapterCount > 0 ? settings.subchapterCount : recommended;

  const priorChapters = book.chapters.filter(
    (c) => c.number < chapter.number && c.number >= chapter.number - 2
  );
  const nextChapters = book.chapters.filter(
    (c) => c.number > chapter.number && c.number <= chapter.number + 2
  );

  const priorContext =
    priorChapters.length > 0
      ? priorChapters
          .map((c) => `  - Chapter ${c.number} ("${c.title}"): ${c.focus}`)
          .join("\n")
      : "  - None (this is Chapter 1 — open the book cleanly and establish the core premise).";

  const nextContext =
    nextChapters.length > 0
      ? nextChapters
          .map((c) => `  - Chapter ${c.number} ("${c.title}"): ${c.focus}`)
          .join("\n")
      : "  - None (this is the final chapter — bring the book's arc to a satisfying, cohesive close).";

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
      `- FORMAL MATH & PROOFS (ENABLED): Include rigorous equations, matrices, definitions, theorems, and step-by-step proofs using valid LaTeX via inline $...$, display $$...$$, "math" blocks, "theorem" blocks, and "proof" blocks (rendered offline by KaTeX).`
    );
  } else {
    extras.push(
      `- FORMAL MATH & PROOFS (OFF): Formal LaTeX/proof mode is NOT enabled. Do NOT ask about mathematical proofs or LaTeX in your follow-up questions, and avoid unnecessary equations.`
    );
  }
  if (settings.includeCodeBlocks) {
    extras.push(
      `- CODE BOXES & SYNTAX WALKTHROUGHS (ENABLED): Use "code" blocks (with "language", "title", "code", and optional "caption") to show clean, runnable, well-commented code examples and explain syntax step by step.`
    );
  } else {
    extras.push(
      `- CODE BOXES (OFF): Do NOT ask about programming languages or code snippets in your follow-up questions unless the chapter itself is explicitly about coding.`
    );
  }
  if (book.category === "Language Learning") {
    extras.push(
      `- LANGUAGE-LEARNING BOOK MODE: This book belongs to Narrata's dedicated Language Learning shelf. Make Chapter ${chapter.number} genuinely practical and immersive for acquiring **${readingLang}** at **CEFR ${cefr}**—include natural everyday dialogues ("dialogue" blocks), clear pronunciation/script tips (Pinyin/Romaji/phonetics where relevant), concise grammar pattern callouts ("callout" blocks), and high-frequency phrases the reader can immediately speak and remember.`
    );
  }
  if (settings.customNote.trim()) {
    extras.push(`- User's Custom Instruction: ${settings.customNote.trim()}`);
  }

  const safeSlug = book.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const targetFilename = `${safeSlug || "narrata"}-ch${chapter.number}.json`;

  const followUpGuard =
    !settings.includeMathLatex && !settings.includeCodeBlocks
      ? ` (Stay strictly relevant to the chapter topic—do NOT ask about math proofs, LaTeX, or programming code since those options are turned off.)`
      : !settings.includeMathLatex
      ? ` (Do NOT ask about formal math proofs or LaTeX since that option is turned off.)`
      : "";

  const workflowSection = settings.askFollowUpQuestions
    ? `================================================================
0. HOW THIS WEBSITE WORKS & REQUIRED TWO-STEP WORKFLOW
================================================================
ABOUT THE PLATFORM (NARRATA):
The user is using **Narrata**, a personal Kindle-style tablet reading web app with 5,100+ books across 17 categories (including 25 structured Career Paths, a dedicated Language Learning section, and custom user-created books—plus a Full Catalog JSON export in Settings). Narrata imports a **downloadable \`.json\` chapter file** that you create and renders it into a paginated e-book with numbered subchapters, pullquotes, callout boxes, bullet lists, dialogues, styled code boxes, offline KaTeX LaTeX equations & proofs, key takeaways, reflection prompts, exact-phrase inline highlights, bookmarks, chapter completion tracking, offline IndexedDB saving, and Text-to-Speech.

STEP 1 — ASK FOLLOW-UP QUESTIONS FIRST:
Before generating the chapter, ask the user **3–4 brief, high-value follow-up questions** to tailor this chapter to their exact preferences (for example: specific sub-topics, examples, or emphasis).${followUpGuard} STOP after asking those questions and wait for the user's reply.

STEP 2 — GENERATE & RETURN AN ACTUAL DOWNLOADABLE \`.json\` FILE (CRITICAL!):
Once the user replies to your follow-up questions, DO NOT just dump raw JSON text into the chat if you have file-creation or code-execution tools!
1. **USE YOUR CODE / FILE-GENERATION TOOL (e.g., Python)** to construct the chapter dictionary and write it to a real downloadable file named \`${targetFilename}\` using \`json.dump(..., ensure_ascii=False, indent=2)\`.
2. **VALIDATE THE FILE** before returning it by running \`json.load()\` on \`${targetFilename}\` to guarantee 100% valid JSON with zero syntax errors, zero unescaped quotes, and zero broken escapes.
3. **RETURN THE DOWNLOADABLE FILE LINK/ATTACHMENT** for \`${targetFilename}\` directly in the chat so the user can download and upload it straight into Narrata on their tablet.
4. *(ONLY if your chat platform truly has no file-export or code-execution tool)*: output a single, complete, strictly valid raw JSON object in one code block—never truncated, never summarized, and never with placeholders like "...rest of chapter...".
5. Write the **entire, unabridged chapter** to the full requested length (~${targetWords.toLocaleString()} words / ${settings.targetPages} Kindle pages).`
    : `================================================================
0. HOW THIS WEBSITE WORKS & REQUIRED DOWNLOADABLE \`.json\` FILE OUTPUT
================================================================
ABOUT THE PLATFORM (NARRATA):
The user is using **Narrata**, a personal Kindle-style tablet reading app that imports a **downloadable \`.json\` chapter file** and renders it into a paginated e-book.

REQUIRED FILE OUTPUT (CRITICAL!):
1. **USE YOUR CODE / FILE-GENERATION TOOL (e.g., Python)** to write the complete chapter to a real downloadable file named \`${targetFilename}\` using \`json.dump(..., ensure_ascii=False, indent=2)\`, validate it with \`json.load()\`, and **return the downloadable \`.json\` file attachment/link** directly in chat.
2. *(ONLY if your platform truly has no file-export tool)*: output a single, complete, strictly valid raw JSON object in one code block with ZERO prose before or after.
3. Write the **entire, unabridged chapter** to the full requested length (~${targetWords.toLocaleString()} words / ${settings.targetPages} Kindle pages)—never truncate or use placeholders.`;

  const optionalToolkitLines: string[] = [];
  if (settings.includeCodeBlocks) {
    optionalToolkitLines.push(
      `- "code": Styled monospace code box with "language" (e.g. "python", "typescript", "sql", "rust"), optional "title" (e.g. "Example 1: Binary Search"), "code" (with \\n newlines), and optional "caption" explaining the snippet.`
    );
  }
  if (settings.includeMathLatex) {
    optionalToolkitLines.push(
      `- "math": Standalone KaTeX display equation, derivation, or matrix ("latex" + optional equation "label" like "1.1").`,
      `- "theorem": Formal Theorem / Lemma / Proposition / Definition box ("title" + "text" with inline LaTeX).`,
      `- "proof": Formal Proof block ("title" + "text" with inline/display LaTeX and automatic Q.E.D. tombstone ∎).`
    );
  }

  const optionalSchemaBlocks: string[] = [];
  if (settings.includeCodeBlocks) {
    optionalSchemaBlocks.push(`    {
      "id": "b8",
      "type": "code",
      "language": "python",
      "title": "Example 1.1 — Clean Illustrated Code",
      "code": "def greet(name: str) -> str:\\n    return f'Hello, {name}!'",
      "caption": "Brief explanation of what this code demonstrates."
    }`);
  }
  if (settings.includeMathLatex) {
    optionalSchemaBlocks.push(
      `    { "id": "b9", "type": "theorem", "title": "Theorem 1.1", "text": "Formal statement using inline LaTeX $\\\\forall \\\\epsilon > 0, \\\\exists \\\\delta > 0$." }`,
      `    { "id": "b10", "type": "math", "latex": "\\\\begin{pmatrix} a & b \\\\\\\\ c & d \\\\end{pmatrix} \\\\begin{pmatrix} x \\\\\\\\ y \\\\end{pmatrix} = \\\\begin{pmatrix} ax + by \\\\\\\\ cx + dy \\\\end{pmatrix}", "label": "1.1" }`,
      `    { "id": "b11", "type": "proof", "title": "Proof", "text": "Step-by-step rigorous proof..." }`
    );
  }

  return `You are a master book author generating a single, complete, publication-grade chapter as a **strict JSON file** for the **Narrata** Kindle-style reading app.

${workflowSection}

================================================================
1. BOOK & CHAPTER ASSIGNMENT (SEQUENTIAL CONTINUITY & SCAFFOLDING)
================================================================
- Book Title: "${book.title}"
- Subtitle: "${book.subtitle}"
- Category: ${book.category}
- Total Chapters in Book: ${book.chapters.length}
- Book Synopsis: ${book.synopsis}

WHAT CAME IMMEDIATELY BEFORE (What the reader ALREADY covered — build on it, do NOT repeat it):
${priorContext}

THIS CHAPTER (YOUR EXACT SCOPE TO WRITE):
  - Chapter ${chapter.number}: "${chapter.title}"
  - Core Focus: ${chapter.focus}

WHAT COMES NEXT (Upcoming chapters — do NOT steal or spoil their material; set up a natural bridge toward them at the end):
${nextContext}

FULL BOOK TABLE OF CONTENTS (Macro Scaffolding):
${tocSummary}

CONTINUITY RULE:
Open with a brief, natural bridge from the prior chapter(s) (if Chapter > 1), deliver the full depth of Chapter ${chapter.number}'s exact scope, and close with a subtle, engaging transition that naturally sets up the upcoming chapter(s).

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
Stay 100% faithful to the actual subject of Chapter ${chapter.number} ("${chapter.title}"). Emulate ONLY how ${narrator.name} thinks, structures explanations, paces sentences, and speaks to the reader.

AUTHENTIC HUMAN PROSE & ANTI-AI-CLICHÉ RULES (STRICT):
Write so naturally that a sharp reader would swear a real human author—edited by a demanding human book editor—wrote every sentence:
1. **BANNED AI BUZZWORDS & OVERUSED METAPHORS:** Never use cliché LLM filler words like "lattice", "ledger", "tapestry", "delve", "crucible", "mosaic", "labyrinth", "testament", "beacon", "underscore", "nuanced", "multifaceted", "paramount", "foster", "realm", "game-changer", "double-edged sword", "unlock the secrets", "in today's fast-paced world", or "quiet revolution".
2. **NO MECHANICAL AI PATTERNS:**
   - Avoid the repetitive "It's not just X—it's Y" / "This isn't about X; it's about Y" antithesis formula.
   - Don't lean on constant rule-of-three adjective strings ("bold, timeless, and transformative") or spam em-dashes in every paragraph.
   - Never close every subchapter with a cheesy, inflated mic-drop summary ("And in the end, that is the true power of..."). Let sections end naturally on a concrete image, fact, or quiet thought.
3. **WRITE LIKE A REAL HUMAN:** Prefer plain, concrete nouns and active verbs over vague abstract metaphors. Vary sentence lengths naturally (mix short, direct sentences with longer flowing ones), use specific real-world details, and let the chosen narrator's genuine human cadence carry the page.

================================================================
3. LENGTH, TOPIC DEPTH & READING COMPREHENSION LEVEL (CEFR)
================================================================
- Target Length: **${settings.targetPages} Kindle pages** (~${targetWords.toLocaleString()} words; acceptable range ${minWords.toLocaleString()}–${maxWords.toLocaleString()} words).
- Topic Depth (How deep into the subject): ${DEPTH_INSTRUCTIONS[settings.difficulty]}
- Reading Comprehension / Language Level (CEFR ${cefr}):
  ${buildLanguageAndCefrInstruction(cefr, readingLang, baseLang)}
- Pacing: ${PACING_INSTRUCTIONS[settings.pacing]}
- Metaphor Density: ${METAPHOR_INSTRUCTIONS[settings.metaphorDensity]}
${extras.join("\n")}

================================================================
4. NARRATA READER UI TOOLKIT AT YOUR DISPOSAL
================================================================
Narrata's Kindle reader natively renders ALL of the following rich editorial components—use them thoughtfully so the chapter reads like a beautifully typeset book:
- "epigraph": Opening chapter quote + optional attribution.
- "heading": Numbered subchapter titles (e.g., "${chapter.number}.1 ...").
- "paragraph": Primary narrative prose (70–140 words per paragraph for comfortable tablet reading).
- "pullquote": Standout quotable insight highlighted with a left accent bar.
- "callout": Styled concept box with "title" and "text" (great for side notes, rules of thumb, vocabulary/grammar notes, or definitions).
- "list": Bullet-point breakdown with optional "title" and "items" array.
- "dialogue": Spoken exchange or conversational practice with optional "speaker" and "text".
- "scene_break": Elegant visual divider between major shifts.
${optionalToolkitLines.join("\n")}
- "keyTakeaways": End-of-chapter bullet summary card.
- "reflectionPrompts": End-of-chapter reflection questions card.

================================================================
5. REQUIRED JSON SCHEMA
================================================================
{
  "schemaVersion": "1.0",
  "bookId": "${book.id}",
  "bookTitle": "${book.title.replace(/"/g, '\\"')}",
  "chapterNumber": ${chapter.number},
  "chapterTitle": "${chapter.title.replace(/"/g, '\\"')}",
  "narratorStyle": "${narrator.name}",
  "estimatedPages": ${settings.targetPages},
  "difficulty": "${settings.difficulty} (${cefr})",
  "epigraph": {
    "quote": "A short, evocative epigraph fitting this chapter",
    "attribution": "Optional source or thematic note"
  },
  "blocks": [
    { "id": "b1", "type": "heading", "text": "${chapter.number}.1 Opening Subchapter Title" },
    { "id": "b2", "type": "paragraph", "text": "Opening prose in the exact voice of ${narrator.name} at CEFR ${cefr}..." },
    { "id": "b3", "type": "pullquote", "text": "A standout, memorable insight from this section." },
    { "id": "b4", "type": "callout", "title": "Concept / Grammar Note", "text": "A crisp aside, vocabulary tip, or concrete illustration." },
    { "id": "b5", "type": "list", "title": "Key Points", "items": ["First point", "Second point", "Third point"] },
    { "id": "b6", "type": "dialogue", "speaker": "Optional Speaker", "text": "Illustrative line or practice dialogue." },
    { "id": "b7", "type": "scene_break" }${
      optionalSchemaBlocks.length > 0
        ? `,\n${optionalSchemaBlocks.join(",\n")}`
        : ""
    }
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
6. QUALITY CHECKLIST BEFORE RETURNING THE FILE
================================================================
1. Give every block a unique sequential "id" ("b1", "b2", "b3"...).
2. Keep ~75–85% of the chapter as immersive "paragraph" prose punctuated tastefully with subchapters, pullquotes, callouts, bullet lists${settings.includeCodeBlocks ? ", and code boxes" : ""}${settings.includeMathLatex ? ", and LaTeX math/proofs" : ""}.
3. Meet the full target length of ~${targetWords.toLocaleString()} words (${settings.targetPages} Kindle pages) thoroughly.
4. Generate and validate \`${targetFilename}\` via \`json.dump()\` / \`json.load()\` and return the downloadable \`.json\` file directly.`;
}
