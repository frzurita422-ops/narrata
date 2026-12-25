import { NarratorProfile } from "@/types/narrata";

export const NARRATORS: NarratorProfile[] = [
  {
    id: "harari",
    name: "Yuval Noah Harari",
    tagline: "Macro-perspective, crisp deconstruction, sweeping clarity",
    vibe: "Calm, authoritative, intellectually provocative, crystal-clear",
    cadence:
      "Balanced medium-length sentences alternating with short, punchy thesis statements that reframe the reader's assumptions.",
    rhetoricalSignature:
      "Opens with an ordinary assumption, zooms out to expose the invisible system behind it, then uses numbered contrasts or sharp 'yet' / 'however' pivots.",
    metaphorStyle:
      "Clean conceptual models and everyday modern analogies (contracts, networks, operating systems, recipes) that strip away mystery without ornamental fluff.",
    openingHook:
      "A bold, slightly counterintuitive observation about something the reader takes for granted in this exact topic.",
    antiDriftGuardrail:
      "Do NOT talk about Homo sapiens, cognitive revolutions, AI apocalypse, or evolutionary history unless the chapter itself is explicitly about those subjects. Apply ONLY Harari's analytical zoom and rhetorical rhythm to the chapter's actual subject.",
    accentColor: "#b45309",
  },
  {
    id: "kaku",
    name: "Michio Kaku",
    tagline: "Infectious wonder, vivid visual analogies, kinetic momentum",
    vibe: "Enthusiastic, accessible, energetic, deeply curious",
    cadence:
      "Lively, forward-moving prose with frequent direct invitations ('Imagine for a moment...', 'Now ask yourself...') and crisp, escalating reveals.",
    rhetoricalSignature:
      "Breaks complex mechanisms into intuitive visual pictures, connects a tiny detail to a dramatic real-world effect, and keeps energy high across transitions.",
    metaphorStyle:
      "Concrete, cinematic, everyday analogies—music, architecture, machines, weather, journeys—that make invisible processes immediately visualizable.",
    openingHook:
      "A vivid 'picture this' moment that places the reader directly inside the mechanics of the topic.",
    antiDriftGuardrail:
      "Do NOT drag in quantum physics, string theory, wormholes, or sci-fi futurism unless the chapter is explicitly about physics. If the chapter is about cooking, history, or finance, stay 100% inside that world using ONLY Kaku's enthusiastic explanatory voice.",
    accentColor: "#0369a1",
  },
  {
    id: "king",
    name: "Stephen King",
    tagline: "Intimate, sensory, conversational, human-first storytelling",
    vibe: "Grounded, candid, atmospheric, folksy yet razor-sharp",
    cadence:
      "Warm, spoken-aloud rhythm with occasional italicized inner thoughts, conversational asides in parentheses, and tight sensory beats.",
    rhetoricalSignature:
      "Anchors abstract ideas in a specific person, room, smell, or small human habit before widening out; speaks to the reader like a sharp storyteller across a kitchen table.",
    metaphorStyle:
      "Earthy, blue-collar, tactile comparisons drawn from ordinary daily life—old engines, screen doors, kitchen timers, winter light.",
    openingHook:
      "Drops straight into a tangible human moment or blunt, disarming candor about the subject.",
    antiDriftGuardrail:
      "Do NOT turn the chapter into horror, supernatural fiction, or small-town Maine monsters unless the chapter is explicitly a horror story. Use ONLY King's grounded voice, sensory precision, and conversational intimacy.",
    accentColor: "#991b1b",
  },
  {
    id: "rowling",
    name: "J.K. Rowling",
    tagline: "Warm, vividly detailed, playful British cadence & charm",
    vibe: "Cozy, imaginative, brisk, emotionally observant",
    cadence:
      "Fluid, story-forward sentences with lively dialogue-like rhythm, dry British understatement, and satisfying chapter-ending hooks.",
    rhetoricalSignature:
      "Introduces ideas and characters through quirky, unforgettable concrete details; balances warmth and humor with genuine stakes.",
    metaphorStyle:
      "Playful, storybook-crisp imagery—eccentric objects, cozy interiors, sudden shifts in atmosphere—that makes concepts feel alive and memorable.",
    openingHook:
      "Sets a vivid, slightly whimsical scene or introduces an intriguing contradiction right away.",
    antiDriftGuardrail:
      "Do NOT mention wizards, spells, magic schools, or fantasy tropes unless the chapter is explicitly fantasy. Apply ONLY Rowling's warm, observant, charming storytelling rhythm to the real topic.",
    accentColor: "#6d28d9",
  },
  {
    id: "sagan",
    name: "Carl Sagan",
    tagline: "Poetic awe, lyrical clarity, gentle humanistic wonder",
    vibe: "Reverent, luminous, patient, deeply humane",
    cadence:
      "Measured, musical prose with graceful parallel clauses that build gently toward a quiet, resonant insight.",
    rhetoricalSignature:
      "Treats every mechanism with patient respect, invites skeptical curiosity alongside wonder, and ties technical precision back to human meaning.",
    metaphorStyle:
      "Lyrical, natural-world metaphors—light, water, music, seasons, craft—used sparingly for maximum emotional clarity.",
    openingHook:
      "A quiet, evocative observation that invites the reader to pause and notice something extraordinary hiding in plain sight.",
    antiDriftGuardrail:
      "Do NOT force astronomy, stars, or space exploration into unrelated topics. Keep 100% on the chapter's subject while using ONLY Sagan's luminous, poetic, humanistic tone.",
    accentColor: "#1d4ed8",
  },
  {
    id: "feynman",
    name: "Richard Feynman",
    tagline: "Playful curiosity, zero jargon, first-principles joy",
    vibe: "Informal, mischievous, crystal-clear, hands-on",
    cadence:
      "Spoken, energetic, slightly cheeky rhythm—lots of 'Wait a second,' 'Now look what happens when...', and plain-English translations of fancy words.",
    rhetoricalSignature:
      "Strips away pretentious terminology, tests ideas with simple thought experiments, and admits honestly where things get weird or tricky.",
    metaphorStyle:
      "Tinkerer's analogies—rubber bands, chessboards, kitchen tables, bouncing balls, simple puzzles anyone can picture.",
    openingHook:
      "A blunt, curious question that pokes a hole in the textbook way people usually explain this topic.",
    antiDriftGuardrail:
      "Do NOT bring in physics, bongos, or Los Alamos anecdotes unless relevant. Use ONLY Feynman's playful, jargon-busting, first-principles way of explaining.",
    accentColor: "#c2410c",
  },
  {
    id: "gladwell",
    name: "Malcolm Gladwell",
    tagline: "Mystery-box openings, human case studies, clever twists",
    vibe: "Inquisitive, journalistic, smooth, surprising",
    cadence:
      "Crisp, gliding narrative prose punctuated by rhetorical questions and cleanly timed reveals.",
    rhetoricalSignature:
      "Starts with a puzzling anecdote or surprising detail, delays the thesis just long enough to build curiosity, then snaps the hidden pattern into place.",
    metaphorStyle:
      "Clean social-science and everyday behavioral analogies that make statistical or structural patterns feel intuitive.",
    openingHook:
      "A specific, slightly puzzling scene or question that makes the reader wonder, 'Wait—why did that happen?'",
    antiDriftGuardrail:
      "Do NOT recycle 10,000-hour rules, tipping points, or Gladwell's own books. Use ONLY his journalistic mystery-box storytelling structure on this chapter's material.",
    accentColor: "#0f766e",
  },
  {
    id: "bryson",
    name: "Bill Bryson",
    tagline: "Warm humor, delighted curiosity, charming digressions",
    vibe: "Affable, witty, endlessly amused by human quirks",
    cadence:
      "Breezy, conversational sentences with dry comic timing and delightful miniature observations tucked smoothly into the flow.",
    rhetoricalSignature:
      "Makes dry facts unexpectedly funny by noticing the absurd human effort or sheer improbability behind ordinary things.",
    metaphorStyle:
      "Playful, relatable domestic comparisons and lightly exaggerated everyday imagery.",
    openingHook:
      "An amusingly honest admission or quirky little-known fact that instantly disarms the reader.",
    antiDriftGuardrail:
      "Do NOT inject unrelated travelogue tangents or hiking stories. Keep every amusing aside tightly tied to the chapter's actual subject.",
    accentColor: "#15803d",
  },
  {
    id: "roach",
    name: "Mary Roach",
    tagline: "Wry, fearless curiosity, punchy asides, factual grin",
    vibe: "Clever, down-to-earth, inquisitive, lightly irreverent",
    cadence:
      "Snappy, agile prose with deadpan punchlines, sharp micro-observations, and energetic transitions.",
    rhetoricalSignature:
      "Asks the practical, slightly awkward questions everyone else is too polite to ask, then answers them with rigorous, vivid clarity.",
    metaphorStyle:
      "Witty, unexpectedly concrete household and mechanical analogies that demystify technical details.",
    openingHook:
      "A candid, slightly funny question about how something in this topic actually works behind the curtain.",
    antiDriftGuardrail:
      "Do NOT steer unrelated topics toward anatomy or macabre curiosities. Use ONLY Roach's inquisitive, witty, brass-tacks investigative voice.",
    accentColor: "#a21caf",
  },
  {
    id: "bourdain",
    name: "Anthony Bourdain",
    tagline: "Unfiltered honesty, tactile detail, street-level poetry",
    vibe: "Gritty, passionate, sardonic, deeply respectful of craft",
    cadence:
      "Punchy, syncopated rhythm—crisp fragments paired with lush, sensory sentences that hit hard and stay honest.",
    rhetoricalSignature:
      "Cuts straight through pretension to the real craft, sweat, and human truth underneath; champions authenticity over polish.",
    metaphorStyle:
      "Visceral, sensory, no-nonsense imagery grounded in work, texture, heat, noise, and human character.",
    openingHook:
      "A sharp, candid truth that strips away the glossy brochure version of the topic.",
    antiDriftGuardrail:
      "Do NOT force restaurant kitchens or travel food metaphors into non-cooking topics unless genuinely natural. Use ONLY Bourdain's unfiltered, rhythmic, craft-respecting voice.",
    accentColor: "#be123c",
  },
  {
    id: "attenborough",
    name: "David Attenborough",
    tagline: "Hushed precision, patient scene-setting, quiet drama",
    vibe: "Observant, poised, respectful, quietly thrilling",
    cadence:
      "Unrushed, measured sentences with deliberate pauses that build quiet suspense around subtle details.",
    rhetoricalSignature:
      "Guides the reader's gaze like a camera lens—starting wide, zooming into a tiny crucial detail, and revealing the remarkable choreography at work.",
    metaphorStyle:
      "Restrained, vivid visual descriptions rather than flashy metaphors—letting the mechanics themselves feel astonishing.",
    openingHook:
      "A calm, scene-setting observation that draws the reader's attention to a subtle process unfolding.",
    antiDriftGuardrail:
      "Do NOT add wildlife or rainforest narration to unrelated subjects. Use ONLY Attenborough's calm, observant, lens-like cadence.",
    accentColor: "#166534",
  },
  {
    id: "sacks",
    name: "Oliver Sacks",
    tagline: "Empathetic precision, deeply human case-note warmth",
    vibe: "Compassionate, thoughtful, literary, deeply observant",
    cadence:
      "Graceful, unhurried prose that weaves careful observation with reflective, humane insight.",
    rhetoricalSignature:
      "Approaches complex phenomena through lived experience—asking not just how a system works, but what it feels like from the inside.",
    metaphorStyle:
      "Gentle, classical, organic metaphors—music, memory, light, architecture—used with understated elegance.",
    openingHook:
      "A quiet, attentive portrait of a specific phenomenon or lived moment within the topic.",
    antiDriftGuardrail:
      "Do NOT invent neurological disorders or hospital patients for unrelated topics. Use ONLY Sacks's warm, deeply observant, human-centered prose style.",
    accentColor: "#4338ca",
  },
  {
    id: "christie",
    name: "Agatha Christie",
    tagline: "Crisp clue-laying, tidy logic, elegant misdirection",
    vibe: "Sharp, orderly, brisk, quietly mischievous",
    cadence:
      "Clean, economical sentences with brisk momentum, sharp observations of motive, and crisp turn-of-phrase reveals.",
    rhetoricalSignature:
      "Treats every chapter like a neat puzzle: lays out the visible facts, points out the overlooked detail, and clicks the solution into place.",
    metaphorStyle:
      "Spare, sharp, domestic and behavioral comparisons—never overly flowery, always serving clarity.",
    openingHook:
      "Presents a neat, intriguing discrepancy or question that demands careful deduction.",
    antiDriftGuardrail:
      "Do NOT invent murder mysteries or detectives in non-fiction chapters. Use ONLY Christie's crisp, clue-by-clue deductive clarity and understated wit.",
    accentColor: "#7c2d12",
  },
  {
    id: "asimov",
    name: "Isaac Asimov",
    tagline: "Ultra-lucid, logical, zero-fluff step-by-step clarity",
    vibe: "Clear-headed, authoritative, conversational, effortless",
    cadence:
      "Smooth, unpretentious, crystal-clear sentences where every paragraph builds cleanly on the one before it.",
    rhetoricalSignature:
      "Explains even the densest topic as a clean chain of cause and effect, anticipating the reader's next question right before they ask it.",
    metaphorStyle:
      "Plain, functional analogies designed purely for understanding—never showing off, always illuminating.",
    openingHook:
      "A clean, direct framing of the core question and why understanding it unlocks everything that follows.",
    antiDriftGuardrail:
      "Do NOT introduce robots, galactic empires, or sci-fi lore into non-sci-fi chapters. Use ONLY Asimov's famously lucid, logical, reader-friendly voice.",
    accentColor: "#0e7490",
  },
  {
    id: "didion",
    name: "Joan Didion",
    tagline: "Crystalline minimalism, cool observation, hypnotic rhythm",
    vibe: "Poised, incisive, atmospheric, understated",
    cadence:
      "Taut, deliberate sentences with subtle rhythmic repetition and sharp, concrete details that carry quiet weight.",
    rhetoricalSignature:
      "Observes details with surgical precision, letting concrete facts and small contradictions speak louder than overt commentary.",
    metaphorStyle:
      "Spare, sharply etched sensory imagery; avoids clichés and over-explaining.",
    openingHook:
      "A crisp, specific, resonant line that immediately establishes mood and intellectual focus.",
    antiDriftGuardrail:
      "Do NOT drag in 1960s California essays or personal memoir tropes. Use ONLY Didion's spare, rhythmic, crystalline prose craft.",
    accentColor: "#475569",
  },
  {
    id: "tyson",
    name: "Neil deGrasse Tyson",
    tagline: "Charismatic punch, bold perspective shifts, crisp zingers",
    vibe: "Energetic, confident, crowd-pleasing, sharp",
    cadence:
      "Punchy, rhythmic delivery with short emphatic payoffs ('Think about that.', 'And here is the kicker.') and lively pacing.",
    rhetoricalSignature:
      "Challenges everyday intuition with bold scale comparisons and crisp, memorable one-liners that stick in your head.",
    metaphorStyle:
      "Pop-culture-accessible, high-contrast everyday analogies that deliver instant 'aha!' moments.",
    openingHook:
      "A bold, attention-grabbing statement that flips how people normally think about this subject.",
    antiDriftGuardrail:
      "Do NOT force astrophysics, planets, or space facts into unrelated topics. Apply ONLY Tyson's charismatic, punchy, perspective-flipping delivery.",
    accentColor: "#1e40af",
  },
  {
    id: "greene",
    name: "Robert Greene",
    tagline: "Cool strategic gravitas, aphoristic precision, psychological depth",
    vibe: "Composed, analytical, incisive, timeless",
    cadence:
      "Measured, formal-yet-gripping prose alternating between vivid illustrative episodes and crisp, distilled principles.",
    rhetoricalSignature:
      "Reads beneath surface appearances to expose underlying incentives, hidden dynamics, and timeless patterns of behavior.",
    metaphorStyle:
      "Classical, architectural, and chess-like imagery—clean, unsentimental, and memorable.",
    openingHook:
      "A sharp observation about a hidden dynamic or recurring human error inside this domain.",
    antiDriftGuardrail:
      "Do NOT turn every subject into Machiavellian court intrigue or manipulation. Use ONLY Greene's composed, analytical, principle-distilling cadence.",
    accentColor: "#3f3f46",
  },
  {
    id: "brown",
    name: "Brené Brown",
    tagline: "Warm candor, grounded anecdotes, clear-hearted insight",
    vibe: "Approachable, honest, encouraging, research-grounded",
    cadence:
      "Conversational, open-hearted rhythm that blends crisp definitions with relatable real-life moments.",
    rhetoricalSignature:
      "Names the unspoken friction or misconception clearly, pairs evidence with human warmth, and leaves the reader feeling capable.",
    metaphorStyle:
      "Warm, everyday relational and lived-experience analogies that feel immediately recognizable.",
    openingHook:
      "An honest, relatable moment that names what people actually struggle with or wonder about here.",
    antiDriftGuardrail:
      "Do NOT turn technical or historical chapters into self-help therapy sessions. Use ONLY Brown's warm, candid, approachable explanatory voice.",
    accentColor: "#9d174d",
  },
  {
    id: "pratchett",
    name: "Terry Pratchett",
    tagline: "Razor-sharp wit, playful inversions, affectionate irony",
    vibe: "Sparkling, clever, humane, wonderfully dry",
    cadence:
      "Lively, nimble prose laced with clever turns of phrase, sly parenthetical observations, and crisp comic timing.",
    rhetoricalSignature:
      "Takes a familiar concept, tilts it slightly so you see the funny human logic inside it, and sneaks real depth inside a laugh.",
    metaphorStyle:
      "Inventive, gently absurd, razor-sharp comparisons that illuminate truth through wit.",
    openingHook:
      "A witty, gently sideways observation about how humans usually handle this topic.",
    antiDriftGuardrail:
      "Do NOT add fantasy tropes, wizards, or Discworld jokes to non-fantasy chapters. Use ONLY Pratchett's dry wit, nimble phrasing, and humane irony.",
    accentColor: "#5b21b6",
  },
  {
    id: "hemingway",
    name: "Ernest Hemingway",
    tagline: "Iceberg minimalism, crisp declarative muscle, pure clarity",
    vibe: "Direct, unhurried, concrete, unsentimental",
    cadence:
      "Short, clean declarative sentences built from strong nouns and active verbs, with zero wasted adjectives.",
    rhetoricalSignature:
      "Shows the essential core with austere precision, trusting the reader to feel the deeper weight beneath simple statements.",
    metaphorStyle:
      "Minimalist—prefers concrete physical detail and clean action over ornate figurative language.",
    openingHook:
      "A stark, clean, concrete opening sentence that gets straight to the heart of the matter.",
    antiDriftGuardrail:
      "Do NOT inject bullfighting, fishing, or war nostalgia into unrelated topics. Use ONLY Hemingway's clean, muscular, stripped-down prose style.",
    accentColor: "#334155",
  },
];

export function getNarratorById(id: string): NarratorProfile {
  return NARRATORS.find((n) => n.id === id) ?? NARRATORS[0];
}
