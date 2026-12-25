import { ChapterBlock, ChapterBlockType, ChapterContent } from "@/types/narrata";

export interface ParseChapterResult {
  ok: boolean;
  data?: ChapterContent;
  error?: string;
  warnings: string[];
  wordCount: number;
}

const VALID_BLOCK_TYPES = new Set<ChapterBlockType>([
  "paragraph",
  "heading",
  "pullquote",
  "callout",
  "scene_break",
  "list",
  "dialogue",
  "math",
  "theorem",
  "proof",
  "code",
]);

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  // Match ```json ... ``` or ``` ... ```
  const fenceMatch = trimmed.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  return trimmed;
}

function extractJsonEnvelope(raw: string): string {
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return raw.slice(firstBrace, lastBrace + 1);
  }
  return raw;
}

function repairCommonLlmJsonGlitches(input: string): string {
  let s = input;
  // Replace BOM / zero-width chars
  s = s.replace(/^\uFEFF/, "").replace(/[\u200B-\u200D]/g, "");
  // Remove trailing commas before } or ]
  s = s.replace(/,\s*([}\]])/g, "$1");
  return s;
}

/**
 * Character-by-character JSON string repair:
 * - Escapes raw unescaped newlines/tabs inside JSON strings
 * - Fixes invalid single backslashes (e.g., LaTeX \frac, \alpha, \begin) inside strings
 */
function repairStringInternals(input: string): string {
  let out = "";
  let inString = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (!inString) {
      if (ch === '"') inString = true;
      out += ch;
      continue;
    }

    // Inside a JSON string literal
    if (ch === "\\") {
      const next = input[i + 1];
      if (!next) {
        out += "\\\\";
        continue;
      }
      // Valid JSON escape sequences: ", \, /, b, f, n, r, t, uXXXX
      if (
        next === '"' ||
        next === "\\" ||
        next === "/" ||
        next === "b" ||
        next === "f" ||
        next === "n" ||
        next === "r" ||
        next === "t"
      ) {
        out += ch + next;
        i++;
      } else if (
        next === "u" &&
        /^[0-9a-fA-F]{4}$/.test(input.slice(i + 2, i + 6))
      ) {
        out += input.slice(i, i + 6);
        i += 5;
      } else {
        // Invalid escape (common with LaTeX like \frac, \alpha, \sigma) -> double-escape it
        out += "\\\\" + next;
        i++;
      }
      continue;
    }

    if (ch === '"') {
      inString = false;
      out += ch;
      continue;
    }

    if (ch === "\n") {
      out += "\\n";
      continue;
    }
    if (ch === "\r") {
      continue;
    }
    if (ch === "\t") {
      out += "\\t";
      continue;
    }

    out += ch;
  }
  return out;
}

/**
 * Attempts to recover a truncated AI JSON response by closing open arrays/objects
 * after the last cleanly completed block object.
 */
function tryRecoverTruncatedJson(input: string): string | null {
  const repaired = repairCommonLlmJsonGlitches(repairStringInternals(input));
  const lastCompleteBlockEnd = repaired.lastIndexOf("}");
  if (lastCompleteBlockEnd === -1) return null;

  let slice = repaired.slice(0, lastCompleteBlockEnd + 1);
  // Strip any trailing comma before closing
  slice = slice.replace(/,\s*$/, "");

  // Count open brackets/braces outside strings
  const stack: string[] = [];
  let inStr = false;
  for (let i = 0; i < slice.length; i++) {
    const c = slice[i];
    if (inStr) {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{") stack.push("}");
    else if (c === "[") stack.push("]");
    else if (c === "}" || c === "]") {
      if (stack.length > 0 && stack[stack.length - 1] === c) {
        stack.pop();
      }
    }
  }

  if (inStr) slice += '"';
  while (stack.length > 0) {
    slice += stack.pop();
  }
  return repairCommonLlmJsonGlitches(slice);
}

export function countChapterWords(chapter: ChapterContent): number {
  let words = 0;
  for (const b of chapter.blocks) {
    if (b.text) words += b.text.trim().split(/\s+/).filter(Boolean).length;
    if (b.title) words += b.title.trim().split(/\s+/).filter(Boolean).length;
    if (b.items) {
      for (const item of b.items) {
        words += item.trim().split(/\s+/).filter(Boolean).length;
      }
    }
  }
  return words;
}

export function parseAndSanitizeChapterJson(
  rawInput: string,
  fallback?: {
    bookId?: string;
    bookTitle?: string;
    chapterNumber?: number;
    chapterTitle?: string;
    narratorStyle?: string;
  }
): ParseChapterResult {
  const warnings: string[] = [];

  if (!rawInput || !rawInput.trim()) {
    return {
      ok: false,
      error: "Paste or upload a JSON chapter file first.",
      warnings,
      wordCount: 0,
    };
  }

  let candidate = stripCodeFences(rawInput);
  candidate = extractJsonEnvelope(candidate);
  candidate = repairCommonLlmJsonGlitches(candidate);

  let parsed: unknown;
  const parseAttempts: Array<{ label?: string; fn: () => unknown }> = [
    { fn: () => JSON.parse(candidate) },
    {
      label: "Automatically repaired unescaped newlines or LaTeX backslashes.",
      fn: () =>
        JSON.parse(repairCommonLlmJsonGlitches(repairStringInternals(candidate))),
    },
    {
      label: "Automatically fixed smart quotes and escape sequences.",
      fn: () => {
        const curlyFixed = candidate
          .replace(/[\u201C\u201D]/g, '"')
          .replace(/[\u2018\u2019]/g, "'");
        return JSON.parse(
          repairCommonLlmJsonGlitches(repairStringInternals(curlyFixed))
        );
      },
    },
    {
      label:
        "Recovered a truncated AI response—all completed paragraphs were preserved.",
      fn: () => {
        const recovered = tryRecoverTruncatedJson(candidate);
        if (!recovered) throw new Error("Unrecoverable");
        return JSON.parse(recovered);
      },
    },
  ];

  let lastErr: unknown = null;
  for (const attempt of parseAttempts) {
    try {
      parsed = attempt.fn();
      if (attempt.label) warnings.push(attempt.label);
      lastErr = null;
      break;
    } catch (e) {
      lastErr = e;
    }
  }

  if (lastErr) {
    const msg = lastErr instanceof Error ? lastErr.message : "Invalid JSON syntax";
    return {
      ok: false,
      error: `Could not parse JSON: ${msg}. Ask the AI to write and attach a validated .json file using json.dump().`,
      warnings,
      wordCount: 0,
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      error: "Top-level JSON must be an object containing a 'blocks' array.",
      warnings,
      wordCount: 0,
    };
  }

  const obj = parsed as Record<string, unknown>;

  // Accept 'blocks', or fallback to 'content' / 'paragraphs' / 'sections' if an AI drifted slightly
  let rawBlocks: unknown[] = [];
  if (Array.isArray(obj.blocks)) {
    rawBlocks = obj.blocks;
  } else if (Array.isArray(obj.paragraphs)) {
    rawBlocks = obj.paragraphs.map((p, idx) =>
      typeof p === "string"
        ? { id: `b${idx + 1}`, type: "paragraph", text: p }
        : p
    );
    warnings.push("Converted 'paragraphs' array into standard Narrata blocks.");
  } else if (Array.isArray(obj.content)) {
    rawBlocks = obj.content;
    warnings.push("Converted 'content' array into standard Narrata blocks.");
  } else {
    return {
      ok: false,
      error: "Missing required 'blocks' array in the chapter JSON.",
      warnings,
      wordCount: 0,
    };
  }

  const blocks: ChapterBlock[] = [];
  rawBlocks.forEach((rawBlock, idx) => {
    if (typeof rawBlock === "string" && rawBlock.trim()) {
      blocks.push({
        id: `b${idx + 1}`,
        type: "paragraph",
        text: rawBlock.trim(),
      });
      return;
    }
    if (!rawBlock || typeof rawBlock !== "object") return;
    const rb = rawBlock as Record<string, unknown>;
    const rawType = String(rb.type ?? "paragraph").toLowerCase() as ChapterBlockType;
    const type: ChapterBlockType = VALID_BLOCK_TYPES.has(rawType)
      ? rawType
      : "paragraph";
    const id =
      typeof rb.id === "string" && rb.id.trim() ? rb.id.trim() : `b${idx + 1}`;

    if (type === "scene_break") {
      blocks.push({ id, type });
      return;
    }

    if (type === "list") {
      const items = Array.isArray(rb.items)
        ? rb.items.map((x) => String(x).trim()).filter(Boolean)
        : [];
      if (items.length > 0) {
        blocks.push({
          id,
          type,
          title: typeof rb.title === "string" ? rb.title.trim() : undefined,
          items,
        });
      }
      return;
    }

    if (type === "math") {
      const latex =
        typeof rb.latex === "string" && rb.latex.trim()
          ? rb.latex.trim()
          : typeof rb.text === "string"
          ? rb.text.trim()
          : "";
      if (latex) {
        blocks.push({
          id,
          type,
          latex,
          label: typeof rb.label === "string" ? rb.label.trim() : undefined,
        });
      }
      return;
    }

    if (type === "code") {
      const code =
        typeof rb.code === "string" && rb.code.trim()
          ? rb.code
          : typeof rb.text === "string"
          ? rb.text
          : "";
      if (code.trim()) {
        blocks.push({
          id,
          type,
          code,
          language:
            typeof rb.language === "string" ? rb.language.trim() : "text",
          title: typeof rb.title === "string" ? rb.title.trim() : undefined,
          caption:
            typeof rb.caption === "string" ? rb.caption.trim() : undefined,
        });
      }
      return;
    }

    const text = typeof rb.text === "string" ? rb.text.trim() : "";
    if (!text) return;

    blocks.push({
      id,
      type,
      text,
      title: typeof rb.title === "string" ? rb.title.trim() : undefined,
      speaker: typeof rb.speaker === "string" ? rb.speaker.trim() : undefined,
    });
  });

  if (blocks.length === 0) {
    return {
      ok: false,
      error: "No readable text blocks were found inside 'blocks'.",
      warnings,
      wordCount: 0,
    };
  }

  const epigraphRaw = obj.epigraph as Record<string, unknown> | undefined;
  const epigraph =
    epigraphRaw && typeof epigraphRaw.quote === "string" && epigraphRaw.quote.trim()
      ? {
          quote: epigraphRaw.quote.trim(),
          attribution:
            typeof epigraphRaw.attribution === "string"
              ? epigraphRaw.attribution.trim()
              : undefined,
        }
      : undefined;

  const keyTakeaways = Array.isArray(obj.keyTakeaways)
    ? obj.keyTakeaways.map((x) => String(x).trim()).filter(Boolean)
    : undefined;

  const reflectionPrompts = Array.isArray(obj.reflectionPrompts)
    ? obj.reflectionPrompts.map((x) => String(x).trim()).filter(Boolean)
    : undefined;

  const data: ChapterContent = {
    schemaVersion: String(obj.schemaVersion ?? "1.0"),
    bookId:
      typeof obj.bookId === "string" && obj.bookId.trim()
        ? obj.bookId.trim()
        : fallback?.bookId,
    bookTitle:
      typeof obj.bookTitle === "string" && obj.bookTitle.trim()
        ? obj.bookTitle.trim()
        : fallback?.bookTitle ?? "Untitled Book",
    chapterNumber:
      typeof obj.chapterNumber === "number" && Number.isFinite(obj.chapterNumber)
        ? obj.chapterNumber
        : fallback?.chapterNumber ?? 1,
    chapterTitle:
      typeof obj.chapterTitle === "string" && obj.chapterTitle.trim()
        ? obj.chapterTitle.trim()
        : fallback?.chapterTitle ?? "Untitled Chapter",
    narratorStyle:
      typeof obj.narratorStyle === "string" && obj.narratorStyle.trim()
        ? obj.narratorStyle.trim()
        : fallback?.narratorStyle ?? "Custom Narrator",
    estimatedPages:
      typeof obj.estimatedPages === "number" && Number.isFinite(obj.estimatedPages)
        ? obj.estimatedPages
        : Math.max(1, Math.round(blocks.length / 4)),
    difficulty:
      typeof obj.difficulty === "string" && obj.difficulty.trim()
        ? obj.difficulty.trim()
        : "general",
    epigraph,
    blocks,
    keyTakeaways,
    reflectionPrompts,
  };

  const wordCount = countChapterWords(data);

  return {
    ok: true,
    data,
    warnings,
    wordCount,
  };
}
