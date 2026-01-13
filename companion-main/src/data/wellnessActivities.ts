export interface WellnessActivity {
  id: string;
  title: string;
  category: string;
  type: "CBT" | "DBT" | "Mindfulness" | "Grounding" | "Breathing";
  description: string;
  duration?: number;
  navigateToJournal?: boolean;
  steps: string[];
}

// -----------------------------------------------------
// ✨ ALL WELLNESS ACTIVITIES (from your uploaded file)
// -----------------------------------------------------

export const wellnessActivities: WellnessActivity[] = [
  {
    id: "box-breathing",
    title: "Box Breathing",
    category: "Breathing",
    type: "Breathing",
    description: "A calming 4×4 breathing technique to reduce stress and restore focus.",
    duration: 20,
    steps: [
      "Inhale slowly for 4 seconds",
      "Hold your breath for 4 seconds",
      "Exhale for 4 seconds",
      "Hold empty for 4 seconds",
      "Repeat the cycle",
    ],
  },

  {
    id: "478-breathing",
    title: "4–7–8 Breathing",
    category: "Breathing",
    type: "Breathing",
    duration: 30,
    description: "A powerful relaxation breath to reduce anxiety quickly.",
    steps: [
      "Inhale for 4 seconds",
      "Hold for 7 seconds",
      "Exhale slowly for 8 seconds",
      "Repeat 3–4 cycles",
    ],
  },

  {
    id: "grounding-54321",
    title: "5–4–3–2–1 Grounding",
    category: "Grounding",
    type: "Grounding",
    duration: 45,
    description: "A sensory grounding technique that helps reduce anxiety and dissociation.",
    steps: [
      "5 things you can see",
      "4 things you can touch",
      "3 things you can hear",
      "2 things you can smell",
      "1 thing you can taste",
    ],
  },

  {
    id: "cbt-reframe",
    title: "Cognitive Reframing",
    category: "Cognitive Skill",
    type: "CBT",
    description: "Challenge unhelpful thoughts and replace them with balanced alternatives.",
    navigateToJournal: true,
    steps: [
      "Write the triggering thought",
      "Identify distortions (all-or-nothing, catastrophizing, etc.)",
      "Write evidence for and against the thought",
      "Create a balanced alternative thought",
    ],
  },

  {
    id: "dbt-stop",
    title: "STOP Skill",
    category: "Crisis Skill",
    type: "DBT",
    description: "Pause, ground, and act mindfully during overwhelming moments.",
    steps: [
      "S — Stop completely",
      "T — Take a deep breath",
      "O — Observe what’s happening inside and outside",
      "P — Proceed mindfully",
    ],
  },

  {
    id: "mindfulness-checkin",
    title: "Mindfulness Check-In",
    category: "Mindfulness",
    type: "Mindfulness",
    duration: 60,
    description: "A gentle moment to pause, breathe, and reconnect with your body.",
    steps: [
      "Sit comfortably and breathe naturally",
      "Notice sensations in your body",
      "Observe emotions without judgment",
      "Return attention to your breath",
    ],
  },

  {
    id: "loving-kindness",
    title: "Loving-Kindness Meditation",
    category: "Mindfulness",
    type: "Mindfulness",
    description: "Send compassion to yourself and others.",
    steps: [
      "Breathe gently",
      "Repeat: 'May I be safe'",
      "Repeat: 'May I be healthy'",
      "Repeat: 'May I be peaceful'",
      "Send these wishes to someone you care about",
    ],
  },

  {
    id: "pmr",
    title: "Progressive Muscle Relaxation",
    category: "Relaxation",
    type: "Mindfulness",
    duration: 120,
    description: "Release physical tension through slow muscle activation and release.",
    steps: [
      "Tense your arms for 5 seconds",
      "Release",
      "Tense your shoulders",
      "Release",
      "Repeat through legs, face, and chest",
    ],
  },

  {
    id: "guided-imagery",
    title: "Guided Imagery",
    category: "Visualization",
    type: "Mindfulness",
    description: "Imagine a safe, calm place to soothe anxiety.",
    steps: [
      "Close your eyes",
      "Imagine a peaceful environment",
      "Engage all senses",
      "Breathe slowly",
      "Stay in the scene",
    ],
  },

  {
    id: "journal-prompt",
    title: "Reflective Journal Prompt",
    category: "Journaling",
    type: "Mindfulness",
    navigateToJournal: true,
    description: "A grounding writing exercise to explore your thoughts.",
    steps: [
      "What emotion are you feeling right now?",
      "What triggered it?",
      "What do you need in this moment?",
    ],
  },

  {
    id: "emotion-labeling",
    title: "Emotion Labeling",
    category: "Awareness Skill",
    type: "CBT",
    description: "Identify and name your emotions to reduce intensity.",
    steps: [
      "Pause and breathe",
      "Ask: What am I feeling?",
      "Choose the closest emotion word",
      "Note how your body reacts",
    ],
  },

  {
    id: "self-compassion-break",
    title: "Self-Compassion Break",
    category: "Self-Kindness",
    type: "Mindfulness",
    description: "A gentle practice for moments of pain or stress.",
    steps: [
      "Acknowledge your struggle",
      "Remind yourself: 'Struggle is part of being human'",
      "Say something kind to yourself",
    ],
  }
];
