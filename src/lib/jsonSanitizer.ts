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
  // Normalize smart quotes ONLY when used as JSON structural quotes or safely leave inner ones
  // Replace BOM / zero-width chars
  s = s.replace(/^\uFEFF/, "").replace(/[\u200B-\u200D]/g, "");
  // Remove trailing commas before } or ]
  s = s.replace(/,\s*([}\]])/g, "$1");
  return s;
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
  try {
    parsed = JSON.parse(candidate);
  } catch (err) {
    // Second-pass attempt: replace curly quotes around keys/values
    try {
      const curlyFixed = candidate
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'");
      parsed = JSON.parse(repairCommonLlmJsonGlitches(curlyFixed));
      warnings.push("Automatically fixed smart quotes in the JSON.");
    } catch {
      const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
      return {
        ok: false,
        error: `Could not parse JSON: ${msg}. Make sure the AI finished generating the entire JSON object.`,
        warnings,
        wordCount: 0,
      };
    }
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
