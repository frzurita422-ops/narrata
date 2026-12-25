import { BookCategory, BookChapterOutline, BookItem } from "@/types/narrata";
import { CATEGORY_TOPIC_DECKS } from "./catalogSeeds";

interface ExpandedDeckConfig {
  category: BookCategory;
  yearTags: string[];
  // Subjects x Lenses -> clean, distinct, evocative non-duplicate book titles
  // Each lens has a realistic chapter count matched to its depth/rigor!
  lenses: Array<{
    titleTpl: string;
    subtitleTpl: string;
    chapterCount: number;
    rigorNote: string;
  }>;
  subjects: string[];
}

const EXPANDED_CHAPTER_BANK: Array<[string, string]> = [
  ["Opening Horizon: {S}", "Setting the core question, setting, and stakes of {S} ({R})."],
  ["Origins and First Principles", "Tracing how {S} emerged and the foundational structure underneath it."],
  ["Key Figures, Voices, and Turning Points", "The people, ideas, or pivotal events that reshaped {S}."],
  ["Inside the Core Mechanics", "A close, lucid look at the central engine driving {S}."],
  ["Hidden Tensions and Paradoxes", "Where surface intuition fails and deeper patterns emerge in {S}."],
  ["Craft, Method, and Precision", "How practitioners, thinkers, or characters navigate {S} skillfully."],
  ["Crossroads and Disruption", "Unexpected shocks, rivalries, or paradigm shifts testing {S}."],
  ["Comparative Perspectives", "Viewing {S} across different eras, schools, or cultures."],
  ["Case Studies in Motion", "Vivid, concrete episodes showing {S} under real pressure."],
  ["Subtle Details Most Readers Miss", "Zooming into overlooked nuances that unlock mastery of {S}."],
  ["Failure Modes and Cautionary Tales", "What breaks when {S} is misunderstood or overextended."],
  ["Synthesis and Structural Patterns", "Pulling separate threads of {S} into one coherent framework."],
  ["Modern Reinterpretations", "How twenty-first-century tools and lenses have transformed {S}."],
  ["Debates and Competing Visions", "Exploring the sharpest disagreements among experts in {S}."],
  ["Long-Term Consequences", "Second- and third-order effects radiating outward from {S}."],
  ["Practical Mastery and Application", "Translating insight from {S} into everyday judgment and craft."],
  ["Quiet Reflections and Depth", "Stepping back to appreciate the human meaning inside {S}."],
  ["Open Frontiers of {S}", "What remains mysterious, unfinished, or newly possible in {S}."],
  ["Echoes Across Generations", "Why {S} continues to reward rereading and fresh inquiry."],
  ["Epilogue: Carrying {S} Forward", "Final synthesis and enduring takeaways from {S}."],
];

const FICTION_CHAPTER_BANK: Array<[string, string]> = [
  ["Prologue: Before the Shift", "Establishing atmosphere, setting, and the quiet world of {S}."],
  ["The First Arrival", "An unexpected encounter or letter that unsettles routine in {S}."],
  ["Characters in Silhouette", "Revealing motives, loyalties, and unspoken secrets inside {S}."],
  ["Crossing the Border", "Stepping away from safety into the central journey of {S}."],
  ["Whispers and Misunderstandings", "Early friction, pride, and clues that complicate {S}."],
  ["A Night of Confessions", "Intimate dialogue exposing deeper hopes and fears in {S}."],
  ["The Unexpected Ally", "Finding help—and new questions—from an unlikely companion in {S}."],
  ["Shadows Lengthen", "Rising stakes as external pressures close in around {S}."],
  ["The Turning Scene", "A vivid centerpiece episode that permanently alters {S}."],
  ["Fractured Trust", "Betrayal, doubt, or a painful choice testing every bond in {S}."],
  ["Quiet Interlude", "A reflective pause revealing how much the protagonists of {S} have changed."],
  ["Following the Hidden Thread", "Uncovering the buried truth at the heart of {S}."],
  ["The Storm Breaks", "Confrontation where long-simmering tensions finally collide in {S}."],
  ["The Price of Choice", "Facing consequences with hard-won honesty in {S}."],
  ["Reconciliation and Clarity", "Resolving core threads while honoring emotional truth in {S}."],
  ["Aftermath and New Horizon", "Lingering resonance as the final pages of {S} close."],
  ["Letters Left Behind", "Quiet epilogue reflections echoing the themes of {S}."],
  ["Final Resonance", "Closing tableau leaving the world of {S} alive in memory."],
];

function buildVariedChapters(
  subject: string,
  count: number,
  rigorNote: string,
  isFiction: boolean
): BookChapterOutline[] {
  const bank = isFiction ? FICTION_CHAPTER_BANK : EXPANDED_CHAPTER_BANK;
  const clamped = Math.max(6, Math.min(bank.length, count));
  return bank.slice(0, clamped).map(([t, f], idx) => ({
    number: idx + 1,
    title: t.replace(/\{S\}/g, subject),
    focus: f.replace(/\{S\}/g, subject).replace(/\{R\}/g, rigorNote),
  }));
}

const EXPANDED_DECKS: ExpandedDeckConfig[] = [
  {
    category: "Classic & Literary Fiction",
    yearTags: ["World Literature", "Literary Novel", "Modern Classic", "Historical Fiction"],
    lenses: [
      { titleTpl: "Chronicles of {S}", subtitleTpl: "A Sweeping Literary Novel of Memory, Place, and Human Choice", chapterCount: 18, rigorNote: "epic literary novel" },
      { titleTpl: "Letters From {S}", subtitleTpl: "Intimate Correspondence, Quiet Devotion, and Changing Eras", chapterCount: 12, rigorNote: "epistolary literary fiction" },
      { titleTpl: "Winter in {S}", subtitleTpl: "A Contemplative Novella of Solitude, Craft, and Renewal", chapterCount: 8, rigorNote: "compact literary novella" },
      { titleTpl: "The Last Autumn of {S}", subtitleTpl: "Generational Secrets and Coming of Age Between Worlds", chapterCount: 15, rigorNote: "character-driven saga" },
      { titleTpl: "Stories Along {S}", subtitleTpl: "Interlinked Portraits of Ordinary Grace and Longing", chapterCount: 11, rigorNote: "linked short-story cycle" },
      { titleTpl: "A Summer Notebook in {S}", subtitleTpl: "Travel Sketches, Encounters, and Quiet Literary Reflections", chapterCount: 10, rigorNote: "lyrical travel novel" },
      { titleTpl: "The Bookshop of {S}", subtitleTpl: "Readers, Rare Volumes, and Intersecting Lives Across Decades", chapterCount: 14, rigorNote: "warm literary fiction" },
    ],
    subjects: [
      "Old Kyoto", "the Venetian Lagoon", "Prague's Cobblestones", "the Andalusian Olive Groves",
      "Vienna's Coffeehouses", "the Scottish Highlands", "Lisbon's Yellow Trams", "the Loire Valley",
      "Alexandria's Harbor", "the Tuscan Hills", "St. Petersburg's White Nights", "the Irish Coast",
      "Oaxaca's Courtyards", "Buenos Aires's Bookshops", "the Norwegian Fjords", "the Swiss Alps",
      "Cairo's Old Quarter", "the Greek Cyclades", "the Cornish Cliffs", "the Hudson Valley",
      "New Orleans's Garden District", "Savannah's Live Oaks", "San Francisco's Fog", "Kyoto's Bamboo Grove",
      "Hokkaido's Snow Country", "Seoul's Hanok Lanes", "Hanoi's Old Quarter", "Jaipur's Pink Walls",
      "Marrakech's Riads", "Istanbul's Bosphorus", "Naples's Bay", "Sicily's Lemon Orchards",
      "Provence's Lavender Fields", "Brittany's Lighthouses", "Edinburgh's Stone Closes", "Dublin's Georgian Squares",
      "Oxford's Rainy Quads", "the Yorkshire Dales", "the Lake District", "Antwerp's Guildhalls",
      "Amsterdam's Canals", "Copenhagen's Harbors", "Stockholm's Archipelago", "Reykjavik's Long Dusk",
      "Krakow's Market Square", "Budapest's Bridges", "Athens's Plaka", "Valparaiso's Hills",
      "Cartagena's Walled City", "Kyushu's Hot Springs", "Patagonia's Winds", "the Danube Bend",
      "the Amalfi Terraces", "the Black Forest", "the Carpathian Passes", "the Rhine Castles",
      "the Aegean Monasteries", "the Galician Rias", "the Azores Cliffs", "the Dolomite Valleys",
      "the Nile Feluccas", "the Cape Winelands", "Tasmania's Coasts", "Montreal's Old Port",
      "Quebec's Winter Ramparts", "Charleston's Verandas", "Santa Fe's Adobes", "the Blue Ridge",
      "the Mississippi Delta", "Maine's Pine Islands", "Vermont's Maple Ridges", "the Pacific Northwest",
    ],
  },
  {
    category: "Mystery & Thrillers",
    yearTags: ["Detective Novel", "Espionage", "Noir Suspense", "Puzzle Mystery"],
    lenses: [
      { titleTpl: "The {S} Inquiry", subtitleTpl: "A Classic Clue-by-Clue Detective Investigation", chapterCount: 14, rigorNote: "golden-age detective mystery" },
      { titleTpl: "Shadow Over {S}", subtitleTpl: "High-Stakes Espionage, Double Agents, and Quiet Betrayal", chapterCount: 16, rigorNote: "espionage thriller" },
      { titleTpl: "Midnight at {S}", subtitleTpl: "A Locked-Room Puzzle With Seven Suspects and One Flaw", chapterCount: 12, rigorNote: "impossible-crime thriller" },
      { titleTpl: "The {S} File", subtitleTpl: "Cold-Case Forensics and Buried Institutional Secrets", chapterCount: 15, rigorNote: "investigative noir" },
      { titleTpl: "Secrets of {S}", subtitleTpl: "Twisted Alibis, Unreliable Witnesses, and a Final Reckoning", chapterCount: 13, rigorNote: "psychological suspense" },
    ],
    subjects: [
      "Grand Observatory", "Alpine Sanatorium", "Orient Sleeper", "Amber Clocktower",
      "Glass Conservatory", "Harbor Customs House", "Royal Auction Room", "Sunken Lighthouse",
      "Embassy Courtyard", "Velvet Opera Box", "Cathedral Crypt", "Winter Ferry",
      "Geneva Vault", "Bosphorus Express", "Botanical Archive", "Old Mint",
      "Foggy Pier", "Candlelit Library", "Gilded Ballroom", "Stone Monastery",
      "Railroad Junction", "Mountain Cableway", "Private Gallery", "Watchmaker's Alley",
      "Antiquarian Shop", "Cliffside Villa", "Diplomatic Train", "Desert Outpost",
      "Canal Mansion", "Riverboat Salon", "Northern Lighthouse", "University Quadrangle",
      "Orchestra Pit", "Chess Pavilion", "Silver Foundry", "Lighthouse Keeper's Cottage",
      "Snowbound Inn", "Coastal Telegraph", "Forged Ledger", "Crimson Envelope",
      "Midnight Tram", "Stolen Manuscript", "Vanished Curator", "Quiet Chemist",
      "Unmarked Cabin", "Shattered Mirror", "Seventh Key", "Iron Bridge",
    ],
  },
  {
    category: "Sci-Fi & Speculative",
    yearTags: ["Hard Sci-Fi", "Space Opera", "Cyberpunk", "First Contact"],
    lenses: [
      { titleTpl: "Voyage to {S}", subtitleTpl: "Hard-Science Exploration, Engineering Grit, and Cosmic Wonder", chapterCount: 16, rigorNote: "hard sci-fi novel" },
      { titleTpl: "Architects of {S}", subtitleTpl: "Far-Future Civilizations, Diplomacy, and Megastructures", chapterCount: 18, rigorNote: "epic space opera" },
      { titleTpl: "Signals From {S}", subtitleTpl: "First Contact, Linguistics, and Speculative Discovery", chapterCount: 13, rigorNote: "speculative sci-fi" },
      { titleTpl: "Neon Drift: {S}", subtitleTpl: "Near-Future Networks, Rogue Minds, and Urban Noir", chapterCount: 14, rigorNote: "cyberpunk thriller" },
      { titleTpl: "Outpost on {S}", subtitleTpl: "Frontier Survival, Orbital Politics, and Human Ingenuity", chapterCount: 15, rigorNote: "planetary sci-fi novel" },
    ],
    subjects: [
      "Kepler-442b", "the Oort Cloud", "Enceladus's Plumes", "Titan's Methane Lakes",
      "Lagrange Five", "Proxima Centauri", "the Dyson Ring", "Ganymede Station",
      "Valles Marineris", "Venusian Cloud City", "the Kuiper Outpost", "Alpha Centauri Relay",
      "Trappist-1e", "the Quantum Drydock", "Orbital Elevator Nine", "the Generation Ark",
      "the Solar Sail Fleet", "Ceres's Ice Core", "Callisto Dome", "Mercury's Terminator",
      "the Event Horizon Lab", "the Tachyon Archive", "the Neural Commons", "the Glass Biosphere",
      "the Wormhole Gate", "the Silicon Reef", "the Zero-G Foundry", "the Photonic Citadel",
      "the Cryo-Transit", "the Pulsar Beacon", "the Mirror Moon", "the Rogue Exoplanet",
      "the Antimatter Liner", "the Subsurface Ocean", "the Starlight Observatory", "the Carbon Spire",
      "the Bio-Ship Horizon", "the Chrono-Vault", "the Red-Dwarf Haven", "the Synthetic Atoll",
      "the Magnetic Shield", "the Lunar Far-Side", "the Asteroid Belt", "the Nebula Drift",
      "the Singularity Harbor", "the Quiet Orbital", "the Terraformer's Basin", "the Entropy Engine",
    ],
  },
  {
    category: "Fantasy & Myth",
    yearTags: ["High Fantasy", "Mythic Retelling", "Cozy Fantasy", "Folklore"],
    lenses: [
      { titleTpl: "Legends of {S}", subtitleTpl: "Ancient Oaths, Magic Systems, and Mythic Quests", chapterCount: 18, rigorNote: "epic fantasy novel" },
      { titleTpl: "The Hearth of {S}", subtitleTpl: "Cozy Everyday Magic, Craft, and Found Family", chapterCount: 11, rigorNote: "cozy fantasy" },
      { titleTpl: "Crown of {S}", subtitleTpl: "Court Intrigue, Rival Houses, and Enchanted Relics", chapterCount: 16, rigorNote: "political fantasy" },
      { titleTpl: "Folktales of {S}", subtitleTpl: "Timeless Mythic Miniatures and Clever Tricksters", chapterCount: 10, rigorNote: "mythic anthology" },
      { titleTpl: "Song of {S}", subtitleTpl: "Lyrical Adventure, Forgotten Runes, and Shifting Realms", chapterCount: 15, rigorNote: "lyrical fantasy novel" },
    ],
    subjects: [
      "the Silver Archipelago", "the Whispering Pines", "the Glass Spire", "the Ember Forge",
      "the Sunken Library", "the Starlight Coast", "the Ironwood Vale", "the Mist-Bound Pass",
      "the Amber Citadel", "the Singing Caves", "the Cloud-Harbor", "the Frost-Giant's Ridge",
      "the Lantern Road", "the Moon-Tide Isles", "the Copper Guild", "the Runesmith's Hall",
      "the Phoenix Valley", "the Canal Kingdom", "the Mirror Woods", "the Sun-Stone Desert",
      "the Storm-Keep", "the Herb-Witch's Hollow", "the Clockwork Citadel", "the Gryphon Crags",
      "the Golden Orchard", "the Shadow-Bridge", "the Dragon's Basin", "the Emerald Steppe",
      "the Salt-Mage's Sea", "the Belltower Realm", "the Winter Court", "the Autumn Fox",
      "the Obsidian Gate", "the River-Spirit's Bend", "the Painted Courtyard", "the Star-Weaver's Loom",
      "the Ashen Frontier", "the Ivory Labyrinth", "the Cedar Sanctuary", "the Wind-Carver's Peak",
      "the Brass Compass", "the Dawn-Forge", "the Velvet Carnival", "the Stone Golem's Mill",
      "the Tide-Caller's Bay", "the Crimson Pavilion", "the Nine Valleys", "the Whispering Crown",
    ],
  },
  {
    category: "Science & Physics",
    yearTags: ["Modern Physics", "Frontier Math", "Applied Science", "Textbook Companion"],
    lenses: [
      { titleTpl: "First Principles of {S}", subtitleTpl: "Intuitive Concepts, Core Equations, and Physical Insight", chapterCount: 14, rigorNote: "rigorous science treatise" },
      { titleTpl: "Mathematical Structure of {S}", subtitleTpl: "Formal Derivations, Proofs, and Analytical Beauty", chapterCount: 16, rigorNote: "proof-driven math/physics textbook" },
      { titleTpl: "Modern Breakthroughs in {S}", subtitleTpl: "State-of-the-Art Experiments and 21st-Century Frontiers", chapterCount: 12, rigorNote: "frontier science book" },
      { titleTpl: "Problems & Proofs in {S}", subtitleTpl: "Worked Derivations, Edge Cases, and Conceptual Mastery", chapterCount: 18, rigorNote: "rigorous problem-solving companion" },
      { titleTpl: "The Visual Atlas of {S}", subtitleTpl: "Geometric Intuition, Mental Models, and Clear Analogies", chapterCount: 10, rigorNote: "intuitive visual guide" },
    ],
    subjects: [
      "Quantum Field Theory", "Statistical Thermodynamics", "Nonlinear Dynamics", "Electrodynamics",
      "Condensed Matter Physics", "General Relativity", "Quantum Optics", "Fluid Turbulence",
      "Plasma Confinement", "Particle Symmetry", "Stochastic Processes", "Harmonic Analysis",
      "Algebraic Geometry", "Number Theory", "Differential Topology", "Functional Analysis",
      "Spectral Graph Theory", "Information Entropy", "Wave Propagation", "Crystallography",
      "Superfluidity", "Magnetohydrodynamics", "Celestial Mechanics", "Atmospheric Physics",
      "Geophysical Fluid Flow", "Acoustical Resonance", "Laser Spectroscopy", "Nanophotonics",
      "Spintronics", "Quantum Metrology", "Computational Chemistry", "Catalytic Kinetics",
      "Polymer Thermodynamics", "Electrochemical Interfaces", "Biophysical Mechanics", "Soft Matter Physics",
      "Complex Networks", "Percolation Theory", "Random Matrix Theory", "Ergodic Theory",
      "Variational Calculus", "Symplectic Geometry", "Lie Algebras", "Representation Theory",
      "Homological Algebra", "Analytic Combinatorics", "Numerical PDEs", "Inverse Problems",
      "Signal Processing", "Control Theory", "Bayesian Physics", "Astrochemistry",
      "Helioseismology", "Planetary Magnetospheres", "Neutrino Oscillations", "Dark Matter Halos",
      "Cosmic Inflation", "Black Hole Thermodynamics", "Gravitational Waveforms", "X-Ray Astronomy",
    ],
  },
  {
    category: "Technology & Future",
    yearTags: ["Frontier AI", "Systems Engineering", "Deep Tech", "Future Craft"],
    lenses: [
      { titleTpl: "Engineering {S}", subtitleTpl: "Architecture, Bottlenecks, and Production Mastery", chapterCount: 14, rigorNote: "systems engineering guide" },
      { titleTpl: "The Future of {S}", subtitleTpl: "State-of-the-Art Breakthroughs Reshaping the Next Decade", chapterCount: 12, rigorNote: "frontier tech book" },
      { titleTpl: "Inside {S}", subtitleTpl: "How Complex Modern Systems Actually Work Under the Hood", chapterCount: 10, rigorNote: "accessible deep-dive" },
      { titleTpl: "Field Manual for {S}", subtitleTpl: "Real-World Trade-Offs, Scaling Limits, and Case Studies", chapterCount: 15, rigorNote: "practitioner field manual" },
      { titleTpl: "Designing Resilient {S}", subtitleTpl: "Reliability, Security, and Clean Systems Thinking", chapterCount: 13, rigorNote: "architecture treatise" },
    ],
    subjects: [
      "Frontier Reasoning Models", "Autonomous Coding Agents", "Multimodal Foundation Models", "Neural World Models",
      "AI Interpretability", "Sparse Mixture-of-Experts", "GPU Cluster Networking", "Custom CUDA Kernels",
      "On-Device Small Models", "Synthetic Training Pipelines", "Zero-Knowledge Systems", "Post-Quantum Security",
      "Zero-Trust Networks", "Kernel & eBPF Internals", "Distributed Consensus", "Columnar Storage Engines",
      "Vector Search Databases", "Real-Time Stream Processing", "WebAssembly Runtimes", "Local-First Software",
      "Compiler Optimization", "Memory-Safe Systems", "High-NA EUV Lithography", "3D Chiplet Packaging",
      "Silicon Photonics", "Neuromorphic Processors", "Humanoid Actuation", "Sim-to-Real Robotics",
      "Tactile Manipulation", "Autonomous Drones", "Solid-State Batteries", "Grid-Forming Inverters",
      "Enhanced Geothermal", "Compact Fusion Magnets", "Direct Air Capture", "Desalination Membranes",
      "Precision Agritech", "Reusable Orbital Boosters", "Satellite Mesh Networks", "Deep-Sea Robotics",
      "Spatial AR Optics", "Holographic Displays", "Brain-Computer Decoders", "Closed-Loop Bio-Labs",
      "DNA Data Archiving", "Digital Twin Simulation", "Self-Healing Materials", "Swarm Logistics",
      "Calm Interface Design", "Accessible Assistive Tech", "Formal Software Verification", "Privacy-Preserving AI",
    ],
  },
  {
    category: "History & Civilizations",
    yearTags: ["World History", "Ancient Era", "Modern History", "Cultural History"],
    lenses: [
      { titleTpl: "The World of {S}", subtitleTpl: "Daily Life, Institutions, Trade, and Ideas", chapterCount: 15, rigorNote: "immersive civilization history" },
      { titleTpl: "Turning Points of {S}", subtitleTpl: "Crucial Decisions, Crises, and Historical Consequences", chapterCount: 12, rigorNote: "analytical history" },
      { titleTpl: "Trade and Power in {S}", subtitleTpl: "Networks, Currencies, and Cultural Exchange", chapterCount: 14, rigorNote: "economic & geopolitical history" },
      { titleTpl: "Everyday Citizens of {S}", subtitleTpl: "Artisans, Families, Markets, and Streets Behind the Chronicles", chapterCount: 11, rigorNote: "social microhistory" },
      { titleTpl: "Legacy of {S}", subtitleTpl: "How Ancient Laws, Art, and Ideas Still Shape Today", chapterCount: 13, rigorNote: "long-durée history" },
    ],
    subjects: [
      "Sumer & Babylon", "Old Kingdom Egypt", "Minoan Crete", "Mycenaean Greece",
      "the Hittite Empire", "Phoenician Navigators", "Achaemenid Persia", "Classical Athens",
      "Hellenistic Alexandria", "Mauryan India", "Qin & Han China", "the Roman Republic",
      "Imperial Rome", "Gupta India", "the Silk Road Oases", "Aksumite Ethiopia",
      "Classic Teotihuacan", "the Maya City-States", "Byzantine Constantinople", "Tang Chang'an",
      "Abbasid Baghdad", "Cordoba & Al-Andalus", "the Viking North", "Song Dynasty Innovation",
      "the Khmer Empire", "the Mali Gold Trade", "the Mongol Postal Network", "Medieval Florence",
      "Venice's Maritime Empire", "the Hanseatic Ports", "the Inca Andes", "Aztec Tenochtitlan",
      "Ming Maritime Voyages", "the Ottoman Mediterranean", "Safavid Persia", "Mughal Architecture",
      "Edo Urban Culture", "the Dutch Golden Age", "the Scientific Enlightenment", "the Atlantic Revolutions",
      "Industrial Manchester", "Meiji Modernization", "the Victorian Telegraph Era", "the Belle Epoque",
      "the Interwar Crossroads", "Post-1945 Reconstruction", "the Space Age", "the Digital Revolution",
    ],
  },
  {
    category: "Psychology & Mind",
    yearTags: ["Cognitive Science", "Behavioral Mastery", "Neuropsychology", "Human Dynamics"],
    lenses: [
      { titleTpl: "The Science of {S}", subtitleTpl: "Empirical Insights, Brain Circuits, and Everyday Habits", chapterCount: 12, rigorNote: "behavioral science book" },
      { titleTpl: "Mastering {S}", subtitleTpl: "Practical Frameworks for Calmer Thinking and Growth", chapterCount: 10, rigorNote: "applied psychology guide" },
      { titleTpl: "Hidden Patterns of {S}", subtitleTpl: "Case Studies, Biases, and Counterintuitive Truths", chapterCount: 14, rigorNote: "narrative psychology" },
      { titleTpl: "Field Guide to {S}", subtitleTpl: "Daily Experiments, Calm Tools, and Self-Awareness", chapterCount: 9, rigorNote: "practical psychology handbook" },
    ],
    subjects: [
      "Working Memory", "Deep Attention", "Emotional Regulation", "Habit Formation",
      "Intrinsic Motivation", "Flow States", "Creative Incubation", "Social Trust",
      "Persuasion & Listening", "Cognitive Flexibility", "Decision Hygiene", "Risk Perception",
      "Stress Resilience", "Sleep & Dreams", "Mindful Presence", "Self-Compassion",
      "Healthy Boundaries", "Conflict Repair", "Negotiation Empathy", "Team Safety",
      "Leadership Presence", "Public Speaking Calm", "Overcoming Procrastination", "Perfectionism Recovery",
      "Curiosity & Wonder", "Spaced Learning", "Expertise Acquisition", "Metacognition",
      "Narrative Identity", "Adult Reinvention", "Friendship & Belonging", "Grief & Adaptation",
      "Gratitude & Contentment", "Humor & Play", "Awe & Perspective", "Digital Minimalism",
      "Visual Perception", "Language & Thought", "Musical Emotion", "Moral Intuition",
    ],
  },
  {
    category: "Philosophy & Wisdom",
    yearTags: ["Ethics", "Ancient Wisdom", "Modern Philosophy", "Critical Thought"],
    lenses: [
      { titleTpl: "Meditations on {S}", subtitleTpl: "Timeless Philosophical Inquiry for Everyday Clarity", chapterCount: 12, rigorNote: "philosophical treatise" },
      { titleTpl: "The Ethics of {S}", subtitleTpl: "Competing Schools, Thought Experiments, and Practical Wisdom", chapterCount: 14, rigorNote: "applied philosophy" },
      { titleTpl: "Dialogues on {S}", subtitleTpl: "Sharp Conversations Testing Assumptions and Truth", chapterCount: 10, rigorNote: "Socratic dialogue" },
      { titleTpl: "Modern Essays on {S}", subtitleTpl: "Bringing Classic Wisdom to Twenty-First-Century Dilemmas", chapterCount: 13, rigorNote: "contemporary philosophy" },
    ],
    subjects: [
      "Stoic Resilience", "Epicurean Simplicity", "Aristotelian Virtue", "Socratic Questioning",
      "Taoist Flow", "Zen Attention", "Existential Freedom", "Pragmatic Truth",
      "Human Consciousness", "Free Will & Agency", "Personal Identity", "The Nature of Time",
      "Scientific Epistemology", "Civic Justice", "Moral Courage", "Intellectual Humility",
      "True Friendship", "Meaningful Work", "Solitude & Silence", "Aesthetic Beauty",
      "Language & Meaning", "Technology & Dignity", "Ecological Stewardship", "Future Generations",
      "Forgiveness & Mercy", "Patience & Endurance", "Mortality & Presence", "Play & Games",
      "Dialogue Over Debate", "Wonder & Curiosity", "Compassion & Duty", "Doubt & Certainty",
      "Hospitality & Belonging", "Truthfulness & Trust", "Simplicity & Enough", "Cosmic Perspective",
    ],
  },
  {
    category: "Economics & Wealth",
    yearTags: ["Investing", "Macroeconomics", "Financial History", "Personal Wealth"],
    lenses: [
      { titleTpl: "Principles of {S}", subtitleTpl: "Incentives, Cycles, and Durable Financial Judgment", chapterCount: 14, rigorNote: "economics book" },
      { titleTpl: "The Playbook for {S}", subtitleTpl: "Clear Numbers, Risk Control, and Compounding Habits", chapterCount: 11, rigorNote: "practical finance guide" },
      { titleTpl: "History & Crises of {S}", subtitleTpl: "Lessons From Booms, Bubbles, and Market Turning Points", chapterCount: 15, rigorNote: "financial history" },
    ],
    subjects: [
      "Long-Term Compounding", "Index Investing", "Value Valuation", "Margin of Safety",
      "Tail-Risk Management", "Central Bank Policy", "Inflation & Purchasing Power", "Credit & Debt Cycles",
      "Sovereign Bonds", "Global Trade Flows", "Currency Regimes", "Housing & Urban Land",
      "Energy & Commodity Markets", "Venture Power Laws", "Small Business Margins", "Unit Economics",
      "Pricing Power", "Auction Mechanism Design", "Antitrust & Platforms", "Behavioral Investing",
      "Retirement Independence", "Tax-Smart Stewardship", "Financial Crises", "Development Institutions",
      "Labor & AI Productivity", "Healthcare Incentives", "Climate Economics", "Shipping & Supply Chains",
      "Insurance & Risk Pooling", "Accounting Fluency", "Generational Wealth", "Effective Philanthropy",
    ],
  },
  {
    category: "Strategy & Power",
    yearTags: ["Leadership", "Statecraft", "Negotiation", "Systems Strategy"],
    lenses: [
      { titleTpl: "The Strategist's Guide to {S}", subtitleTpl: "Leverage, Timing, Incentives, and Calm Command", chapterCount: 14, rigorNote: "strategic treatise" },
      { titleTpl: "Tactics of {S}", subtitleTpl: "Field-Tested Moves, Counter-Moves, and Case Studies", chapterCount: 12, rigorNote: "practical strategy manual" },
    ],
    subjects: [
      "Asymmetric Competition", "Coalition Diplomacy", "High-Stakes Negotiation", "Crisis Command",
      "Defensive Moats", "Category Creation", "Capital Allocation", "Executive Communication",
      "Scenario Planning", "Pre-Mortem Risk Audits", "Turnaround Execution", "Talent Density",
      "High-Trust Culture", "Influence Without Authority", "Boardroom Alignment", "Narrative Framing",
      "Strategic Restraint", "Operational Bottlenecks", "Global Market Entry", "M&A Integration",
      "Pricing & Positioning", "Platform Ecosystems", "Antifragile Systems", "Long-Horizon Bets",
      "Ethical Power", "Personal Career Moats", "Decision Speed", "Institutional Learning",
    ],
  },
  {
    category: "Biology & Nature",
    yearTags: ["Natural History", "Ecology", "Evolution", "Molecular Life"],
    lenses: [
      { titleTpl: "The Hidden World of {S}", subtitleTpl: "Adaptations, Symbiosis, and Living Intelligence", chapterCount: 12, rigorNote: "natural history book" },
      { titleTpl: "Evolutionary Wonders of {S}", subtitleTpl: "Deep Time, Genetics, and Ecological Choreography", chapterCount: 14, rigorNote: "evolutionary biology" },
      { titleTpl: "Field Notes on {S}", subtitleTpl: "Close Observations From Wild Ecosystems Around the Globe", chapterCount: 10, rigorNote: "naturalist fieldwork" },
    ],
    subjects: [
      "Coral Reef Cities", "Deep-Sea Hydrothermal Vents", "Old-Growth Forests", "Mycorrhizal Fungi",
      "Honeybee Democracies", "Ant Superorganisms", "Octopus Cognition", "Whale Song & Culture",
      "Elephant Matriarchs", "Corvid Intelligence", "Bird Migration Compasses", "Bat Echolocation",
      "Carnivorous Flora", "Orchid Deception", "Seed Time Capsules", "Soil Microbiomes",
      "Wetland Mangroves", "Alpine Tundra", "Desert Water Harvesters", "Kelp Cathedrals",
      "Bioluminescent Seas", "Animal Architecture", "Evolutionary Camouflage", "Symbiotic Partnerships",
      "Regenerative Biology", "Cellular Immunity", "CRISPR & Genomes", "Extremophile Microbes",
      "Paleontology & Fossils", "Island Biogeography", "Urban Rewilding", "Biomimicry Design",
    ],
  },
  {
    category: "Biographies & Icons",
    yearTags: ["Biography", "Pioneers", "Thinkers", "Creators"],
    lenses: [
      { titleTpl: "The Life & Craft of {S}", subtitleTpl: "Curiosity, Setbacks, Breakthroughs, and Enduring Legacy", chapterCount: 14, rigorNote: "full-length biography" },
      { titleTpl: "Notebooks of {S}", subtitleTpl: "Mental Models, Habits, and Turning Points", chapterCount: 10, rigorNote: "intellectual portrait" },
      { titleTpl: "In the Workshop of {S}", subtitleTpl: "How Daily Discipline and Rivals Shaped Iconic Discoveries", chapterCount: 12, rigorNote: "creative biography" },
    ],
    subjects: [
      "Archimedes of Syracuse", "Ibn al-Haytham", "Al-Khwarizmi", "Nicolaus Copernicus",
      "Johannes Kepler", "Tycho Brahe", "Blaise Pascal", "Christiaan Huygens",
      "Leonhard Euler", "Carl Friedrich Gauss", "Emmy Noether", "Sophie Germain",
      "Srinivasa Ramanujan", "John von Neumann", "Alan Turing", "Claude Shannon",
      "Richard Feynman", "Enrico Fermi", "Niels Bohr", "Werner Heisenberg",
      "Lise Meitner", "Chien-Shiung Wu", "Vera Rubin", "Jocelyn Bell Burnell",
      "Barbara McClintock", "Jennifer Doudna", "Katalin Kariko", "Louis Pasteur",
      "Alexander Fleming", "Ignaz Semmelweis", "Charles Lyell", "Alfred Wegener",
      "Nikola Tesla", "Thomas Edison", "James Watt", "Isambard Kingdom Brunel",
      "Hedy Lamarr", "Margaret Hamilton", "Tim Berners-Lee", "Linus Torvalds",
      "Johann Sebastian Bach", "Clara Schumann", "Miles Davis", "Akira Kurosawa",
      "Rembrandt van Rijn", "Katsushika Hokusai", "Georgia O'Keeffe", "Zaha Hadid",
    ],
  },
  {
    category: "Cooking & Craft",
    yearTags: ["Culinary Craft", "Kitchen Science", "Maker Arts", "World Cuisine"],
    lenses: [
      { titleTpl: "The Craft of {S}", subtitleTpl: "Technique, Sensory Intuition, and Repeatable Mastery", chapterCount: 11, rigorNote: "culinary & craft handbook" },
      { titleTpl: "Science & Soul of {S}", subtitleTpl: "Why Ingredients Transform and How to Improvise Freely", chapterCount: 13, rigorNote: "deep craft treatise" },
    ],
    subjects: [
      "Artisan Sourdough", "Fresh Egg Pasta", "Neapolitan Pizza", "French Mother Sauces",
      "Japanese Dashi & Ramen", "Mexican Masa & Mole", "Regional Indian Curries", "Thai Curry Pastes",
      "Levantine Mezze", "Korean Fermentation", "Cast-Iron Searing", "Live-Fire Smoking",
      "Slow Dutch-Oven Braising", "Vegetable Roasting", "Seafood & Ceviche", "Pastry Lamination",
      "Bean-to-Bar Chocolate", "Specialty Coffee Roasting", "Oolong & Matcha Tea", "Pantry Pickling",
      "Hand-Plane Woodworking", "Wheel-Thrown Ceramics", "Hand Bookbinding", "Saddle-Stitch Leathercraft",
      "Botanical Indigo Dyeing", "Whetstone Knife Care", "Urban Watercolor", "Dip-Pen Calligraphy",
    ],
  },
  {
    category: "Health & Longevity",
    yearTags: ["Longevity", "Physiology", "Preventive Health", "Vitality"],
    lenses: [
      { titleTpl: "The Longevity Guide to {S}", subtitleTpl: "Evidence-Based Protocols for Energy and Healthspan", chapterCount: 12, rigorNote: "evidence-based health book" },
      { titleTpl: "Physiology of {S}", subtitleTpl: "Cellular Mechanisms, Biomarkers, and Sustainable Habits", chapterCount: 14, rigorNote: "deep physiological guide" },
    ],
    subjects: [
      "Deep Restorative Sleep", "Zone 2 Endurance", "VO2 Max & Intervals", "Lifelong Strength",
      "Joint Mobility & Spine", "Balance & Foot Mechanics", "Metabolic Flexibility", "Protein & Muscle Synthesis",
      "Cardiovascular Prevention", "Cognitive Reserve", "Circadian Light Timing", "Nasal Breath Mechanics",
      "Sauna & Thermal Recovery", "Gut Microbiome Diversity", "Anti-Inflammatory Nutrition", "Hydration & Electrolytes",
      "Vagus Nerve & HRV", "Social Connection & Purpose", "Preventive Lab Biomarkers", "Bone Density Across Decades",
      "Pain Neuroscience", "Injury Reloading", "Active Aging in Your 70s", "Reading Clinical Studies",
    ],
  },
  {
    category: "Art, Design & Music",
    yearTags: ["Visual Craft", "Architecture", "Musicology", "Design Systems"],
    lenses: [
      { titleTpl: "The Art of {S}", subtitleTpl: "Proportion, Perception, Masters, and Living Craft", chapterCount: 12, rigorNote: "art & design monograph" },
      { titleTpl: "Visual & Sonic Grammar of {S}", subtitleTpl: "How Great Works Move the Eye and Ear", chapterCount: 14, rigorNote: "analytical aesthetics" },
    ],
    subjects: [
      "Editorial Typography", "Swiss Grid Systems", "Color & Pigment Harmony", "Cinematic Composition",
      "Film Sound Design", "Jazz Improvisation", "Orchestral Harmony", "Songwriting Architecture",
      "Electronic Synthesis", "Room Acoustics", "Street Photography", "Natural Light Portraiture",
      "Gothic & Sacred Spaces", "Mid-Century Architecture", "Japanese Wabi-Sabi", "Scandinavian Utility",
      "Walkable Human Cities", "Landscape Sanctuary", "Industrial Object Design", "Digital Micro-Interactions",
      "Data Visualization Maps", "Sequential Storytelling", "Animation Timing", "Museum Curation",
      "Ceramic & Glass Forms", "Printmaking & Linocut", "Botanical Illustration", "Cultivating Taste",
    ],
  },
];

export function generateExpandedBooks(existingIds: Set<string>): BookItem[] {
  const result: BookItem[] = [];

  for (let dIdx = 0; dIdx < EXPANDED_DECKS.length; dIdx++) {
    const deck = EXPANDED_DECKS[dIdx];
    const visualDeck = CATEGORY_TOPIC_DECKS[deck.category];
    const isFiction =
      deck.category === "Classic & Literary Fiction" ||
      deck.category === "Mystery & Thrillers" ||
      deck.category === "Sci-Fi & Speculative" ||
      deck.category === "Fantasy & Myth";

    for (let sIdx = 0; sIdx < deck.subjects.length; sIdx++) {
      const subject = deck.subjects[sIdx];
      for (let lIdx = 0; lIdx < deck.lenses.length; lIdx++) {
        const lens = deck.lenses[lIdx];
        const title = lens.titleTpl.replace(/\{S\}/g, subject);
        const slug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
        const baseId = `exp-${slug}`;
        const id = existingIds.has(baseId)
          ? `${baseId}-${dIdx}-${sIdx}-${lIdx}`
          : baseId;
        existingIds.add(id);

        const palette =
          visualDeck.palettes[(sIdx + lIdx + dIdx) % visualDeck.palettes.length];
        const style =
          visualDeck.styles[(sIdx + lIdx) % visualDeck.styles.length];
        const byline =
          visualDeck.bylines[(sIdx + lIdx * 2) % visualDeck.bylines.length];
        const yearTag = deck.yearTags[(sIdx + lIdx) % deck.yearTags.length];

        // Vary chapter count naturally (+/- 1-2 around lens rigor so books feel authentic)
        const jitter = ((sIdx + lIdx) % 3) - 1;
        const chapterCount = Math.max(6, lens.chapterCount + jitter);

        result.push({
          id,
          title,
          subtitle: lens.subtitleTpl.replace(/\{S\}/g, subject),
          byline,
          category: deck.category,
          yearTag,
          coverPalette: palette,
          coverStyle: style,
          synopsis: `${title} offers an engaging ${lens.rigorNote} centered on ${subject}. Structured across ${chapterCount} tailored chapters so you can explore every facet in your chosen narrator's voice.`,
          tags: [
            deck.category.toLowerCase().split(" ")[0],
            ...subject
              .toLowerCase()
              .replace(/[^a-z0-9\s]/g, "")
              .split(/\s+/)
              .filter((w) => w.length > 3)
              .slice(0, 3),
          ],
          chapters: buildVariedChapters(
            subject,
            chapterCount,
            lens.rigorNote,
            isFiction
          ),
        });
      }
    }
  }

  return result;
}
