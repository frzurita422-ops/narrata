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
    "General Intelligent Reader: Assume curiosity and strong reading comprehension, like a bestselling non-fiction book or Prestige magazine feature. Define specialized terms gracefully in context.",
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

  const tocSummary = book.chapters
    .map(
      (c) =>
        `  ${c.number}. ${c.title}${
          c.number === chapter.number ? "  <-- [THIS CHAPTER]" : ""
        }`
    )
    .join("\n");

  const extras: string[] = [];
  if (settings.includeKeyTakeaways) {
    extras.push(
      `- Include a "keyTakeaways" array with 4–6 crisp, memorable takeaways from this chapter.`
    );
  }
  if (settings.includeReflectionPrompts) {
    extras.push(
      `- Include a "reflectionPrompts" array with 2–4 thoughtful reflection or discussion questions.`
    );
  }
  if (settings.subchapterCount > 0) {
    extras.push(
      `- SUBCHAPTER STRUCTURE: Divide this chapter cleanly into exactly **${settings.subchapterCount} numbered subchapters** (e.g. "${chapter.number}.1 ...", "${chapter.number}.2 ...", up to "${chapter.number}.${settings.subchapterCount} ...") using "heading" blocks so the reader can progress smoothly section by section.`
    );
  }
  if (settings.includeMathLatex) {
    extras.push(
      `- MATHEMATICAL & TEXTBOOK RIGOR (LaTeX ENABLED): Include formal equations, matrices, definitions, theorems, and step-by-step proofs using valid LaTeX! Use inline math wrapped in $...$, standalone equations/matrices in "math" blocks (with "latex" field), formal statements in "theorem" blocks (with "title" and "text"), and rigorous derivations in "proof" blocks. IMPORTANT: Remember to double-escape every LaTeX backslash inside JSON strings (e.g. "\\\\frac{1}{2}", "\\\\begin{pmatrix} a & b \\\\\\\\ c & d \\\\end{pmatrix}", "\\\\forall \\\\epsilon > 0").`
    );
  }
  if (settings.customNote.trim()) {
    extras.push(`- User's Custom Instruction: ${settings.customNote.trim()}`);
  }

  return `You are a master book author generating a single, complete, publication-grade chapter as a **strict JSON object** for the **Narrata** Kindle-style reading app.

================================================================
1. BOOK & CHAPTER ASSIGNMENT
================================================================
- Book Title: "${book.title}"
- Subtitle: "${book.subtitle}"
- Category: ${book.category}
- Book Synopsis: ${book.synopsis}
- Target Chapter: Chapter ${chapter.number} — "${chapter.title}"
- Chapter Focus / Scope: ${chapter.focus}
- Full Book Table of Contents (for continuity—stay focused ONLY on Chapter ${chapter.number}, without spoiling or repeating other chapters):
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
- Target Length: **${settings.targetPages} Kindle pages** (~${targetWords.toLocaleString()} words; acceptable range ${minWords.toLocaleString()}–${maxWords.toLocaleString()} words). Do NOT cut corners or summarize—write a full, rich, deeply readable chapter that genuinely meets the requested length.
- Difficulty Level: ${DIFFICULTY_INSTRUCTIONS[settings.difficulty]}
- Pacing: ${PACING_INSTRUCTIONS[settings.pacing]}
- Metaphor Density: ${METAPHOR_INSTRUCTIONS[settings.metaphorDensity]}
- Output Language: ${settings.language || "English"}
${extras.length > 0 ? extras.join("\n") : ""}

================================================================
4. REQUIRED JSON SCHEMA (OUTPUT RAW JSON ONLY)
================================================================
Return **ONLY valid, parseable JSON** (no markdown prose outside the JSON, no comments, no trailing commas). Use the exact structure below:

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
    "quote": "A short, original evocative epigraph line fitting this chapter",
    "attribution": "Optional source or thematic note"
  },
  "blocks": [
    {
      "id": "b1",
      "type": "paragraph",
      "text": "Opening paragraph written in the exact cadence and voice of ${narrator.name}..."
    },
    {
      "id": "b2",
      "type": "heading",
      "text": "A compelling section subheading"
    },
    {
      "id": "b3",
      "type": "paragraph",
      "text": "Rich, well-crafted body paragraph (aim for 70–140 words per paragraph for comfortable tablet reading)..."
    },
    {
      "id": "b4",
      "type": "pullquote",
      "text": "A standout, quotable insight from the chapter that deserves visual emphasis."
    },
    {
      "id": "b5",
      "type": "callout",
      "title": "Optional Side Note / Concept Box Title",
      "text": "A crisp aside, historical miniature, or practical breakdown."
    },
    {
      "id": "b6",
      "type": "list",
      "title": "Optional list heading",
      "items": ["First concise point", "Second concise point", "Third concise point"]
    },
    {
      "id": "b7",
      "type": "dialogue",
      "speaker": "Optional speaker name (great for narrative scenes or thought experiments)",
      "text": "Spoken line or illustrative exchange."
    },
    {
      "id": "b8",
      "type": "scene_break"
    }${
      settings.includeMathLatex
        ? `,
    {
      "id": "b9",
      "type": "theorem",
      "title": "Theorem 1.1 (Optional Theorem / Lemma / Definition Title)",
      "text": "Formal statement using inline LaTeX such as $\\\\forall \\\\epsilon > 0, \\\\exists \\\\delta > 0$..."
    },
    {
      "id": "b10",
      "type": "math",
      "latex": "\\\\begin{pmatrix} a & b \\\\\\\\ c & d \\\\end{pmatrix} \\\\begin{pmatrix} x \\\\\\\\ y \\\\end{pmatrix} = \\\\begin{pmatrix} ax + by \\\\\\\\ cx + dy \\\\end{pmatrix}",
      "label": "1.1"
    },
    {
      "id": "b11",
      "type": "proof",
      "title": "Proof",
      "text": "Step-by-step rigorous proof with inline $...$ and display $$...$$ equations..."
    }`
        : ""
    }
  ]${
    settings.includeKeyTakeaways
      ? `,
  "keyTakeaways": [
    "Key takeaway 1",
    "Key takeaway 2"
  ]`
      : ""
  }${
    settings.includeReflectionPrompts
      ? `,
  "reflectionPrompts": [
    "Thoughtful reflection prompt 1",
    "Thoughtful reflection prompt 2"
  ]`
      : ""
  }
}

================================================================
5. QUALITY CHECKLIST BEFORE RESPONDING
================================================================
1. Give every block a unique sequential "id" ("b1", "b2", "b3"...).
2. Use primarily "paragraph" blocks (~75–85% of the chapter) so it reads like a real, immersive book, punctuated tastefully with "heading", "pullquote", "callout", "list", "dialogue", and "scene_break" blocks.
3. Escape all double quotes inside JSON strings properly (\\") and never include unescaped literal newlines inside string values.
4. Meet the target length of ~${targetWords.toLocaleString()} words (${settings.targetPages} Kindle pages) thoroughly and engagingly.
5. Output ONLY the JSON object.`;
}
