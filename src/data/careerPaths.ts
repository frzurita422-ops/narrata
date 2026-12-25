import {
  BookCategory,
  BookChapterOutline,
  BookItem,
  CoverStyle,
} from "@/types/narrata";

export type CareerDomain =
  | "AI & Computing"
  | "Physics & Math"
  | "Medicine & Mind"
  | "Engineering & Energy"
  | "History, Law & Strategy"
  | "Design & Craft";

export interface CareerStage {
  stageNumber: number;
  title: string;
  description: string;
  bookIds: string[];
}

export interface CareerPath {
  id: string;
  title: string;
  roleSubtitle: string;
  domain: CareerDomain;
  accentColor: string;
  overview: string;
  stages: CareerStage[];
  totalBooks: number;
}

interface CareerPathSeed {
  id: string;
  title: string;
  roleSubtitle: string;
  domain: CareerDomain;
  category: BookCategory;
  accentColor: string;
  palette: [string, string, string];
  coverStyle: CoverStyle;
  overview: string;
  byline: string;
  // 10 core subjects per career path -> each expanded cleanly across 4 standardized mastery tiers = 40 books per path (25 paths x 40 = 1,000 career books!)
  modules: Array<{
    core: string;
    subtitle: string;
    pillars: [string, string, string, string]; // [Foundations, Core Methods, Applied Systems, Frontier / Mastery]
  }>;
}

const STAGE_META = [
  {
    num: 1,
    name: "Stage 1 · Foundations",
    prefix: "Foundations of",
    tag: "Level I · Core",
    desc: "Build rock-solid first principles, vocabulary, and conceptual intuition.",
  },
  {
    num: 2,
    name: "Stage 2 · Core Mastery",
    prefix: "Principles & Methods of",
    tag: "Level II · Deep",
    desc: "Master formal models, analytical tools, and standard field workflows.",
  },
  {
    num: 3,
    name: "Stage 3 · Applied Systems",
    prefix: "Applied Practice in",
    tag: "Level III · Applied",
    desc: "Translate theory into real-world architecture, diagnostics, and execution.",
  },
  {
    num: 4,
    name: "Stage 4 · State of the Art",
    prefix: "Frontier Research in",
    tag: "Level IV · Frontier",
    desc: "Tackle modern breakthroughs, open challenges, and senior leadership.",
  },
] as const;

function buildStandardizedChapters(
  subject: string,
  stageIdx: number,
  careerTitle: string
): BookChapterOutline[] {
  const stageLabel = STAGE_META[stageIdx].tag;
  const allTemplates: [string, string][] = [
    [
      `Orientation: Why ${subject} Matters`,
      `How ${subject} fits into the ${careerTitle} roadmap and the core problems it solves (${stageLabel}).`,
    ],
    [
      `First Principles & Mental Models`,
      `The essential definitions, axioms, and conceptual scaffolding of ${subject}.`,
    ],
    [
      `Core Mechanisms and Formal Structure`,
      `Step-by-step walkthrough of how ${subject} behaves under standard conditions.`,
    ],
    [
      `Tools, Instruments, and Analytical Methods`,
      `The practical equations, frameworks, or workflows professionals use in ${subject}.`,
    ],
    [
      `Edge Cases, Failure Modes, and Trade-Offs`,
      `Where naive approaches break down in ${subject} and how experts diagnose errors.`,
    ],
    [
      `Real-World Case Studies`,
      `Concrete modern episodes demonstrating ${subject} in live professional environments.`,
    ],
    [
      `Integrating Across Systems`,
      `How ${subject} connects with adjacent disciplines inside ${careerTitle}.`,
    ],
    [
      `Modern Horizon & Mastery Checklist`,
      `Current state-of-the-art advances, open problems, and self-test milestones in ${subject}.`,
    ],
    [
      `Quantitative Benchmarks & Stress Tests`,
      `Measuring precision, scale, and performance boundaries in ${subject}.`,
    ],
    [
      `Design Trade-Offs Under Real Constraints`,
      `Balancing cost, speed, safety, and accuracy when deploying ${subject}.`,
    ],
    [
      `Historical Turning Points in ${subject}`,
      `Key breakthroughs and paradigm shifts that shaped modern ${subject}.`,
    ],
    [
      `Frontier Papers & State-of-the-Art Methods`,
      `Synthesizing recent breakthroughs and experimental directions in ${subject}.`,
    ],
    [
      `Cross-Disciplinary Synthesis`,
      `Borrowing tools from adjacent sciences to push ${subject} further.`,
    ],
    [
      `Capstone Architecture & Open Research Problems`,
      `Designing end-to-end solutions and exploring unsolved challenges in ${subject}.`,
    ],
  ];
  // Scale chapter rigor naturally by curriculum stage: Stage 1 = 8, Stage 2 = 10, Stage 3 = 12, Stage 4 = 14
  const count = 8 + stageIdx * 2;
  return allTemplates.slice(0, count).map(([title, focus], i) => ({
    number: i + 1,
    title,
    focus,
  }));
}

const CAREER_SEEDS: CareerPathSeed[] = [
  {
    id: "career-nuclear-physicist",
    title: "Nuclear & Fusion Physicist",
    roleSubtitle: "Reactor Physics, Plasma Confinement & High-Energy Matter",
    domain: "Physics & Math",
    category: "Science & Physics",
    accentColor: "#0284c7",
    palette: ["#0c192c", "#38bdf8", "#e0f2fe"],
    coverStyle: "ruled-ledger",
    overview:
      "A standardized progression from quantum mechanics and nuclear structure to neutron transport, plasma confinement, and modern fusion reactor engineering.",
    byline: "Narrata Physics Curriculum",
    modules: [
      { core: "Quantum Mechanics for Nuclear Systems", subtitle: "Wavefunctions, Tunneling, and Spin-Orbit Coupling", pillars: ["Quantum Wells & Tunneling", "Angular Momentum & Scattering", "Perturbation & Many-Body States", "Relativistic Quantum Fields"] },
      { core: "Nuclear Structure & Decay", subtitle: "Shell Models, Binding Energy, and Isotopes", pillars: ["Binding Energy & Liquid Drop", "Nuclear Shell & Collective Models", "Alpha, Beta, and Gamma Spectroscopy", "Exotic Nuclei & Drip Lines"] },
      { core: "Neutron Transport & Diffusion", subtitle: "Cross-Sections, Moderation, and Criticality", pillars: ["Neutron Cross-Sections & Flux", "Multi-Group Diffusion Equations", "Monte Carlo Particle Transport", "Deterministic Transport Solvers"] },
      { core: "Fission Reactor Engineering", subtitle: "Core Kinetics, Thermal Hydraulics, and SMRs", pillars: ["Reactor Kinetics & Reactivity", "Core Thermal-Hydraulics", "Molten Salt & Fast Breeder Cores", "Next-Gen Small Modular Reactors"] },
      { core: "Plasma Physics & Magnetohydrodynamics", subtitle: "Debye Shielding, Instabilities, and Magnetic Bottles", pillars: ["Single-Particle Drift & Waves", "Ideal & Resistive MHD", "Turbulent Plasma Transport", "Burning Plasma Stability"] },
      { core: "Magnetic & Inertial Fusion", subtitle: "Tokamaks, Stellarators, and Laser Ignition", pillars: ["Fusion Cross-Sections & Lawson Criterion", "Tokamak Divertors & HTS Magnets", "Supercomputer-Optimized Stellarators", "High-Gain Inertial Fusion Plants"] },
      { core: "Radiation Detection & Shielding", subtitle: "Scintillators, Dosimetry, and Safety Culture", pillars: ["Interaction of Radiation With Matter", "Semiconductor & Scintillator Detectors", "Shielding Geometry & Activation", "Nuclear Safety & Regulatory Science"] },
      { core: "Nuclear Materials & Metallurgy", subtitle: "Radiation Damage, Creep, and First-Wall Alloys", pillars: ["Crystal Defects & Displacement Cascades", "Cladding & Coolant Corrosion", "Fusion First-Wall Tungsten & Breeder Blankets", "AI-Designed Radiation-Tolerant Alloys"] },
      { core: "Particle Accelerators & Beam Physics", subtitle: "Cyclotrons, Synchrotrons, and Spallation Sources", pillars: ["Electrostatic & RF Acceleration", "Beam Optics & Focusing Lattices", "Superconducting RF Cavities", "Compact Plasma Wakefield Accelerators"] },
      { core: "Nuclear Astrophysics & Medical Isotopes", subtitle: "Stellar Nucleosynthesis, PET Imaging, and Proton Therapy", pillars: ["Stellar Fusion & s/r-Processes", "Medical Radioisotope Production", "Hadron & Proton Therapy Physics", "Space Nuclear Propulsion Systems"] },
    ],
  },
  {
    id: "career-frontier-ai-engineer",
    title: "Frontier AI & ML Engineer",
    roleSubtitle: "Foundation Models, Reasoning Systems & Agentic Architectures",
    domain: "AI & Computing",
    category: "Technology & Future",
    accentColor: "#7c3aed",
    palette: ["#1e1b4b", "#a78bfa", "#eef2ff"],
    coverStyle: "bold-block",
    overview:
      "Master the complete stack of modern AI—from matrix calculus and deep learning internals to transformer scaling, reinforcement learning, interpretability, and production agent systems.",
    byline: "Narrata AI Curriculum",
    modules: [
      { core: "Mathematical Foundations of Machine Learning", subtitle: "Matrix Calculus, Probability, and Information Theory", pillars: ["Linear Algebra & Tensors for ML", "Probability, Entropy & KL Divergence", "Convex & Non-Convex Optimization", "Statistical Learning Theory"] },
      { core: "Deep Neural Architectures", subtitle: "Backpropagation, Residual Flows, and Representation Learning", pillars: ["Perceptrons & Autograd Mechanics", "CNNs, Residual & Normalization Blocks", "Attention & Transformer Internals", "State-Space & Hybrid Sequence Models"] },
      { core: "Pretraining at Scale", subtitle: "Data Curation, Tokenization, and Distributed Clusters", pillars: ["Tokenizers & Embedding Geometry", "Scaling Laws & Compute Optimality", "Tensor, Pipeline & ZeRO Parallelism", "High-Signal & Synthetic Data Pipelines"] },
      { core: "Post-Training & Reasoning RL", subtitle: "SFT, Preference Alignment, and Verifiable Rewards", pillars: ["Supervised Fine-Tuning & LoRA", "Reward Modeling & DPO", "RL From Verifiable Rewards", "Test-Time Search & Reasoning Loops"] },
      { core: "Multimodal & World Models", subtitle: "Vision-Language, Audio, and Physical Simulation", pillars: ["Contrastive Vision-Language Pretraining", "Diffusion & Flow-Matching Generation", "Native Audio & Real-Time Speech AI", "Video & Interactive World Models"] },
      { core: "Agentic Systems & Tool Use", subtitle: "Planning, Memory, Sandboxes, and Evaluation", pillars: ["Function Calling & Structured Outputs", "Retrieval-Augmented Generation (RAG)", "Long-Horizon Planning & Memory", "Multi-Agent Orchestration & Evals"] },
      { core: "AI Inference & GPU Systems", subtitle: "CUDA Kernels, KV Caching, and Quantization", pillars: ["GPU Memory Hierarchy & Roofline Models", "FlashAttention & Custom Kernels", "Quantization, Speculative Decoding & vLLM", "Edge & On-Device Small Models"] },
      { core: "Mechanistic Interpretability & Safety", subtitle: "Circuits, Sparse Autoencoders, and Red-Teaming", pillars: ["Probing & Activation Patching", "Sparse Autoencoders & Feature Maps", "Adversarial Robustness & Red-Teaming", "Scalable Oversight & Governance"] },
      { core: "Scientific & Mathematical AI", subtitle: "AlphaFold, PDE Solvers, and Theorem Proving", pillars: ["Geometric & Graph Neural Networks", "Physics-Informed Neural Solvers", "AI for Molecular & Protein Design", "Neuro-Symbolic Formal Proof Engines"] },
      { core: "AI Product & MLOps Leadership", subtitle: "Evals-Driven Development, Latency, and Reliability", pillars: ["Offline & Online Evaluation Harnesses", "Observability, Drift & Guardrails", "Cost, Latency & UX Architecture", "Leading Frontier AI Engineering Teams"] },
    ],
  },
  {
    id: "career-cybersecurity-architect",
    title: "Cybersecurity Architect & Red Teamer",
    roleSubtitle: "Offensive Security, Zero Trust, Cryptography & Threat Defense",
    domain: "AI & Computing",
    category: "Technology & Future",
    accentColor: "#dc2626",
    palette: ["#18181b", "#ef4444", "#fafafa"],
    coverStyle: "spine-accent",
    overview:
      "A rigorous modern path covering networks, OS internals, applied cryptography, offensive testing, cloud defense, AI security, and incident response.",
    byline: "Narrata Security Curriculum",
    modules: [
      { core: "Networking & Packet Internals", subtitle: "TCP/IP, DNS, TLS, and Border Routing", pillars: ["OSI, TCP/IP & Packet Capture", "DNS, HTTP/3 & TLS Handshakes", "Firewalls, VPNs & BGP Security", "Zero-Trust Network Segmentation"] },
      { core: "Operating System & Kernel Security", subtitle: "Linux, Windows Internals, and Sandboxing", pillars: ["Processes, Memory & Permissions", "Linux Namespaces, eBPF & SELinux", "Windows Active Directory & Kerberos", "Hypervisors, Containers & Hardware Isolation"] },
      { core: "Applied & Post-Quantum Cryptography", subtitle: "Symmetric Ciphers, PKI, and Lattice Schemes", pillars: ["Hashes, AES & Authenticated Encryption", "RSA, Elliptic Curves & Digital Signatures", "PKI, Key Management & HSMs", "Post-Quantum & Zero-Knowledge Protocols"] },
      { core: "Web & API Application Security", subtitle: "Auth Flows, Injection Defenses, and Browser Models", pillars: ["Same-Origin Policy, CORS & Cookies", "OAuth2, OIDC & Session Hardening", "Injection, SSRF & Logic Flaws", "Secure API Design & Threat Modeling"] },
      { core: "Reverse Engineering & Binary Analysis", subtitle: "Assembly, Debuggers, and Memory Safety", pillars: ["x86/ARM Assembly & ELF/PE Formats", "Static & Dynamic Decompilation", "Memory Corruption & Exploit Mitigations", "Fuzzing & Automated Vulnerability Discovery"] },
      { core: "Cloud & Identity Security", subtitle: "IAM, Kubernetes Hardening, and Supply Chains", pillars: ["Cloud IAM & Least-Privilege Policy", "Kubernetes & Container Runtime Defense", "CI/CD & Software Supply-Chain Integrity", "Multi-Cloud Detection Engineering"] },
      { core: "Red Teaming & Adversary Emulation", subtitle: "Reconnaissance, Lateral Movement, and Purple Teams", pillars: ["Ethical Recon & Attack Surface Mapping", "Initial Access & Credential Hygiene", "Lateral Movement & C2 Detection", "Purple-Team Metrics & Executive Briefs"] },
      { core: "Blue Team & Incident Response", subtitle: "SIEM, Forensics, and Ransomware Recovery", pillars: ["Log Telemetry & Detection Rules", "Disk, Memory & Cloud Forensics", "Containment, Eradication & Playbooks", "Crisis Communications & Resilience"] },
      { core: "AI & LLM Security", subtitle: "Prompt Injection, Model Extraction, and Agent Sandboxes", pillars: ["Prompt Injection & Indirect Hijacking", "Training Data Poisoning & Privacy", "Securing Autonomous Tool-Using Agents", "AI-Assisted Defense & Triage"] },
      { core: "Security Architecture & Governance", subtitle: "Risk Quantification, Compliance, and CISO Craft", pillars: ["Threat Modeling at System Scale", "Quantitative Cyber Risk Modeling", "Global Privacy & Regulatory Frameworks", "Building High-Trust Security Culture"] },
    ],
  },
  {
    id: "career-clinical-physician",
    title: "Clinical & Research Physician",
    roleSubtitle: "Human Biology, Clinical Diagnostics & Evidence-Based Medicine",
    domain: "Medicine & Mind",
    category: "Health & Longevity",
    accentColor: "#059669",
    palette: ["#064e3b", "#34d399", "#ecfdf5"],
    coverStyle: "minimal-editorial",
    overview:
      "A structured medical science journey from cellular biochemistry and organ physiology to clinical reasoning, pharmacology, preventive longevity, and AI-augmented diagnostics.",
    byline: "Narrata Medical Curriculum",
    modules: [
      { core: "Human Anatomy & Embryology", subtitle: "Musculoskeletal, Neurovascular, and Organ Topology", pillars: ["Skeletal & Muscular Architecture", "Cardiopulmonary & Abdominal Anatomy", "Neuroanatomy & Cranial Pathways", "Cross-Sectional Imaging Anatomy"] },
      { core: "Cellular & Molecular Biochemistry", subtitle: "Metabolism, Enzymes, and Signal Transduction", pillars: ["Bioenergetics & Metabolic Pathways", "Protein Folding, Lipids & Membranes", "Gene Expression & Molecular Genetics", "Metabolic Disorders & Biomarkers"] },
      { core: "Organ System Physiology", subtitle: "Hemodynamics, Respiration, Renal & Endocrine Loops", pillars: ["Cardiac Electrophysiology & Circulation", "Pulmonary Mechanics & Gas Exchange", "Renal Filtration & Electrolyte Balance", "Endocrine & Neuro-Hormonal Control"] },
      { core: "Immunology & Microbiology", subtitle: "Host Defense, Pathogens, and Microbiome Balance", pillars: ["Innate & Adaptive Immune Cascades", "Bacteriology, Virology & Antimicrobials", "Autoimmunity & Hypersensitivity", "Modern Immunotherapy & Vaccines"] },
      { core: "Pathology & Disease Mechanisms", subtitle: "Inflammation, Neoplasia, and Tissue Injury", pillars: ["Cellular Injury, Necrosis & Repair", "Vascular & Metabolic Pathophysiology", "Oncology & Tumor Microenvironments", "Molecular Pathology & Liquid Biopsies"] },
      { core: "Clinical Pharmacology", subtitle: "Pharmacokinetics, Receptors, and Precision Dosing", pillars: ["ADME & Dose-Response Dynamics", "Autonomic & Cardiovascular Drugs", "CNS, Pain & Anti-Infective Agents", "Biologics, mRNA & Pharmacogenomics"] },
      { core: "Clinical Diagnostics & Reasoning", subtitle: "History Taking, Bayesian Triage, and Differential Maps", pillars: ["Patient Interviewing & Physical Exam", "Lab Interpretation & Acid-Base Logic", "Bayesian Differential Diagnosis", "Radiology, ECG & Point-of-Care Ultrasound"] },
      { core: "Internal Medicine & Acute Care", subtitle: "Cardiology, Pulmonology, Neurology, and Emergency Triage", pillars: ["Acute Stabilizing & Resuscitation", "Cardiometabolic & Pulmonary Care", "Neurological & Infectious Emergencies", "Multimorbidity & Complex Care"] },
      { core: "Preventive & Longevity Medicine", subtitle: "Healthspan, Lifestyle Protocols, and Early Detection", pillars: ["Cardiovascular & Metabolic Prevention", "Sleep, Exercise & Nutrition Prescriptions", "Cancer Screening & Risk Stratification", "Geroscience & Translational Longevity"] },
      { core: "Medical Ethics, Trials & Clinical AI", subtitle: "Biostatistics, Human Dignity, and Decision Support", pillars: ["Biostatistics & Reading Clinical Trials", "Bioethics, Consent & End-of-Life Care", "Clinical AI Diagnostics & Safeguards", "Public Health & Global Epidemiology"] },
    ],
  },
  {
    id: "career-clinical-psychologist",
    title: "Clinical & Cognitive Psychologist",
    roleSubtitle: "Neurobiology, Therapy Craft, Assessment & Human Flourishing",
    domain: "Medicine & Mind",
    category: "Psychology & Mind",
    accentColor: "#9333ea",
    palette: ["#3b0764", "#c084fc", "#faf5ff"],
    coverStyle: "arch-frame",
    overview:
      "Covers brain-behavior links, developmental stages, cognitive-behavioral and trauma-informed practice, psychometrics, and modern behavioral science.",
    byline: "Narrata Psychology Curriculum",
    modules: [
      { core: "Biological Bases of Behavior", subtitle: "Neurotransmitters, Circuits, and Stress Physiology", pillars: ["Neurons, Synapses & Brain Regions", "Autonomic Stress & HPA Axis", "Sleep, Emotion & Limbic Networks", "Neuroplasticity & Psychopharmacology"] },
      { core: "Cognitive Science & Perception", subtitle: "Attention, Memory, Language, and Decision Making", pillars: ["Perception & Predictive Processing", "Working, Episodic & Semantic Memory", "Heuristics, Biases & Reasoning", "Executive Function & Self-Regulation"] },
      { core: "Lifespan Development", subtitle: "Attachment, Adolescence, Identity, and Aging", pillars: ["Early Attachment & Temperament", "Childhood Language & Social Cognition", "Adolescent Identity & Risk", "Adult Transitions & Healthy Aging"] },
      { core: "Social & Cultural Psychology", subtitle: "Group Dynamics, Persuasion, and Belonging", pillars: ["Social Cognition & Attribution", "Conformity, Status & Group Norms", "Cross-Cultural Emotional Expression", "Reducing Conflict & Building Trust"] },
      { core: "Psychopathology & Formulation", subtitle: "Mood, Anxiety, Neurodiversity, and Case Maps", pillars: ["Dimensional vs. Categorical Diagnosis", "Anxiety, OCD & Stress Disorders", "Mood, Trauma & Dissociative Patterns", "Biopsychosocial Case Formulation"] },
      { core: "Evidence-Based Psychotherapies", subtitle: "CBT, ACT, DBT, and Motivational Interviewing", pillars: ["Therapeutic Alliance & Active Listening", "Cognitive Behavioral & Exposure Methods", "Acceptance, Commitment & Mindfulness", "Dialectical Skills & Emotion Regulation"] },
      { core: "Trauma & Somatic Recovery", subtitle: "Nervous System Safety, Memory Reconsolidation, and Growth", pillars: ["Neurobiology of Acute & Complex Trauma", "Grounding & Polyvagal Stabilization", "Evidence-Based Trauma Processing", "Post-Traumatic Growth & Resilience"] },
      { core: "Psychometrics & Research Design", subtitle: "Validity, Reliability, and Experimental Rigor", pillars: ["Research Methods & Causal Controls", "Statistical Inference & Effect Sizes", "Test Construction & Cognitive Assessment", "Open Science & Replication Practices"] },
      { core: "Organizational & Behavioral Design", subtitle: "Motivation, Team Safety, and Habit Architecture", pillars: ["Work Motivation & Burnout Prevention", "Psychological Safety in Teams", "Behavioral Nudges & Habit Loops", "Executive Coaching & Decision Hygiene"] },
      { core: "Ethics, Empathy & Digital Mental Health", subtitle: "Boundaries, Cultural Humility, and AI Companions", pillars: ["Clinical Ethics & Confidentiality", "Cultural Humility & Inclusive Practice", "Digital Therapeutics & Telepsychology", "Human Connection in an AI Era"] },
    ],
  },
  {
    id: "career-quantum-engineer",
    title: "Quantum Computing Engineer",
    roleSubtitle: "Qubits, Error Correction, Cryogenics & Quantum Algorithms",
    domain: "Physics & Math",
    category: "Science & Physics",
    accentColor: "#0ea5e9",
    palette: ["#0f172a", "#38bdf8", "#f0f9ff"],
    coverStyle: "bold-block",
    overview:
      "Move from Hilbert spaces and quantum circuits to superconducting/neutral-atom hardware, fault-tolerant surface codes, and quantum chemistry simulations.",
    byline: "Narrata Quantum Curriculum",
    modules: [
      { core: "Quantum Linear Algebra", subtitle: "Hilbert Spaces, Bra-Ket Notation, and Density Matrices", pillars: ["Complex Vectors & Tensor Products", "Unitary Operators & Bloch Sphere", "Entanglement & Bell Inequalities", "Open Quantum Systems & Lindblad Maps"] },
      { core: "Quantum Circuits & Gates", subtitle: "Universal Gate Sets, Phase Kickback, and Compilation", pillars: ["Single & Two-Qubit Gate Algebra", "Quantum Circuit Synthesis", "Transpilation & Connectivity Graphs", "Variational Quantum Ansatze"] },
      { core: "Core Quantum Algorithms", subtitle: "QFT, Grover, Phase Estimation, and QSVT", pillars: ["Deutsch-Jozsa & Bernstein-Vazirani", "Quantum Fourier Transform & Shor", "Amplitude Amplification & Grover", "Quantum Singular Value Transformation"] },
      { core: "Quantum Error Correction", subtitle: "Stabilizers, Surface Codes, and LDPC Decoders", pillars: ["Noise Channels & Decoherence", "Stabilizer Formalism & Steane Codes", "Topological Surface Codes", "Quantum LDPC & Fault-Tolerant Logic"] },
      { core: "Superconducting Qubit Hardware", subtitle: "Transmons, Josephson Junctions, and Dilution Fridges", pillars: ["Josephson Physics & Circuit QED", "Microwave Control & Readout", "Cryogenic Packaging & Wiring", "Scaling Multi-Chip Processors"] },
      { core: "Trapped-Ion & Neutral-Atom Systems", subtitle: "Optical Tweezers, Rydberg Gates, and Shuttling", pillars: ["Laser Cooling & Ion Traps", "Rydberg Blockade Entanglement", "Reconfigurable Atom Arrays", "Photonic Interconnects Between Modules"] },
      { core: "Quantum Simulation & Chemistry", subtitle: "Hamiltonians, Fermion Mapping, and Catalysts", pillars: ["Second Quantization & Jordan-Wigner", "Trotterization & Qubitization", "Electronic Structure of Molecules", "Materials & Battery Catalysis"] },
      { core: "Quantum Networking & Sensing", subtitle: "Repeaters, QKD, and Atomic Magnetometry", pillars: ["Quantum Key Distribution Protocols", "Entanglement Swapping & Repeaters", "Quantum Metrology & Squeezing", "Atomic Clocks & Navigation"] },
      { core: "Quantum Software & Benchmarking", subtitle: "Noise-Aware Compilers and Randomized Benchmarking", pillars: ["Quantum SDKs & Simulators", "Pulse-Level Control Optimization", "Gate Fidelity & Quantum Volume", "Hybrid Classical-Quantum Workflows"] },
      { core: "Quantum Systems Architecture", subtitle: "Resource Estimation and Real-World Roadmaps", pillars: ["Logical Qubit & T-Gate Budgets", "Classical Decoder Co-Design", "Industry Use-Case Triage", "Leading Quantum Hardware Teams"] },
    ],
  },
  {
    id: "career-robotics-engineer",
    title: "Robotics & Embodied AI Engineer",
    roleSubtitle: "Kinematics, Control Theory, SLAM, Manipulation & Humanoids",
    domain: "Engineering & Energy",
    category: "Technology & Future",
    accentColor: "#ea580c",
    palette: ["#1c1917", "#fb923c", "#fff7ed"],
    coverStyle: "spine-accent",
    overview:
      "Unites classical mechatronics, rigid-body dynamics, and state estimation with modern sim-to-real reinforcement learning and vision-language-action policies.",
    byline: "Narrata Robotics Curriculum",
    modules: [
      { core: "Rigid-Body Kinematics & Geometry", subtitle: "SE(3) Transforms, Jacobians, and Inverse Kinematics", pillars: ["Rotations, Quaternions & Frames", "Forward & Inverse Kinematics", "Differential Kinematics & Singularities", "Lie Groups in Robotics"] },
      { core: "Robot Dynamics & Actuation", subtitle: "Lagrangian Mechanics, Motors, and Gearboxes", pillars: ["Euler-Lagrange & Newton-Euler Dynamics", "Brushless Motors & Torque Control", "Series Elastic & Quasi-Direct Drives", "Soft & Bio-Inspired Actuators"] },
      { core: "Classical & Optimal Control", subtitle: "PID, LQR, MPC, and Whole-Body Balance", pillars: ["Feedback Loops & Stability", "State-Space & LQR Control", "Model Predictive Control (MPC)", "Whole-Body Humanoid Locomotion"] },
      { core: "Perception & 3D Vision", subtitle: "Cameras, LiDAR, Depth, and Point Clouds", pillars: ["Camera Calibration & Epipolar Geometry", "LiDAR & 3D Point-Cloud Processing", "Foundation Vision Models for Robots", "Tactile & Force-Torque Sensing"] },
      { core: "SLAM & State Estimation", subtitle: "Kalman Filters, Factor Graphs, and Mapping", pillars: ["Bayes & Extended Kalman Filters", "Particle Filters & Localization", "Visual-Inertial Odometry & SLAM", "Dense Semantic 3D Mapping"] },
      { core: "Motion Planning & Navigation", subtitle: "RRT*, Trajectory Optimization, and Obstacle Avoidance", pillars: ["Configuration Spaces & Graph Search", "Sampling Planners (RRT*, PRM)", "Trajectory Smoothing & Collision Checks", "Dynamic Human-Aware Navigation"] },
      { core: "Dexterous Manipulation", subtitle: "Grasp Synthesis, Contact Physics, and Bimanual Craft", pillars: ["Contact Mechanics & Friction Cones", "Grasp Planning & Force Closure", "In-Hand Tactile Manipulation", "Bimanual Household & Factory Tasks"] },
      { core: "Sim-to-Real & Robot Learning", subtitle: "Physics Simulators, Domain Randomization, and VLAs", pillars: ["GPU-Parallel Physics Simulation", "Imitation Learning & Diffusion Policy", "Sim-to-Real Reinforcement Learning", "Vision-Language-Action Generalists"] },
      { core: "Embedded Systems & Real-Time OS", subtitle: "Microcontrollers, CAN Bus, and ROS 2", pillars: ["Real-Time Scheduling & Watchdogs", "Embedded C++, Rust & Fieldbuses", "ROS 2 Middleware & Telemetry", "Edge Inference & Power Budgets"] },
      { core: "Safety, Reliability & Fleet Ops", subtitle: "Human-Robot Interaction, Certification, and Deployment", pillars: ["ISO Safety & Collision Limiting", "Field Diagnostics & Fleet Telemetry", "Manufacturing & Logistics Integration", "Designing Trustworthy Everyday Robots"] },
    ],
  },
  {
    id: "career-aerospace-engineer",
    title: "Aerospace & Propulsion Engineer",
    roleSubtitle: "Aerodynamics, Orbital Mechanics, Rockets & Flight Control",
    domain: "Engineering & Energy",
    category: "Science & Physics",
    accentColor: "#2563eb",
    palette: ["#172554", "#60a5fa", "#eff6ff"],
    coverStyle: "classic-band",
    overview:
      "From airfoil lift and compressible flow to rocket combustion, orbital transfers, reusable boosters, and deep-space guidance.",
    byline: "Narrata Aerospace Curriculum",
    modules: [
      { core: "Aerodynamics & Airfoil Theory", subtitle: "Boundary Layers, Lift, Drag, and Vortex Flows", pillars: ["Incompressible Flow & Bernoulli", "Airfoil & Finite Wing Theory", "Boundary Layers & Separation", "Computational Fluid Dynamics (CFD)"] },
      { core: "Compressible & Hypersonic Flow", subtitle: "Shockwaves, Mach Cones, and Re-Entry Heating", pillars: ["Speed of Sound & Normal Shocks", "Supersonic Nozzles & Expansion Fans", "Hypersonic Aerothermodynamics", "Thermal Protection Systems"] },
      { core: "Orbital Mechanics & Astrodynamics", subtitle: "Keplerian Orbits, Hohmann Transfers, and Three-Body Paths", pillars: ["Two-Body Orbits & Elements", "Maneuvers, Rendezvous & Delta-V", "Interplanetary Gravity Assists", "Lagrange Points & Low-Energy Transfers"] },
      { core: "Rocket Propulsion Systems", subtitle: "Nozzles, Turbopumps, and Methalox Cycles", pillars: ["Tsiolkovsky Equation & Specific Impulse", "Liquid Engine Cycles & Combustion", "Solid, Hybrid & Cryogenic Propellants", "Electric Ion & Nuclear Thermal Propulsion"] },
      { core: "Jet Engines & Turbomachinery", subtitle: "Compressors, Turbines, and High-Bypass Efficiency", pillars: ["Brayton Cycle & Thrust Math", "Axial Compressors & Blade Aerodynamics", "Combustors & Superalloy Cooling", "Hybrid-Electric & Sustainable Aviation"] },
      { core: "Aerospace Structures & Composites", subtitle: "Thin-Walled Shells, Carbon Fiber, and Fatigue", pillars: ["Stress, Buckling & Thin-Wall Beams", "Carbon Composites & Sandwich Panels", "Aeroelasticity, Flutter & Vibration", "Additive-Manufactured Flight Hardware"] },
      { core: "Flight Dynamics & GNC", subtitle: "Stability, Attitude Control, and Propulsive Landing", pillars: ["Six-DOF Equations of Motion", "Autopilots & Fly-by-Wire Control", "Star Trackers, IMUs & Kalman Filtering", "Autonomous Propulsive Booster Landing"] },
      { core: "Spacecraft Systems Engineering", subtitle: "Power, Thermal Control, and Radiation Hardening", pillars: ["Spacecraft Mass & Power Budgets", "Radiative Thermal Control in Vacuum", "Deep-Space Communications & Link Budgets", "Space Weather & Fault Protection"] },
      { core: "Avionics & Flight Software", subtitle: "Redundancy, Verification, and Mission Control", pillars: ["Real-Time Flight Software Architecture", "Triple-Modular Redundancy & Failover", "Hardware-in-the-Loop Testing", "Mission Operations & Anomaly Recovery"] },
      { core: "Reusable Launch & Lunar Logistics", subtitle: "Rapid Turnaround, Refueling, and Space Architecture", pillars: ["Booster Recovery & Reusability Math", "Orbital Propellant Depots", "Lunar Landers & Surface Mobility", "Next-Century Space Infrastructure"] },
    ],
  },
  {
    id: "career-quant-researcher",
    title: "Quantitative Researcher & Financial Engineer",
    roleSubtitle: "Stochastic Math, Market Microstructure & Systematic Risk",
    domain: "Physics & Math",
    category: "Economics & Wealth",
    accentColor: "#15803d",
    palette: ["#064e3b", "#fbbf24", "#ecfdf5"],
    coverStyle: "ruled-ledger",
    overview:
      "A rigorous quantitative track blending probability, stochastic calculus, econometrics, machine learning signals, portfolio construction, and tail-risk discipline.",
    byline: "Narrata Quant Curriculum",
    modules: [
      { core: "Probability & Measure for Finance", subtitle: "Random Variables, Martingales, and Limit Laws", pillars: ["Conditional Expectation & Distributions", "Martingales & Stopping Times", "Extreme Value & Heavy-Tail Laws", "Change of Measure & Girsanov"] },
      { core: "Stochastic Calculus", subtitle: "Brownian Motion, Ito's Lemma, and SDEs", pillars: ["Random Walks to Brownian Motion", "Ito Integration & Stochastic Differentials", "Feynman-Kac & PDE Connections", "Jump-Diffusion & Levy Processes"] },
      { core: "Financial Econometrics & Time Series", subtitle: "ARIMA, GARCH, Cointegration, and Regime Shifts", pillars: ["Stationarity & Autoregressive Models", "Volatility Clustering & GARCH", "Cointegration & State-Space Filters", "Structural Breaks & Causal Macro"] },
      { core: "Derivatives & Volatility Modeling", subtitle: "Black-Scholes, Greeks, and Local/Stochastic Vol", pillars: ["No-Arbitrage & Risk-Neutral Pricing", "Greeks & Dynamic Delta Hedging", "Volatility Surfaces & Heston Models", "Exotic & Interest-Rate Term Structures"] },
      { core: "Market Microstructure & Execution", subtitle: "Order Books, Slippage, and Optimal Scheduling", pillars: ["Limit Order Books & Matching Engines", "Adverse Selection & Bid-Ask Spreads", "Almgren-Chriss Optimal Execution", "Low-Latency Market Data Engineering"] },
      { core: "Statistical Arbitrage & Alpha Research", subtitle: "Factor Models, Cross-Sectional Signals, and Decay", pillars: ["Factor Decomposition & Risk Premia", "Signal Construction & Neutralization", "Backtesting Hygiene & Overfitting Traps", "Alternative Data & NLP Signals"] },
      { core: "Portfolio Optimization & Sizing", subtitle: "Mean-Variance, Kelly Criterion, and Convex Solvers", pillars: ["Markowitz & Covariance Shrinkage", "Black-Litterman & Risk Parity", "Kelly Criterion & Drawdown Control", "Multi-Horizon Transaction-Cost Sizing"] },
      { core: "Machine Learning in Quantitative Markets", subtitle: "Regime Detection, Ensembles, and Non-Stationarity", pillars: ["Feature Engineering for Noisy Series", "Tree Ensembles & Regularized Nets", "Reinforcement Learning for Execution", "Preventing Leakage in Financial ML"] },
      { core: "Systemic & Tail-Risk Management", subtitle: "Stress Testing, Liquidity Crunches, and VaR Limits", pillars: ["VaR, Expected Shortfall & Correlation", "Liquidity Dry-Ups & Leverage Spirals", "Counterparty & Credit Risk Models", "Crisis Playbooks & Antifragile Books"] },
      { core: "Quant Engineering & Research Culture", subtitle: "C++, Python, Reproducible Pipelines, and Governance", pillars: ["Vectorized Research & Data Lakes", "Production C++/Rust Risk Engines", "Model Validation & Auditability", "Leading High-Integrity Quant Teams"] },
    ],
  },
  {
    id: "career-computational-biologist",
    title: "Bioinformatics & Computational Biologist",
    roleSubtitle: "Genomics, Protein Design, Single-Cell AI & Molecular Medicine",
    domain: "Medicine & Mind",
    category: "Biology & Nature",
    accentColor: "#16a34a",
    palette: ["#14532d", "#a3e635", "#f0fdf4"],
    coverStyle: "minimal-editorial",
    overview:
      "Unites molecular genetics, statistical modeling, sequence algorithms, structural protein AI, and single-cell genomics for modern biotech discovery.",
    byline: "Narrata Biotech Curriculum",
    modules: [
      { core: "Molecular Biology & Genetics", subtitle: "DNA Replication, Chromatin, and Regulatory Circuits", pillars: ["Central Dogma & Transcription Control", "Epigenetics & 3D Genome Folding", "RNA Splicing & Non-Coding Elements", "Cell Signaling & Metabolic Networks"] },
      { core: "Sequence Algorithms & Alignment", subtitle: "Dynamic Programming, Suffix Trees, and Assembly", pillars: ["Pairwise & Multiple Sequence Alignment", "Burrows-Wheeler & Read Mapping", "De Novo Genome Assembly", "Pangenomes & Long-Read Graphs"] },
      { core: "Statistical Genomics & GWAS", subtitle: "Population Genetics, Heritability, and Polygenic Scores", pillars: ["Variant Calling & Hardy-Weinberg", "GWAS & Multiple-Testing Control", "Fine-Mapping & eQTL Causality", "Polygenic Risk & Clinical Genetics"] },
      { core: "Transcriptomics & Single-Cell Atlases", subtitle: "RNA-Seq, Spatial Biology, and Cell Trajectories", pillars: ["Bulk RNA-Seq & Differential Expression", "Single-Cell Clustering & Batch Correction", "Pseudotime & RNA Velocity", "Spatial Transcriptomics & Tissue Maps"] },
      { core: "Structural Biology & Protein AI", subtitle: "Folding, Diffusion Design, and Enzyme Engineering", pillars: ["Protein Secondary & Tertiary Physics", "AlphaFold & Multimodal Structure Prediction", "De Novo Binder & Enzyme Generation", "Molecular Dynamics & Docking"] },
      { core: "CRISPR & Functional Genomics", subtitle: "Perturb-Seq, Base Editing, and Guide Optimization", pillars: ["CRISPR Cas9, Base & Prime Systems", "Genome-Wide Perturbation Screens", "Off-Target Prediction Models", "Gene Circuit & Synthetic Promoters"] },
      { core: "Microbiome & Metagenomics", subtitle: "Taxonomic Profiling, Metabolic Guilds, and Ecology", pillars: ["16S & Shotgun Metagenomics", "Microbial Metabolic Reconstruction", "Host-Microbe Immune Interactions", "Engineered Consortia & Phage Design"] },
      { core: "Computational Oncology", subtitle: "Clonal Evolution, Neoantigens, and Precision Therapy", pillars: ["Somatic Mutations & Driver Pathways", "Tumor Phylogenetics & Resistance", "Neoantigen Prediction for Vaccines", "Multi-Omic Biomarker Discovery"] },
      { core: "Biomedical Data Engineering", subtitle: "Workflow Managers, Biobanks, and Privacy", pillars: ["Reproducible Pipelines (Nextflow/WDL)", "Cloud Genomics & Federated Biobanks", "FAIR Data & Ontology Standards", "Genomic Privacy & Ethical Stewardship"] },
      { core: "Virtual Cells & Translational Discovery", subtitle: "Foundation Bio-Models and Lab-in-the-Loop", pillars: ["Perturbation Foundation Models", "Closed-Loop Autonomous Wet Labs", "Preclinical Validation & Translation", "Leading Computational Biology Teams"] },
    ],
  },
  {
    id: "career-clean-energy-engineer",
    title: "Clean Energy & Grid Systems Engineer",
    roleSubtitle: "Power Grids, Batteries, Renewables, Geothermal & Decarbonization",
    domain: "Engineering & Energy",
    category: "Technology & Future",
    accentColor: "#0d9488",
    palette: ["#134e4a", "#2dd4bf", "#f0fdfa"],
    coverStyle: "classic-band",
    overview:
      "Master electrical power systems, battery chemistry, photovoltaics, grid-scale storage, HVDC transmission, and industrial decarbonization.",
    byline: "Narrata Energy Curriculum",
    modules: [
      { core: "Thermodynamics & Energy Conversion", subtitle: "Entropy, Heat Engines, and Exergy Accounting", pillars: ["First & Second Laws of Energy", "Rankine, Brayton & Heat Pump Cycles", "Heat Transfer & Thermal Storage", "System-Level Energy Efficiency"] },
      { core: "Electrical Power Systems", subtitle: "AC/DC Networks, Transformers, and Grid Frequency", pillars: ["Three-Phase AC & Power Flow", "Substations, Protection & Relays", "HVDC Long-Distance Transmission", "Inverter-Dominated Grid Stability"] },
      { core: "Solar Photovoltaics", subtitle: "Band Gaps, Silicon Cells, and Perovskite Tandems", pillars: ["Semiconductor Junction Physics", "Utility & Rooftop PV System Design", "Bifacial Tracking & Performance", "Perovskite-Silicon Tandem Frontiers"] },
      { core: "Wind & Hydro Engineering", subtitle: "Turbine Aerodynamics, Offshore Towers, and Pumped Hydro", pillars: ["Betz Limit & Blade Aerodynamics", "Onshore & Floating Offshore Wind", "Pumped Hydro & Gravity Storage", "Wind Resource Forecasting"] },
      { core: "Battery Electrochemistry & Storage", subtitle: "Lithium, Sodium, LFP, and Long-Duration Flow", pillars: ["Electrochemical Cells & Overpotential", "LFP, NMC & Silicon-Anode Engineering", "Battery Management & Thermal Safety", "Iron-Air, Flow & Multi-Day Storage"] },
      { core: "Geothermal & Baseload Clean Heat", subtitle: "Enhanced Geothermal Systems and Deep Drilling", pillars: ["Subsurface Heat & Reservoir Geology", "Closed-Loop & Enhanced Geothermal", "District Heating & Industrial Steam", "Supercritical Rock Frontiers"] },
      { core: "Power Electronics & Microgrids", subtitle: "Grid-Forming Inverters, EV V2G, and Resilience", pillars: ["SiC/GaN Switching Converters", "Grid-Forming vs. Grid-Following Control", "Islanded Microgrids & Virtual Power Plants", "Bidirectional EV-to-Grid Integration"] },
      { core: "Green Hydrogen & Clean Industry", subtitle: "Electrolyzers, Direct-Reduced Steel, and E-Fuels", pillars: ["PEM & Solid-Oxide Electrolysis", "Green Steel, Cement & Ammonia", "Hydrogen Storage & Pipeline Safety", "Sustainable Aviation & Maritime Fuels"] },
      { core: "Energy Markets & Grid Economics", subtitle: "Dispatch Curves, Capacity Markets, and Levelized Cost", pillars: ["LCOE, LCOS & Merit-Order Dispatch", "Wholesale Electricity & Ancillary Markets", "Interconnection Queues & Permitting", "Project Finance & Clean Infrastructure"] },
      { core: "Net-Zero Grid Planning", subtitle: "Capacity Expansion Models and Sector Coupling", pillars: ["Hourly Weather-Driven Grid Modeling", "Electrifying Transport & Buildings", "Data-Center Load & Clean Baseload", "Leading Energy Transition Teams"] },
    ],
  },
  {
    id: "career-semiconductor-architect",
    title: "Semiconductor & Silicon Architect",
    roleSubtitle: "Transistors, VLSI, Computer Architecture & AI Accelerators",
    domain: "Engineering & Energy",
    category: "Technology & Future",
    accentColor: "#4f46e5",
    palette: ["#1e1b4b", "#818cf8", "#eef2ff"],
    coverStyle: "bold-block",
    overview:
      "Learn how sand becomes supercomputers—spanning solid-state physics, CMOS logic, RISC-V/GPU architecture, EUV lithography, chiplets, and silicon photonics.",
    byline: "Narrata Silicon Curriculum",
    modules: [
      { core: "Solid-State & Transistor Physics", subtitle: "Band Structures, MOSFETs, and FinFET/GAA Scaling", pillars: ["Crystal Bands, Doping & Carriers", "PN Junctions & MOSFET Operation", "Short-Channel Effects & FinFETs", "Gate-All-Around Nanosheets & CFETs"] },
      { core: "Digital Logic & Hardware Languages", subtitle: "Boolean Gates, State Machines, and SystemVerilog", pillars: ["Combinational & Sequential Circuits", "Timing, Setup/Hold & Clock Domains", "RTL Design in SystemVerilog & Chisel", "FPGA Prototyping & Synthesis"] },
      { core: "Computer Architecture", subtitle: "Pipelines, Caches, Out-of-Order, and RISC-V", pillars: ["ISA Design & Pipelined Datapaths", "Cache Hierarchies & Coherence", "Branch Prediction & Superscalar Cores", "Domain-Specific Accelerators"] },
      { core: "GPU & AI Accelerator Design", subtitle: "Systolic Arrays, HBM, and Interconnect Fabrics", pillars: ["SIMT Execution & Tensor Cores", "Systolic Arrays & Dataflow Mapping", "High-Bandwidth Memory (HBM) Physics", "NVLink & Wafer-Scale Interconnects"] },
      { core: "VLSI Physical Design", subtitle: "Floorplanning, Place-and-Route, and Power Integrity", pillars: ["Standard Cells & Static Timing Analysis", "Clock Tree & IR-Drop Engineering", "Routing Congestion & Signal Integrity", "AI-Assisted EDA & Layout Optimization"] },
      { core: "Verification & Formal Hardware Proofs", subtitle: "UVM, Equivalence Checking, and Silicon Bring-Up", pillars: ["Simulation & Constrained-Random Tests", "Formal Property Verification", "Design-for-Test (DFT) & Scan Chains", "Post-Silicon Bring-Up & Debugging"] },
      { core: "Semiconductor Fabrication & EUV", subtitle: "Lithography, Etching, Deposition, and Yield", pillars: ["Wafer Growth & Cleanroom Metrology", "DUV & High-NA EUV Lithography", "Atomic Layer Deposition & Plasma Etch", "Defect Inspection & Yield Ramp"] },
      { core: "Advanced Packaging & Chiplets", subtitle: "2.5D Interposers, Hybrid Bonding, and UCIe", pillars: ["Flip-Chip & Organic Substrates", "Silicon Interposers & CoWoS", "3D Direct Copper Hybrid Bonding", "Thermal Cooling & Liquid Cold Plates"] },
      { core: "Silicon Photonics & Analog Front-Ends", subtitle: "Optical Waveguides, SerDes, and Mixed-Signal", pillars: ["CMOS Analog Amplifiers & ADCs", "High-Speed SerDes & Equalization", "Co-Packaged Optical Interconnects", "Photonic Matrix Computing"] },
      { core: "Semiconductor Economics & Strategy", subtitle: "Foundry Models, Supply Chains, and Roadmaps", pillars: ["Fab CapEx & Node Cost Curves", "Fabless, Foundry & IDM Ecosystems", "Global Supply-Chain Resilience", "Leading Tape-Out Engineering Programs"] },
    ],
  },
  {
    id: "career-data-scientist",
    title: "Data Scientist & Causal Analyst",
    roleSubtitle: "Statistics, Experimentation, Causal Inference & Decision Science",
    domain: "AI & Computing",
    category: "Science & Physics",
    accentColor: "#0891b2",
    palette: ["#0f172a", "#22d3ee", "#f0f9ff"],
    coverStyle: "minimal-editorial",
    overview:
      "Go beyond dashboards into rigorous statistics, A/B experimentation, causal graphs, forecasting, and executive decision science.",
    byline: "Narrata Data Curriculum",
    modules: [
      { core: "Probability & Statistical Thinking", subtitle: "Distributions, Sampling, and Uncertainty Quantification", pillars: ["Probability Laws & Expectations", "Confidence Intervals & Bootstrap", "Hypothesis Testing Without Pitfalls", "Non-Parametric & Robust Methods"] },
      { core: "Bayesian Data Analysis", subtitle: "Priors, Posteriors, Hierarchical Models, and MCMC", pillars: ["Bayes' Theorem in Practice", "Conjugate & Empirical Priors", "Hierarchical Multi-Level Modeling", "Hamiltonian Monte Carlo & Diagnostics"] },
      { core: "Causal Inference & Econometrics", subtitle: "DAGs, Instrumental Variables, and Difference-in-Differences", pillars: ["Confounding, Colliders & DAGs", "Propensity Scores & Matching", "Diff-in-Diff & Synthetic Controls", "Double Machine Learning & Uplift"] },
      { core: "Experimentation & A/B Testing", subtitle: "Power, Sequential Testing, and Network Interference", pillars: ["Experimental Design & Variance Reduction", "Sequential Testing & Always-Valid P-Values", "Cluster, Switchback & Marketplace Tests", "Long-Term Metric Surrogates"] },
      { core: "Predictive Modeling & Tabular ML", subtitle: "Regularization, Gradient Boosting, and Calibration", pillars: ["Linear & Generalized Linear Models", "Gradient Boosted Trees & Ensembles", "Probability Calibration & Imbalance", "Explainability (SHAP) & Fairness"] },
      { core: "Time-Series & Forecasting", subtitle: "Seasonality, State Space, and Probabilistic Intervals", pillars: ["Decomposition, ETS & ARIMA", "Hierarchical & Demand Forecasting", "Conformal Prediction Intervals", "Foundation Time-Series Models"] },
      { core: "SQL, Data Modeling & Pipelines", subtitle: "Dimensional Schemas, Lakehouses, and Data Quality", pillars: ["Analytical SQL & Window Functions", "Star Schemas & Semantic Layers", "Batch, Streaming & dbt Pipelines", "Data Contracts & Lineage"] },
      { core: "Information Visualization & Storytelling", subtitle: "Perception, Visual Hierarchy, and Clarity", pillars: ["Pre-Attentive Visual Encoding", "Designing Honest, Clutter-Free Charts", "Executive Memos & Narrative Arcs", "Interactive Decision Dashboards"] },
      { core: "Optimization & Operations Research", subtitle: "Linear Programming, Queues, and Resource Routing", pillars: ["Linear & Integer Optimization", "Network Flows & Routing Algorithms", "Queueing Theory & Simulation", "Pricing & Inventory Decisions"] },
      { core: "Decision Science Leadership", subtitle: "North-Star Metrics, Strategy, and Impact", pillars: ["Metric Trees & Counter-Metrics", "Diagnosing Sudden Metric Drops", "Partnering With Product & Finance", "Building High-Rigor Data Cultures"] },
    ],
  },
  {
    id: "career-distributed-systems",
    title: "Cloud & Distributed Systems Architect",
    roleSubtitle: "Consensus, Storage Engines, Reliability & Planetary Scale",
    domain: "AI & Computing",
    category: "Technology & Future",
    accentColor: "#2563eb",
    palette: ["#111827", "#3b82f6", "#f8fafc"],
    coverStyle: "ruled-ledger",
    overview:
      "Master how resilient global software works under partial failure—covering storage internals, replication, Raft/Paxos consensus, streaming, and SRE.",
    byline: "Narrata Systems Curriculum",
    modules: [
      { core: "Operating Systems & Concurrency", subtitle: "Threads, Async I/O, Memory, and Lock-Free Design", pillars: ["Virtual Memory & Page Caches", "Locks, Mutexes & Deadlock Avoidance", "Event Loops, epoll & io_uring", "Lock-Free & Wait-Free Data Structures"] },
      { core: "Storage Engines & Databases", subtitle: "B-Trees, LSM-Trees, WAL, and Columnar Formats", pillars: ["Disk, SSD & Page Layout Physics", "B-Trees vs. LSM-Trees & Compaction", "Write-Ahead Logs & Crash Recovery", "Columnar & Vector Indexing Engines"] },
      { core: "Transactions & Isolation", subtitle: "ACID, MVCC, Snapshot Isolation, and Serializability", pillars: ["Atomicity & Durability Mechanics", "MVCC & Read/Write Anomalies", "Two-Phase Locking vs. Optimistic Control", "Distributed Transactions & 2PC"] },
      { core: "Replication & Partitioning", subtitle: "Leader-Follower, Sharding, and Consistent Hashing", pillars: ["Single-Leader & Multi-Leader Sync", "Quorums, Vector Clocks & CRDTs", "Consistent Hashing & Hot-Key Splitting", "Global Geo-Distributed Tables"] },
      { core: "Consensus & Coordination", subtitle: "Raft, Paxos, Leases, and Clocks", pillars: ["Failure Models & FLP Impossibility", "Raft & Paxos Step by Step", "Logical Clocks, HLC & TrueTime", "Distributed Locks, Leases & Etcd"] },
      { core: "Event Streaming & Queues", subtitle: "Logs, Backpressure, and Exactly-Once Semantics", pillars: ["Message Brokers vs. Immutable Logs", "Consumer Groups & Partition Ordering", "Backpressure, Retries & Dead Letters", "Stateful Stream Processing"] },
      { core: "Networking, Proxies & Service Mesh", subtitle: "Load Balancing, gRPC, and Zero-Downtime Routing", pillars: ["L4/L7 Load Balancers & Anycast", "RPC, Protobuf & HTTP/3 Framing", "Circuit Breakers & Adaptive Retries", "Edge CDNs & Global Routing"] },
      { core: "Cloud Orchestration & Containers", subtitle: "Kubernetes Internals, Scheduling, and Serverless", pillars: ["Container Isolation & Image Layers", "Kubernetes Control Plane & Operators", "Autoscaling & Bin-Packing Economics", "MicroVMs & WebAssembly Sandboxes"] },
      { core: "Observability & Site Reliability", subtitle: "SLOs, Tracing, Chaos Engineering, and Post-Mortems", pillars: ["Structured Logs, Metrics & Traces", "Error Budgets & Tail-Latency Math", "Chaos Testing & Fault Injection", "Blameless Incident Command"] },
      { core: "System Design & Architecture Craft", subtitle: "Trade-Offs, Migrations, and Technical Leadership", pillars: ["Capacity Estimation & Bottlenecks", "Zero-Downtime Schema Migrations", "FinOps & Cost-Aware Architecture", "Writing Crisp RFCs & Design Docs"] },
    ],
  },
  {
    id: "career-neuroscientist",
    title: "Neuroscientist & BCI Researcher",
    roleSubtitle: "Neural Circuits, Cognition, Signal Decoding & Brain Interfaces",
    domain: "Medicine & Mind",
    category: "Biology & Nature",
    accentColor: "#7c3aed",
    palette: ["#1e1b4b", "#c084fc", "#f5f3ff"],
    coverStyle: "arch-frame",
    overview:
      "Journey from ion channels and synaptic plasticity to cortical computation, fMRI/EEG signal processing, and next-generation brain-computer interfaces.",
    byline: "Narrata Neuroscience Curriculum",
    modules: [
      { core: "Cellular Neurophysiology", subtitle: "Ion Channels, Action Potentials, and Synapses", pillars: ["Membrane Potential & Nernst Math", "Hodgkin-Huxley Action Potentials", "Chemical & Electrical Synapses", "Glia, Myelin & Metabolic Support"] },
      { core: "Systems Neuroanatomy", subtitle: "Cortex, Hippocampus, Basal Ganglia, and Cerebellum", pillars: ["Sensory Pathways & Thalamus", "Motor Cortex & Basal Ganglia Loops", "Hippocampus & Spatial Memory Maps", "Prefrontal Executive Networks"] },
      { core: "Synaptic Plasticity & Learning", subtitle: "LTP, Spike-Timing, and Memory Consolidation", pillars: ["Hebbian Learning & NMDA Receptors", "Homeostatic & Structural Plasticity", "Sleep Replay & Systems Consolidation", "Neuromodulators: Dopamine & Acetylcholine"] },
      { core: "Computational Neuroscience", subtitle: "Spiking Models, Attractors, and Predictive Coding", pillars: ["Integrate-and-Fire & Rate Models", "Population Coding & Tuning Curves", "Attractor Networks & Working Memory", "Predictive Processing & Active Inference"] },
      { core: "Neuroimaging & Recording", subtitle: "EEG, MEG, fMRI, Calcium Imaging, and Neuropixels", pillars: ["EEG/MEG Physics & Source Localization", "BOLD fMRI & Functional Connectivity", "Two-Photon & Optogenetic Tools", "High-Density Neuropixels Probes"] },
      { core: "Neural Signal Processing", subtitle: "Spike Sorting, Spectral Power, and Latent Manifolds", pillars: ["Filtering, Wavelets & Oscillations", "Spike Sorting & Drift Correction", "Dimensionality Reduction & Neural Manifolds", "Real-Time Closed-Loop Signal Pipelines"] },
      { core: "Brain-Computer Interfaces", subtitle: "Motor Decoding, Speech Prosthetics, and Biocompatibility", pillars: ["Non-Invasive vs. Intracortical Arrays", "Kalman & Deep Decoders for Movement", "Speech & Handwriting Neural Prosthetics", "Biocompatible Electrodes & Wireless Links"] },
      { core: "Sensory Restoration & Neuromodulation", subtitle: "Cochlear, Retinal, and Deep Brain Stimulation", pillars: ["Cochlear & Auditory Implants", "Retinal & Cortical Visual Prostheses", "Adaptive Deep Brain Stimulation", "Focused Ultrasound & TMS Frontiers"] },
      { core: "Neurological & Psychiatric Circuits", subtitle: "Epilepsy, Parkinson's, Alzheimer's, and Depression", pillars: ["Circuit Dysfunction in Movement Disorders", "Neurodegeneration & Proteostasis", "Epilepsy Seizure Prediction", "Circuit-Targeted Psychiatric Therapies"] },
      { core: "Neuroethics & Consciousness", subtitle: "Cognitive Liberty, Privacy, and Theories of Mind", pillars: ["Global Workspace & Integrated Information", "Neural Data Privacy & Neurorights", "Clinical Trial Design for Neurotech", "Leading Interdisciplinary Brain Labs"] },
    ],
  },
  {
    id: "career-historian-strategist",
    title: "Historian & Geopolitical Strategist",
    roleSubtitle: "Archival Craft, Comparative Empires, Trade & Global Affairs",
    domain: "History, Law & Strategy",
    category: "History & Civilizations",
    accentColor: "#b45309",
    palette: ["#451a03", "#fbbf24", "#fffbeb"],
    coverStyle: "classic-band",
    overview:
      "Train the analytical eye of a master historian and strategist—combining primary-source rigor, economic history, maritime geography, and modern diplomatic analysis.",
    byline: "Narrata History Curriculum",
    modules: [
      { core: "Historiography & Archival Methods", subtitle: "Primary Sources, Bias Detection, and Counterfactuals", pillars: ["Evaluating Primary & Material Evidence", "Oral History, Maps & Cliometrics", "Avoiding Presentism & Teleology", "Writing Compelling Historical Narrative"] },
      { core: "Ancient Mediterranean & Near East", subtitle: "Mesopotamia, Greece, Persia, and Rome", pillars: ["Early River States & Law Codes", "Greek Civic Models & Persian Satrapies", "Roman Republic to Imperial Crisis", "Late Antiquity & Cultural Transitions"] },
      { core: "Eurasian & Asian Civilizations", subtitle: "China, India, Steppe Empires, and the Silk Roads", pillars: ["Chinese Dynastic Governance", "Indian Ocean & Subcontinental Polities", "Islamic Golden Age & Scholarship", "Steppe Networks & Cross-Eurasian Trade"] },
      { core: "Early Modern Global Convergence", subtitle: "Printing, Maritime Empires, and Columbian Exchange", pillars: ["Ocean Navigation & Cartography", "Silver, Spices & Global Trade Circuits", "Reformation, Print & Scientific Societies", "Rise of Fiscal-Military States"] },
      { core: "Industrialization & Modernity", subtitle: "Energy Transitions, Railways, and Nation-States", pillars: ["Coal, Steam & Global Divergence", "19th-Century Revolutions & Constitutions", "Telegraphs, Rail & Imperial Rivalries", "Urbanization & Mass Politics"] },
      { core: "Twentieth-Century Geopolitics", subtitle: "World Wars, Cold War Deterrence, and Decolonization", pillars: ["Diplomatic Breakdowns of 1914–1945", "Nuclear Deterrence & Alliance Systems", "Decolonization & Non-Aligned States", "Bretton Woods & Postwar Trade Order"] },
      { core: "Economic & Resource History", subtitle: "Money, Energy, Demographics, and Institutions", pillars: ["History of Credit & Sovereign Debt", "Oil, Grain & Strategic Chokepoints", "Demographic Waves Across Centuries", "Why Institutions Rise and Ossify"] },
      { core: "Maritime & Geographic Strategy", subtitle: "Straits, Sea Lanes, Heartland, and Corridors", pillars: ["Chokepoints: Suez, Malacca & Hormuz", "Naval Power & Merchant Fleets", "Overland Rail, Pipelines & Subsea Cables", "Arctic & Orbital Geopolitics"] },
      { core: "Diplomacy, Treaties & Intelligence", subtitle: "Crisis De-Escalation, Track-II Talks, and Analysis", pillars: ["Anatomy of Historic Peace Treaties", "Intelligence Analysis & Cognitive Traps", "Sanctions, Trade & Economic Statecraft", "Managing Great-Power Competition"] },
      { core: "Applied History for Modern Leaders", subtitle: "Using Historical Analogies Without Misusing Them", pillars: ["Comparing Historical Analogies Rigorously", "Technology Revolutions & Social Order", "Scenario Writing for 2030–2050", "Briefing Policymakers & Executives"] },
    ],
  },
  {
    id: "career-tech-policy-lawyer",
    title: "Constitutional & Tech Policy Lawyer",
    roleSubtitle: "Legal Reasoning, Governance, IP & AI Regulation",
    domain: "History, Law & Strategy",
    category: "Strategy & Power",
    accentColor: "#991b1b",
    palette: ["#450a0a", "#fca5a5", "#fef2f2"],
    coverStyle: "ruled-ledger",
    overview:
      "Develop crisp legal reasoning across contracts, constitutional frameworks, intellectual property, antitrust, data privacy, and frontier AI governance.",
    byline: "Narrata Law Curriculum",
    modules: [
      { core: "Legal Reasoning & Statutory Craft", subtitle: "Precedent, Interpretation, and Analytical Writing", pillars: ["IRAC, Case Briefs & Analogical Logic", "Common Law vs. Civil Law Traditions", "Statutory & Textual Interpretation", "Persuasive Legal Writing & Oral Advocacy"] },
      { core: "Constitutional Architecture", subtitle: "Separation of Powers, Rights, and Judicial Review", pillars: ["Checks, Balances & Federalism", "Free Speech, Press & Digital Platforms", "Due Process & Equal Protection", "Comparative Constitutional Systems"] },
      { core: "Contracts & Commercial Deals", subtitle: "Offer, Consideration, Risk Allocation, and Remedies", pillars: ["Contract Formation & Interpretation", "Warranties, Indemnities & Liability Caps", "Software Licensing & SaaS Agreements", "Dispute Resolution & Arbitration"] },
      { core: "Intellectual Property & Innovation", subtitle: "Copyright, Patents, Trade Secrets, and Open Source", pillars: ["Copyright, Fair Use & Creative Works", "Patentability & Technical Claims", "Trade Secrets & Employee Mobility", "Open-Source Licenses & AI Training Law"] },
      { core: "Data Privacy & Digital Rights", subtitle: "GDPR, Consent, Cross-Border Flows, and Surveillance", pillars: ["Global Privacy Principles & Rights", "Cross-Border Data Transfers", "Biometrics, Health & Neurodata Law", "Incident Notification & Regulatory Audits"] },
      { core: "Antitrust & Competition Policy", subtitle: "Market Power, Platforms, and Merger Review", pillars: ["Consumer Welfare & Market Definition", "Network Effects & Digital Gatekeepers", "Vertical Integration & Bundling", "Global Merger Enforcement"] },
      { core: "AI Governance & Liability", subtitle: "Safety Standards, Accountability, and Global Treaties", pillars: ["Risk-Based AI Regulation Frameworks", "Product Liability for Autonomous Systems", "Compute Governance & Eval Audits", "International AI Standards & Accords"] },
      { core: "Corporate Governance & Securities", subtitle: "Fiduciary Duties, Boards, and Venture Financing", pillars: ["Entity Structures & Fiduciary Duty", "Venture Term Sheets & Cap Tables", "Disclosure, Fraud & Compliance", "Crisis Governance & Whistleblowers"] },
      { core: "International Law & Treaties", subtitle: "Sovereignty, Trade Tribunals, and Cyber Norms", pillars: ["Customary Law & Treaty Mechanics", "WTO, Tariffs & Export Controls", "Space, Maritime & Cyber Law Norms", "Human Rights & Global Courts"] },
      { core: "Negotiation & Policy Leadership", subtitle: "Coalition Drafting, Ethics, and Public Strategy", pillars: ["Multi-Stakeholder Policy Drafting", "Ethical Advocacy & Conflicts of Interest", "Regulatory Strategy for Builders", "Leading Legal & Policy Teams"] },
    ],
  },
  {
    id: "career-product-designer",
    title: "Product Designer & HCI Lead",
    roleSubtitle: "Visual Systems, Typography, UX Research & Spatial Interfaces",
    domain: "Design & Craft",
    category: "Art, Design & Music",
    accentColor: "#e11d48",
    palette: ["#312e81", "#fb7185", "#f8fafc"],
    coverStyle: "minimal-editorial",
    overview:
      "Master visual hierarchy, typography, human factors, qualitative research, design systems, motion craft, and designing calm AI-native interfaces.",
    byline: "Narrata Design Curriculum",
    modules: [
      { core: "Visual Hierarchy & Composition", subtitle: "Grids, Proportion, Contrast, and Negative Space", pillars: ["Gestalt Perception & Grouping", "Modular Grids & Editorial Rhythm", "Color Systems & Accessible Contrast", "Iconography & Visual Cohesion"] },
      { core: "Typography & Reading Craft", subtitle: "Letterforms, Scale, Measure, and Multilingual Type", pillars: ["Typeface Anatomy & Pairing", "Modular Scales & Vertical Rhythm", "Long-Form Screen Readability", "Variable Fonts & Responsive Type"] },
      { core: "Human-Computer Interaction", subtitle: "Mental Models, Affordances, and Cognitive Load", pillars: ["Signifiers, Feedback & Mapping", "Fitts's Law & Hick's Law in Practice", "Error Prevention & Recovery Flows", "Designing for Distracted Real Humans"] },
      { core: "User Research & Synthesis", subtitle: "Interviews, Usability Testing, and Field Observation", pillars: ["Unbiased Interviewing & Listening", "Usability Testing & Task Protocols", "Jobs-to-Be-Done & Journey Maps", "Triangulating Qualitative & Quantitative Data"] },
      { core: "Interaction & Motion Design", subtitle: "Micro-Interactions, State Transitions, and Tactility", pillars: ["State Machines & Edge-Case UI", "Physics-Based Springs & Easing", "Gestures, Touch & Tablet Ergonomics", "Audio & Haptic Feedback Craft"] },
      { core: "Design Systems & Tokens", subtitle: "Component APIs, Themes, and Cross-Platform Scale", pillars: ["Semantic Design Tokens & Theming", "Composable Component Architecture", "Documentation & Adoption Culture", "Bridging Figma to Production Code"] },
      { core: "Accessibility & Inclusive Design", subtitle: "WCAG, Screen Readers, Motor & Cognitive Care", pillars: ["Keyboard Focus & Semantic ARIA", "Colorblind, Low-Vision & Dynamic Type", "Neurodivergent & Calm UX Patterns", "Global Localization & RTL Layouts"] },
      { core: "Information Architecture", subtitle: "Navigation, Search, Taxonomy, and Complex Tools", pillars: ["Mental Models & Card Sorting", "Progressive Disclosure for Power Apps", "Search, Filtering & Faceted Discovery", "Data-Dense Dashboards Made Calm"] },
      { core: "Designing AI-Native Experiences", subtitle: "Trust Calibration, Mixed-Initiative, and Generative UI", pillars: ["Beyond Chatboxes: Structured AI UI", "Citations, Uncertainty & Human Override", "Prompt Kits & Controllable Workflows", "Evaluating AI UX Quality"] },
      { core: "Design Leadership & Craft Culture", subtitle: "Critique, Product Strategy, and Taste", pillars: ["Running High-Signal Design Critiques", "Partnering With PMs & Engineers", "Prototyping to Align Executives", "Cultivating Enduring Product Taste"] },
    ],
  },
  {
    id: "career-economist-policy",
    title: "Economist & Public Policy Analyst",
    roleSubtitle: "Micro, Macro, Trade, Urban Growth & Institutional Design",
    domain: "History, Law & Strategy",
    category: "Economics & Wealth",
    accentColor: "#047857",
    palette: ["#065f46", "#fde047", "#ecfdf5"],
    coverStyle: "classic-band",
    overview:
      "Build fluency in price theory, macro cycles, econometrics, industrial policy, housing, and global development economics.",
    byline: "Narrata Economics Curriculum",
    modules: [
      { core: "Microeconomic Foundations", subtitle: "Choice, Scarcity, Elasticity, and Market Equilibrium", pillars: ["Consumer Choice & Opportunity Cost", "Production, Costs & Marginal Thinking", "Supply, Demand & Welfare Analysis", "Market Failures & Externalities"] },
      { core: "Game Theory & Mechanism Design", subtitle: "Strategic Incentives, Auctions, and Matching Markets", pillars: ["Nash Equilibrium & Credible Threats", "Signaling, Screening & Moral Hazard", "Auction Theory & Spectrum Markets", "Matching Markets & Public Allocation"] },
      { core: "Macroeconomics & Growth", subtitle: "GDP, Productivity, Savings, and Solow/Romer Models", pillars: ["National Accounts & Productivity", "Capital, Innovation & Endogenous Growth", "Business Cycles & Aggregate Demand", "Demographics & Long-Run Prosperity"] },
      { core: "Monetary & Fiscal Policy", subtitle: "Central Banks, Inflation Targeting, and Sovereign Debt", pillars: ["Money Creation & Banking Systems", "Interest Rates & Transmission Channels", "Fiscal Multipliers & Debt Sustainability", "Navigating Stagflation & Deflation"] },
      { core: "Applied Econometrics", subtitle: "Regression, Identification, and Policy Evaluation", pillars: ["OLS, Bias & Standard Errors", "Panel Data & Fixed Effects", "Natural Experiments & RDD", "Evaluating Public Programs Rigorously"] },
      { core: "International Trade & Finance", subtitle: "Comparative Advantage, Tariffs, and Currency Regimes", pillars: ["Trade Models & Global Value Chains", "Exchange Rates & Balance of Payments", "Industrial Policy & Strategic Sectors", "Emerging Market Debt Crises"] },
      { core: "Labor, Education & Automation", subtitle: "Human Capital, Wages, and AI Productivity Shifts", pillars: ["Labor Supply, Demand & Skill Premia", "Minimum Wages, Unions & Mobility", "Education Returns & Workforce Retraining", "AI Task Augmentation vs. Displacement"] },
      { core: "Urban & Housing Economics", subtitle: "Agglomeration, Transit, Zoning, and Land Value", pillars: ["Why Cities Multiply Innovation", "Housing Supply, Zoning & Affordability", "Transit Infrastructure & Congestion Pricing", "Municipal Finance & Resilient Cities"] },
      { core: "Development & Global Poverty", subtitle: "Institutions, Randomized Trials, and Infrastructure", pillars: ["Inclusive vs. Extractive Institutions", "Health, Credit & Micro-Interventions", "Energy, Roads & Agricultural Productivity", "Sovereign Capacity & Governance"] },
      { core: "Climate & Behavioral Policy", subtitle: "Carbon Pricing, Innovation Subsidies, and Nudges", pillars: ["Pigouvian Taxes vs. Cap-and-Trade", "Green Industrial Policy & Learning Curves", "Behavioral Economics in Public Policy", "Communicating Economics Clearly"] },
    ],
  },
  {
    id: "career-astrophysicist",
    title: "Astrophysicist & Planetary Scientist",
    roleSubtitle: "Stars, Galaxies, Exoplanets, Cosmology & Space Telescopes",
    domain: "Physics & Math",
    category: "Science & Physics",
    accentColor: "#1d4ed8",
    palette: ["#0c192c", "#818cf8", "#eef2ff"],
    coverStyle: "arch-frame",
    overview:
      "Explore the universe quantitatively—from radiative transfer and stellar nuclear furnaces to black holes, exoplanet spectroscopy, and observational cosmology.",
    byline: "Narrata Astrophysics Curriculum",
    modules: [
      { core: "Observational Astronomy & Optics", subtitle: "Telescopes, Detectors, Spectroscopy, and Interferometry", pillars: ["Magnitudes, Parallax & Sky Coordinates", "Adaptive Optics & Space Telescopes", "Spectroscopy & Doppler Shifts", "Radio & Submillimeter Interferometry"] },
      { core: "Radiative Processes", subtitle: "Blackbody Emission, Synchrotron, and Line Transfer", pillars: ["Photons, Opacity & Radiative Transfer", "Thermal Bremsstrahlung & Synchrotron", "Atomic & Molecular Spectral Lines", "Dust Extinction & Infrared Skies"] },
      { core: "Stellar Structure & Evolution", subtitle: "Hydrostatic Balance, Fusion, and Hertzsprung-Russell", pillars: ["Hydrostatic Equilibrium & Polytropes", "Proton-Proton, CNO & Helium Burning", "Red Giants, Supernovae & Nucleosynthesis", "Binary Stars & Accretion Disks"] },
      { core: "Compact Objects & High-Energy", subtitle: "White Dwarfs, Neutron Stars, Pulsars, and Black Holes", pillars: ["Degeneracy Pressure & Chandrasekhar Limit", "Pulsars, Magnetars & Neutron Matter", "Black Hole Spacetimes & Event Horizons", "Jets, Quasars & Gamma-Ray Bursts"] },
      { core: "Galaxies & Dark Matter", subtitle: "Rotation Curves, Mergers, and Active Galactic Nuclei", pillars: ["Milky Way Structure & Star Formation", "Spiral & Elliptical Galaxy Dynamics", "Dark Matter Halos & Lensing", "Supermassive Black Hole Co-Evolution"] },
      { core: "Physical Cosmology", subtitle: "Expansion, CMB Anisotropies, and Cosmic Web", pillars: ["Friedmann Equations & Redshift", "Big Bang Nucleosynthesis & Recombination", "Cosmic Microwave Background Physics", "Inflation, Dark Energy & Large-Scale Structure"] },
      { core: "Exoplanets & Planet Formation", subtitle: "Protoplanetary Disks, Transits, and Atmospheres", pillars: ["Disk Accretion & Core Instability", "Transit & Radial Velocity Detection", "Atmospheric Transmission Spectroscopy", "Super-Earths, Hot Jupiters & Habitability"] },
      { core: "Planetary Geology & Solar System", subtitle: "Terrestrial Worlds, Gas Giants, and Icy Moons", pillars: ["Planetary Interiors & Magnetic Dynamos", "Atmospheres of Venus, Mars & Titan", "Giant Planet Rings & Magnetospheres", "Asteroids, Comets & Sample Return"] },
      { core: "Multi-Messenger Astrophysics", subtitle: "Gravitational Waves, Neutrinos, and Cosmic Rays", pillars: ["LIGO & Binary Inspiral Waveforms", "Kilonovae & Heavy Element Forging", "Astrophysical Neutrino Telescopes", "Ultra-High-Energy Cosmic Rays"] },
      { core: "Astrostatistics & Survey Science", subtitle: "Big Sky Surveys, AI Classification, and Discovery", pillars: ["Bayesian Inference in Astronomy", "Time-Domain Transients & Rubin Survey", "ML for Galaxy & Exoplanet Pipelines", "Designing Future Space Observatories"] },
    ],
  },
  {
    id: "career-climate-scientist",
    title: "Climate Scientist & Earth Systems Modeler",
    roleSubtitle: "Atmospheric Physics, Oceans, Carbon Cycles & Earth Modeling",
    domain: "Physics & Math",
    category: "Biology & Nature",
    accentColor: "#059669",
    palette: ["#14532d", "#5eead4", "#f0fdfa"],
    coverStyle: "minimal-editorial",
    overview:
      "Understand Earth's coupled climate machine—radiative balance, ocean currents, ice sheets, paleoclimate archives, numerical models, and adaptation science.",
    byline: "Narrata Earth Science Curriculum",
    modules: [
      { core: "Planetary Radiative Balance", subtitle: "Greenhouse Physics, Albedo, and Feedback Loops", pillars: ["Solar Irradiance & Energy Budgets", "Infrared Absorption & Greenhouse Gases", "Water Vapor, Cloud & Ice-Albedo Feedbacks", "Climate Sensitivity Math"] },
      { core: "Atmospheric Dynamics", subtitle: "Coriolis Force, Jet Streams, Monsoons, and Storms", pillars: ["Geostrophic Balance & Pressure Gradients", "Hadley Cells & Mid-Latitude Jets", "Monsoons & Tropical Cyclones", "Extreme Heatwaves & Blocking Patterns"] },
      { core: "Physical Oceanography", subtitle: "Gyres, Thermohaline Circulation, and ENSO", pillars: ["Wind-Driven Gyres & Upwelling", "Deep Overturning & Heat Uptake", "El Nino-Southern Oscillation Physics", "Sea-Level Rise & Thermal Expansion"] },
      { core: "Cryosphere & Ice Sheets", subtitle: "Glaciers, Permafrost, and Sea-Ice Dynamics", pillars: ["Snow Albedo & Glacier Mass Balance", "Greenland & Antarctic Ice-Sheet Flow", "Arctic Sea Ice & Polar Amplification", "Permafrost Carbon Feedbacks"] },
      { core: "Biogeochemical Carbon Cycles", subtitle: "Forests, Soils, Ocean Chemistry, and Methane", pillars: ["Fast vs. Geological Carbon Reservoirs", "Ocean Acidification & Biological Pump", "Terrestrial Sinks & Wildfire Dynamics", "Methane & Nitrous Oxide Budgets"] },
      { core: "Paleoclimate Archives", subtitle: "Ice Cores, Tree Rings, and Deep-Time Climate", pillars: ["Isotope Proxies & Ice-Core Bubbles", "Milankovitch Cycles & Ice Ages", "Abrupt Climate Shifts in Earth History", "Lessons From Past Warm Periods"] },
      { core: "Earth System & AI Modeling", subtitle: "GCMs, Parameterizations, and Neural Emulators", pillars: ["Discretizing Fluid Equations on Spheres", "Cloud & Convection Parameterizations", "Ensemble Projections & Uncertainty", "AI Weather & Climate Emulators"] },
      { core: "Remote Sensing & Earth Observation", subtitle: "Satellites, Radar, and Global Monitoring", pillars: ["Passive & Active Satellite Sensors", "Tracking Deforestation & Methane Plumes", "Gravity Satellites & Ice-Mass Loss", "Assimilating Global Sensor Networks"] },
      { core: "Impacts, Attribution & Adaptation", subtitle: "Water Security, Agriculture, and Resilient Cities", pillars: ["Extreme Event Attribution Science", "Hydrology, Droughts & Flood Risk", "Crop Yields & Heat Stress Adaptation", "Coastal Defense & Urban Cooling"] },
      { core: "Mitigation Pathways & Communication", subtitle: "Carbon Removal, Pathways, and Clear Science", pillars: ["Integrated Assessment & Emissions Math", "Natural & Engineered Carbon Drawdown", "Solar Radiation Management Risks", "Communicating Climate Science Clearly"] },
    ],
  },
  {
    id: "career-pure-mathematician",
    title: "Pure Mathematician",
    roleSubtitle: "Real Analysis, Algebra, Topology, PDEs & Formal Proofs",
    domain: "Physics & Math",
    category: "Science & Physics",
    accentColor: "#4338ca",
    palette: ["#0f172a", "#a78bfa", "#f8fafc"],
    coverStyle: "ruled-ledger",
    overview:
      "A proof-first mathematical odyssey inspired by Baby Rudin and modern research—from logic and real analysis to Galois theory, manifolds, number theory, and Lean 4.",
    byline: "Narrata Mathematics Curriculum",
    modules: [
      { core: "Logic, Sets & Proof Craft", subtitle: "Quantifiers, Induction, Cardinality, and Equivalence", pillars: ["Propositional & Predicate Logic", "Direct, Contradiction & Induction Proofs", "Relations, Functions & Cardinality", "Axiomatic Set Theory & Zorn's Lemma"] },
      { core: "Real Analysis (Rudin Track)", subtitle: "Metric Spaces, Sequences, Compactness, and Convergence", pillars: ["Dedekind Cuts & Completeness", "Metric Topology & Compactness", "Uniform Continuity & Differentiation", "Uniform Convergence & Stone-Weierstrass"] },
      { core: "Linear & Multilinear Algebra", subtitle: "Vector Spaces, Canonical Forms, and Tensors", pillars: ["Abstract Vector Spaces & Duals", "Eigenvalues, Jordan & Spectral Forms", "Bilinear Forms & Inner Products", "Tensors, Exterior Algebra & Wedge Products"] },
      { core: "Abstract Algebra & Galois Theory", subtitle: "Groups, Rings, Modules, and Field Extensions", pillars: ["Groups, Sylow Theorems & Actions", "Rings, Ideals & Unique Factorization", "Modules Over PIDs", "Galois Theory & Solvability"] },
      { core: "Complex Analysis", subtitle: "Holomorphic Functions, Residues, and Analytic Continuation", pillars: ["Cauchy-Riemann & Conformal Maps", "Cauchy Integral Formula & Laurent Series", "Residue Calculus & Argument Principle", "Riemann Mapping & Modular Functions"] },
      { core: "Topology & Algebraic Invariants", subtitle: "Continuity, Homotopy, Fundamental Groups, and Homology", pillars: ["Topological Spaces & Separation Axioms", "Connectedness, Compactness & Tychonoff", "Fundamental Group & Covering Spaces", "Singular Homology & Cohomology"] },
      { core: "Measure Theory & Functional Analysis", subtitle: "Lebesgue Integration, Banach, and Hilbert Spaces", pillars: ["Sigma-Algebras & Lebesgue Measure", "Dominated Convergence & Lp Spaces", "Banach Spaces, Hahn-Banach & Duality", "Hilbert Spaces & Spectral Operators"] },
      { core: "Differential Geometry & PDEs", subtitle: "Manifolds, Curvature, Sobolev Spaces, and Regularity", pillars: ["Smooth Manifolds & Differential Forms", "Riemannian Curvature & Geodesics", "Elliptic, Parabolic & Hyperbolic PDEs", "Sobolev Spaces & Weak Solutions"] },
      { core: "Number Theory & Arithmetic Geometry", subtitle: "Primes, Zeta Functions, and Elliptic Curves", pillars: ["Congruences, Reciprocity & Primes", "Algebraic Number Fields & Ideals", "Dirichlet Series & Riemann Zeta", "Elliptic Curves & Modular Forms"] },
      { core: "Formal Verification & AI Math", subtitle: "Type Theory, Lean 4, and Machine-Assisted Discovery", pillars: ["Dependent Type Theory Basics", "Formalizing Proofs in Lean 4", "Automated Reasoning & Conjecture Search", "Open Millennium & Frontier Problems"] },
    ],
  },
  {
    id: "career-investigative-journalist",
    title: "Investigative Journalist & Storyteller",
    roleSubtitle: "Source Verification, Data Reporting, Narrative Craft & Ethics",
    domain: "History, Law & Strategy",
    category: "Classic & Literary Fiction",
    accentColor: "#b91c1c",
    palette: ["#292524", "#f87171", "#fafaf9"],
    coverStyle: "spine-accent",
    overview:
      "Master truth-seeking reporting, public-records research, data journalism, open-source verification, and unforgettable long-form nonfiction storytelling.",
    byline: "Narrata Journalism Curriculum",
    modules: [
      { core: "Reporting & Verification Craft", subtitle: "Primary Evidence, Corroboration, and Fact-Checking", pillars: ["The Discipline of Verification", "Primary Documents vs. Rumors", "Cross-Checking Claims & Timelines", "Line-by-Line Fact-Checking Protocols"] },
      { core: "Interviewing & Human Sources", subtitle: "Empathy, Preparation, and Difficult Conversations", pillars: ["Preparing High-Yield Question Maps", "Active Listening & Silence in Interviews", "Protecting Whistleblowers & Ethics", "Accountability Interviews Under Pressure"] },
      { core: "Public Records & Follow the Money", subtitle: "FOIA, Corporate Registries, and Financial Trails", pillars: ["Filing Effective Public Records Requests", "Reading Court Dockets & Audits", "Corporate Filings, Tax Forms & Shell Trails", "Campaign Finance & Lobbying Data"] },
      { core: "Data & Computational Journalism", subtitle: "Cleaning Datasets, Statistical Skepticism, and Maps", pillars: ["Scraping & Cleaning Messy Public Data", "Spotting Misleading Percentages & Charts", "Spatial Mapping & Satellite Imagery", "Reproducible Data Stories"] },
      { core: "OSINT & Digital Verification", subtitle: "Geolocation, Chronolocation, and Synthetic Media", pillars: ["Verifying Eyewitness Photos & Video", "Satellite & Shadow Geolocation", "Detecting Deepfakes & Disinformation", "Archiving Ephemeral Web Evidence"] },
      { core: "Long-Form Narrative Architecture", subtitle: "Scenes, Character, Pacing, and Structural Arcs", pillars: ["Finding the Human Spine of a Complex Issue", "Scene-by-Scene Reconstruction", "Balancing Data With Narrative Momentum", "Endings That Resonate Without Preaching"] },
      { core: "Sentence Craft & Editing", subtitle: "Clarity, Rhythm, Active Verbs, and Cutting Clutter", pillars: ["Writing Clean, Concrete Prose", "Cutting Jargon & Bureaucratic Fog", "Self-Editing & Structural Revision", "Collaborating With Sharp Editors"] },
      { core: "Audio, Video & Documentary Craft", subtitle: "Scripting for the Ear, Soundscapes, and Visual Arcs", pillars: ["Writing Conversational Audio Scripts", "Ambient Sound & Documentary Pacing", "Visual Storytelling & Archival Footage", "Multi-Platform Explanatory Formats"] },
      { core: "Media Law & Journalistic Ethics", subtitle: "Libel Defense, Fair Comment, and Independence", pillars: ["Defamation, Privacy & Fair Report", "Conflicts of Interest & Transparency", "Right of Reply & No-Surprise Rules", "Safety & Digital Security for Reporters"] },
      { core: "Modern Media & Independent Publishing", subtitle: "Newsletters, Audience Trust, and Sustainable Impact", pillars: ["Building Direct Reader Trust", "Collaborative Cross-Border Investigations", "AI Tools for Research Without Shortcuts", "Measuring Real-World Civic Impact"] },
    ],
  },
  {
    id: "career-longevity-researcher",
    title: "Biomedical & Longevity Researcher",
    roleSubtitle: "Aging Biology, Biomarkers, Clinical Trials & Healthspan",
    domain: "Medicine & Mind",
    category: "Health & Longevity",
    accentColor: "#0f766e",
    palette: ["#1e1b4b", "#2dd4bf", "#f0fdfa"],
    coverStyle: "minimal-editorial",
    overview:
      "A science-first roadmap through the hallmarks of aging, cellular senescence, metabolic physiology, clinical trial rigor, and translational therapeutics.",
    byline: "Narrata Longevity Curriculum",
    modules: [
      { core: "Hallmarks of Aging Biology", subtitle: "Genomic Stability, Telomeres, and Proteostasis", pillars: ["DNA Damage & Repair Fidelity", "Telomere Dynamics & Stem Cell Exhaustion", "Autophagy, Chaperones & Proteostasis", "Mitochondrial Biogenesis & Decline"] },
      { core: "Cellular Senescence & Inflammaging", subtitle: "SASP, Immune Clearance, and Tissue Renewal", pillars: ["Senescent Cell Fate & Pathways", "Chronic Low-Grade Inflammation", "Immune Surveillance & Thymic Aging", "Senolytics & Senomorphics"] },
      { core: "Nutrient Sensing & Metabolism", subtitle: "mTOR, AMPK, Sirtuins, and Insulin Sensitivity", pillars: ["Insulin/IGF-1 Signaling Pathways", "mTOR, Growth vs. Cellular Repair", "NAD+, Sirtuins & Redox Balance", "Caloric & Circadian Restriction Biology"] },
      { core: "Epigenetic Clocks & Reprogramming", subtitle: "DNA Methylation, Biological Age, and Partial Reset", pillars: ["Methylation Landscapes Across Life", "First, Second & Pace-of-Aging Clocks", "Yamanaka Factors & Safe Reprogramming", "Tissue-Specific Epigenetic Repair"] },
      { core: "Cardiovascular & Vascular Aging", subtitle: "Endothelium, Arterial Stiffness, and Lipid Biology", pillars: ["ApoB, Lipoproteins & Plaque Genesis", "Endothelial Nitric Oxide & Blood Pressure", "Microvascular Health & Organ Perfusion", "Early Preventive Cardiology"] },
      { core: "Brain & Cognitive Healthspan", subtitle: "Glymphatics, Vascular Reserve, and Neuroprotection", pillars: ["Sleep Architecture & Brain Clearance", "Neuroinflammation & Synaptic Reserve", "Exercise, BDNF & Cognitive Agility", "Preventing Neurodegeneration Early"] },
      { core: "Musculoskeletal & Metabolic Armor", subtitle: "Sarcopenia, Bone Density, and Mitochondrial Fitness", pillars: ["Muscle Protein Synthesis Across Decades", "VO2 Max, Zone 2 & Longevity Curves", "Bone Remodeling & Fracture Prevention", "Tendon, Joint & Fascia Longevity"] },
      { core: "Biomarkers & Precision Diagnostics", subtitle: "Multi-Omics, Imaging, and Longitudinal Tracking", pillars: ["Core Blood Panels & Optimal Ranges", "Continuous Glucose & Wearable Signals", "Whole-Body MRI & Calcium Scoring", "Proteomic & Metabolomic Risk Maps"] },
      { core: "Translational Trials & Pharmacology", subtitle: "Endpoints, Safety, and Separating Hype From Proof", pillars: ["Animal Models vs. Human Translation", "Designing Aging Clinical Trials", "Repurposed Candidates & Evidence Review", "Evaluating Supplement Claims Critically"] },
      { core: "Applied Healthspan Systems", subtitle: "Habit Design, Social Connection, and Clinical Practice", pillars: ["Sleep, Light & Circadian Protocols", "Sustainable Nutrition & Microbiome Care", "Purpose, Community & Stress Buffering", "Building Evidence-Based Longevity Clinics"] },
    ],
  },
  {
    id: "career-culinary-scientist",
    title: "Executive Chef & Culinary Scientist",
    roleSubtitle: "Flavor Chemistry, Fermentation, Technique & Kitchen Leadership",
    domain: "Design & Craft",
    category: "Cooking & Craft",
    accentColor: "#c2410c",
    palette: ["#7c2d12", "#fde047", "#fff7ed"],
    coverStyle: "classic-band",
    overview:
      "Elevate home or professional cooking through sensory science, heat transfer, sauces, fermentation, breadcraft, global traditions, and calm kitchen systems.",
    byline: "Narrata Culinary Curriculum",
    modules: [
      { core: "Sensory Science & Flavor Balance", subtitle: "Salt, Acid, Fat, Heat, Umami, and Aroma", pillars: ["Taste Receptors & Retronasal Aroma", "Salting Early, Osmosis & Seasoning", "Acid, Bitterness & Sweetness Balance", "Umami Synergy & Flavor Pairing"] },
      { core: "Thermal Physics in the Kitchen", subtitle: "Maillard Browning, Caramelization, and Precision Heat", pillars: ["Conduction, Convection & Radiation", "Maillard Reactions vs. Caramelization", "Carryover Cooking & Resting Mechanics", "Sous Vide, Steaming & Live Fire"] },
      { core: "Knife Craft & Prep Architecture", subtitle: "Geometry, Steel Care, and Mise en Place", pillars: ["Knife Grips, Cuts & Speed Safely", "Whetstones, Bevels & Blade Metallurgy", "Mise en Place & Station Ergonomics", "Zero-Waste Trimming & Prep Systems"] },
      { core: "Stocks, Emulsions & Sauces", subtitle: "Gelatin Extraction, Pan Reductions, and Stable Emulsions", pillars: ["Collagen to Gelatin in Stocks & Broths", "Roux, Veloutes & Classic Mother Sauces", "Hollandaise, Vinaigrettes & Emulsion Physics", "Modern Hydrocolloids & Pan Jus"] },
      { core: "Bread, Pastry & Grain Science", subtitle: "Gluten Networks, Hydration, Lamination, and Levain", pillars: ["Flour Proteins, Hydration & Autolyse", "Wild Sourdough Starters & Fermentation", "Laminated Butter & Flaky Pastries", "Custards, Meringues & Sugar Stages"] },
      { core: "Fermentation & Preservation", subtitle: "Lacto-Ferments, Koji, Miso, and Curing", pillars: ["Salt Brines & Lactic Acid Bacteria", "Koji Mold, Shoyu, Miso & Amino Pastes", "Vinegars, Shrubs & Wild Beverages", "Dry-Aging, Curing & Cold Smoking"] },
      { core: "Vegetable & Plant Mastery", subtitle: "Cell Walls, Roasting, Glazing, and Legume Craft", pillars: ["Pectin, Starch & Vegetable Texture", "High-Heat Roasting & Charred Sweetness", "Beans, Lentils & Heritage Grains", "Herb Oils, Pestos & Bright Dressings"] },
      { core: "Proteins, Seafood & Eggs", subtitle: "Denaturation, Brining, and Perfect Doneness", pillars: ["Egg Protein Coagulation & Custards", "Fish Freshness, Crispy Skin & Poaching", "Dry-Brining & Roasting Poultry", "Braising Tough Cuts to Velvet"] },
      { core: "World Culinary Traditions", subtitle: "Regional Techniques From Kyoto to Oaxaca", pillars: ["French & Italian Foundational Technique", "Japanese Dashi, Balance & Seasonality", "Mexican Masa, Chiles & Moles", "Indian Tempering, Thai Pastes & Levantine Tables"] },
      { core: "Menu Design & Hospitality Leadership", subtitle: "Pacing, Food Costing, and Calm Kitchen Culture", pillars: ["Composing Balanced Multi-Course Menus", "Recipe Scaling, Costing & Sourcing", "Service Pacing & Expo Communication", "Leading Respectful, High-Craft Kitchens"] },
    ],
  },
];

function buildCareerPathsAndBooks(): {
  careerPaths: CareerPath[];
  careerBooks: BookItem[];
} {
  const careerBooks: BookItem[] = [];
  const careerPaths: CareerPath[] = [];

  for (const seed of CAREER_SEEDS) {
    const stages: CareerStage[] = STAGE_META.map((st) => ({
      stageNumber: st.num,
      title: st.name,
      description: st.desc,
      bookIds: [],
    }));

    seed.modules.forEach((mod, modIdx) => {
      mod.pillars.forEach((pillarTitle, stageIdx) => {
        const stageInfo = STAGE_META[stageIdx];
        const bookId = `cp-${seed.id}-s${stageIdx + 1}-m${modIdx + 1}`;
        const fullTitle = `${pillarTitle}`;
        const fullSubtitle = `${mod.core} — ${stageInfo.prefix} ${seed.title}`;

        const book: BookItem = {
          id: bookId,
          title: fullTitle,
          subtitle: fullSubtitle,
          byline: seed.byline,
          category: seed.category,
          yearTag: stageInfo.tag,
          coverPalette: seed.palette,
          coverStyle: seed.coverStyle,
          synopsis: `Part of the ${seed.title} career track (${stageInfo.name}). Standardized curriculum volume covering ${pillarTitle.toLowerCase()} within ${mod.core.toLowerCase()}: ${mod.subtitle}.`,
          tags: [
            "career-path",
            seed.id.replace("career-", ""),
            seed.domain.toLowerCase().split(" ")[0],
            `stage-${stageIdx + 1}`,
          ],
          chapters: buildStandardizedChapters(pillarTitle, stageIdx, seed.title),
        };

        careerBooks.push(book);
        stages[stageIdx].bookIds.push(bookId);
      });
    });

    careerPaths.push({
      id: seed.id,
      title: seed.title,
      roleSubtitle: seed.roleSubtitle,
      domain: seed.domain,
      accentColor: seed.accentColor,
      overview: seed.overview,
      stages,
      totalBooks: stages.reduce((sum, s) => sum + s.bookIds.length, 0),
    });
  }

  return { careerPaths, careerBooks };
}

const built = buildCareerPathsAndBooks();

export const CAREER_PATHS: CareerPath[] = built.careerPaths;
export const CAREER_CURRICULUM_BOOKS: BookItem[] = built.careerBooks;

export const CAREER_DOMAINS: CareerDomain[] = [
  "AI & Computing",
  "Physics & Math",
  "Medicine & Mind",
  "Engineering & Energy",
  "History, Law & Strategy",
  "Design & Craft",
];
