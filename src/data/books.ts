import { BookCategory, BookChapterOutline, BookItem } from "@/types/narrata";
import { FLAGSHIP_BOOKS } from "./flagshipBooks";
import {
  ALL_CATEGORIES,
  CATEGORY_TOPIC_DECKS,
  CURATED_ECHO_BOOKS,
} from "./catalogSeeds";
import {
  FRONTIER_AND_CLASSIC_BOOKS,
  FRONTIER_FLAGSHIP_BOOKS,
} from "./frontierAndClassics";
import { CAREER_CURRICULUM_BOOKS } from "./careerPaths";
import { generateExpandedBooks } from "./expandedLibrary";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildChaptersFromArc(
  arc: [string, string][],
  topicCore: string
): BookChapterOutline[] {
  const capCore = topicCore.charAt(0).toUpperCase() + topicCore.slice(1);
  return arc.map(([titleTpl, focusTpl], idx) => ({
    number: idx + 1,
    title: titleTpl.replace(/\{TOPIC\}/g, capCore),
    focus: focusTpl.replace(/\{TOPIC\}/g, topicCore),
  }));
}

function buildSynopsis(
  title: string,
  subtitle: string,
  topicCore: string,
  category: BookCategory
): string {
  return `${title} explores ${topicCore} with clarity and narrative momentum. ${subtitle} — curated for Narrata's ${category} shelf so you can experience every chapter in your favorite author's voice.`;
}

function generateFullCatalog(): BookItem[] {
  const books: BookItem[] = [...FLAGSHIP_BOOKS, ...FRONTIER_FLAGSHIP_BOOKS];
  const seenIds = new Set<string>(books.map((b) => b.id));

  // 1. Add all curated echo books + frontier AI, math & classic books
  const allCurated = [...FRONTIER_AND_CLASSIC_BOOKS, ...CURATED_ECHO_BOOKS];
  allCurated.forEach((entry, idx) => {
    const deck = CATEGORY_TOPIC_DECKS[entry.category];
    const baseId = `echo-${slugify(entry.title)}`;
    const id = seenIds.has(baseId) ? `${baseId}-${idx}` : baseId;
    seenIds.add(id);

    const palette = deck.palettes[idx % deck.palettes.length];
    const style = deck.styles[idx % deck.styles.length];

    books.push({
      id,
      title: entry.title,
      subtitle: entry.subtitle,
      byline: entry.byline,
      category: entry.category,
      yearTag: entry.yearTag,
      coverPalette: palette,
      coverStyle: style,
      synopsis: buildSynopsis(
        entry.title,
        entry.subtitle,
        entry.topicCore,
        entry.category
      ),
      tags: entry.tags,
      chapters: buildChaptersFromArc(deck.chapterArc, entry.topicCore),
    });
  });

  // 2. Add all 864 category topic books (16 categories x 54 topics) -> 1,042 total unique books!
  ALL_CATEGORIES.forEach((category, catIdx) => {
    const deck = CATEGORY_TOPIC_DECKS[category];
    deck.topics.forEach(([title, subtitle, topicCore], idx) => {
      const baseId = `lib-${slugify(title)}`;
      const id = seenIds.has(baseId) ? `${baseId}-${catIdx}-${idx}` : baseId;
      seenIds.add(id);

      const palette = deck.palettes[(idx + catIdx) % deck.palettes.length];
      const style = deck.styles[(idx + catIdx) % deck.styles.length];
      const byline = deck.bylines[(idx + catIdx) % deck.bylines.length];

      const words = topicCore
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .slice(0, 4);

      books.push({
        id,
        title,
        subtitle,
        byline,
        category,
        yearTag: category.split(" ")[0] + " Edition",
        coverPalette: palette,
        coverStyle: style,
        synopsis: buildSynopsis(title, subtitle, topicCore, category),
        tags: words.length > 0 ? words : [slugify(category)],
        chapters: buildChaptersFromArc(deck.chapterArc, topicCore),
      });
    });
  });

  // 3. Add all 1,000 standardized Career Path curriculum books (25 paths x 40 books)
  for (const cb of CAREER_CURRICULUM_BOOKS) {
    if (!seenIds.has(cb.id)) {
      seenIds.add(cb.id);
      books.push(cb);
    }
  }

  // 4. Add expanded literary, frontier science, history & craft library -> 5,000+ total unique books!
  const expanded = generateExpandedBooks(seenIds);
  books.push(...expanded);

  return books;
}

export const BOOK_CATALOG: BookItem[] = generateFullCatalog();

export const BOOK_BY_ID: Record<string, BookItem> = Object.fromEntries(
  BOOK_CATALOG.map((b) => [b.id, b])
);

export const CATEGORY_COUNTS: Record<BookCategory, number> =
  ALL_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = BOOK_CATALOG.filter((b) => b.category === cat).length;
    return acc;
  }, {} as Record<BookCategory, number>);

export { ALL_CATEGORIES };
