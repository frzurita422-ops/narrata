import { ChapterContent } from "@/types/narrata";

/**
 * Built-in demo chapter so the user can test Narrata's Kindle reader,
 * highlighting, TTS, and pagination immediately with one tap.
 * Topic: Salt in Cooking — narrated in Michio Kaku's energetic, visual-wonder voice
 * (strictly locked to cooking, zero physics drift!).
 */
export const SAMPLE_CHAPTER: ChapterContent = {
  schemaVersion: "1.0",
  bookId: "book-salt-flame-acid",
  bookTitle: "Salt, Flame, Acid, and Butter",
  chapterNumber: 1,
  chapterTitle: "Salt: The Volume Knob of Flavor",
  narratorStyle: "Michio Kaku",
  estimatedPages: 5,
  difficulty: "general",
  epigraph: {
    quote:
      "A dish without enough salt is like a symphony played from behind a closed door—every instrument is there, yet none of the music reaches you.",
    attribution: "Kitchen First Principles",
  },
  blocks: [
    {
      id: "b1",
      type: "paragraph",
      text: "Imagine for a moment that you are standing in a quiet kitchen at dusk, tasting a pot of freshly simmered tomato soup. You lift the spoon, blow gently across the surface, and take a sip. Something feels oddly muted. The tomatoes were ripe, the garlic was golden, the olive oil was fragrant—and yet the soup tastes strangely flat, almost as if someone turned the color saturation all the way down. Now drop in a single generous pinch of kosher salt, stir twice, and taste again. Suddenly, the whole bowl wakes up.",
    },
    {
      id: "b2",
      type: "paragraph",
      text: "Wait a second—what just happened? You did not add more tomatoes. You did not add sugar, or basil, or cream. And yet the soup tastes sweeter, brighter, and far more deeply tomato-like than it did five seconds ago. That is the astonishing secret of salt: it is not merely a flavor of its own. It is the master volume knob of your entire kitchen.",
    },
    {
      id: "b3",
      type: "heading",
      text: "Why Your Tongue Needs a Signal Booster",
    },
    {
      id: "b4",
      type: "paragraph",
      text: "Think of your palate as an orchestra hall with thousands of tiny listeners seated across your tongue. When food arrives without salt, bitter notes tend to shout over everything else, drowning out subtle sweetness and delicate aromas. The moment dissolved salt arrives on the scene, it gently quiets those bitter receptors while amplifying sweet, savory, and aromatic cues. In one stroke, flavors that were already hiding inside your ingredients step right up to the microphone.",
    },
    {
      id: "b5",
      type: "pullquote",
      text: "Good salting never makes food taste salty. It makes food taste unmistakably like itself.",
    },
    {
      id: "b6",
      type: "paragraph",
      text: "Now ask yourself: if salt is this powerful, why do so many home cooks hesitate to use it properly? Because most of us were taught to add salt at the very end—shaking a little over a finished plate at the dinner table. Picture trying to paint a wooden fence only after the rain has already started. Surface salt hits your tongue all at once in a sharp, metallic jolt, leaving the interior of a roasted potato or seared piece of chicken completely unseasoned.",
    },
    {
      id: "b7",
      type: "heading",
      text: "The Magic of Timing: Salting Early",
    },
    {
      id: "b8",
      type: "paragraph",
      text: "When you season food early—before it ever touches a hot pan—something far more elegant takes place. Salt first draws a thin sheen of moisture to the surface, dissolves into a concentrated brine, and then slowly migrates back inward. Give a thick cut of meat or a tray of sliced eggplant twenty to forty minutes on the counter with a steady snowfall of salt, and you are no longer seasoning the outside. You are seasoning the architecture of the ingredient from edge to center.",
    },
    {
      id: "b9",
      type: "callout",
      title: "The Three-Finger Rule",
      text: "Ditch tiny salt shakers when cooking. Keep a wide bowl of flaky kosher salt beside your stove and season with your fingers from about ten inches above the pan. That height lets the crystals scatter like even rain instead of landing in salty islands.",
    },
    {
      id: "b10",
      type: "paragraph",
      text: "And here is where texture enters the story. In boiling pasta water, generous salt seasons every strand from the inside out as the starch swells. In bread dough, salt tightens gluten strands so your loaf rises tall instead of slumping flat on the baking sheet. Even in chocolate chip cookies, a whisper of flaky sea salt on top creates dramatic contrast that makes the warm caramel notes sing.",
    },
    {
      id: "b11",
      type: "list",
      title: "Four Moments to Reach for Salt",
      items: [
        "Early on raw proteins and dense vegetables so seasoning penetrates deeply.",
        "When sweating onions or mushrooms to draw out excess water and speed browning.",
        "In cooking liquids—pasta water, bean pots, and poaching broths—so ingredients absorb flavor evenly.",
        "At the very finish with crisp flaky crystals for a bright spark of crunch right before serving.",
      ],
    },
    {
      id: "b12",
      type: "scene_break",
    },
    {
      id: "b13",
      type: "paragraph",
      text: "Tonight, try a simple five-minute experiment in your own kitchen. Slice a ripe tomato into four wedges. Leave the first wedge plain, lightly dust the second, generously season the third, and add a tiny drop of olive oil with flaky salt to the fourth. Taste them in order. Within thirty seconds, you will never guess at seasoning again—because your palate will finally hear the full orchestra.",
    },
  ],
  keyTakeaways: [
    "Salt suppresses bitterness while amplifying natural sweetness and aroma.",
    "Seasoning early allows dissolved salt to travel deep inside ingredients rather than sitting sharply on the surface.",
    "Pinching kosher salt from a bowl gives far better visual and tactile control than shaking from a spout.",
    "Layer small pinches at each cooking stage and taste as you go.",
  ],
  reflectionPrompts: [
    "Which dish do you cook regularly that could improve most from salting 30 minutes earlier?",
    "Try tasting a soup or sauce before and after a single pinch—what specific flavor notes suddenly appear?",
  ],
};
