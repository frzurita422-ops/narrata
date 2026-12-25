"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders plain prose mixed with inline `$...$` and display `$$...$$` LaTeX math
 * using local bundled KaTeX (works 100% offline, never crashes on imperfect AI LaTeX).
 */
export function MathText({ text, className = "" }: MathTextProps) {
  const parts = useMemo(() => {
    if (!text) return [];
    // Split on $$...$$ (display) or $...$ (inline)
    const regex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n])+?\$)/g;
    const tokens: Array<{ kind: "text" | "inline" | "display"; value: string }> =
      [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({
          kind: "text",
          value: text.slice(lastIndex, match.index),
        });
      }
      const raw = match[0];
      if (raw.startsWith("$$") && raw.endsWith("$$")) {
        tokens.push({
          kind: "display",
          value: raw.slice(2, -2).trim(),
        });
      } else {
        tokens.push({
          kind: "inline",
          value: raw.slice(1, -1).trim(),
        });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      tokens.push({ kind: "text", value: text.slice(lastIndex) });
    }
    return tokens;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.kind === "text") {
          return <React.Fragment key={idx}>{part.value}</React.Fragment>;
        }
        const html = katex.renderToString(part.value, {
          displayMode: part.kind === "display",
          throwOnError: false,
          strict: false,
          trust: false,
        });
        if (part.kind === "display") {
          return (
            <span
              key={idx}
              className="my-3 block overflow-x-auto py-1 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return (
          <span
            key={idx}
            className="inline-block align-baseline px-0.5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}

export function DisplayMathBlock({
  latex,
  label,
}: {
  latex: string;
  label?: string;
}) {
  const html = useMemo(() => {
    const cleaned = latex
      .trim()
      .replace(/^\$\$/, "")
      .replace(/\$\$$/, "")
      .trim();
    return katex.renderToString(cleaned, {
      displayMode: true,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  }, [latex]);

  return (
    <div className="relative my-5 overflow-x-auto rounded-2xl border border-stone-400/25 bg-black/[0.03] px-4 py-4 text-center">
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {label && (
        <span className="mt-1.5 block text-right font-sans text-[11px] font-medium opacity-60">
          ({label})
        </span>
      )}
    </div>
  );
}
