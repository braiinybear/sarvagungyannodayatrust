export type PillarIcon = 'education' | 'environment' | 'nation' | 'social' | 'spirituality';

export interface Pillar {
  title: string;
  desc: string;
  href?: string;
  icon: PillarIcon;
}

export interface PhilosophyStep {
  number: string;
  title: string;
  points: string[];
  note?: string;
}

export interface ChangeItem {
  title: string;
  line: string;
}

export const WHO_WE_ARE = {
  kicker: "01 — Who We Are",
  title: "A holistic social development organisation",
  lead:
    "Sarvagun Gyannodaya Trust is a holistic social development organisation. The holistic development of the individual is the foundation of a progressive society.",
  support:
    "We work across four interconnected dimensions of outward growth — all held together by an inner core of values. Each one feeds the next; none is pursued in isolation.",
  pillars: [
    {
      title: "Education",
      desc: "Knowledge, skills, and character that unlock the potential already within every child.",
      href: "/our-work/education",
      icon: "education",
    },
    {
      title: "Environment",
      desc: "Clean air, water, and green surroundings — responsibility toward nature as a daily habit.",
      href: "/our-work/environment",
      icon: "environment",
    },
    {
      title: "Man Making & Nation Building",
      desc: "Youth of character, civic duty, and national pride who become architects of tomorrow.",
      href: "/our-work/nation-building",
      icon: "nation",
    },
    {
      title: "Social Responsibility",
      desc: "Dignity, care, and collective service for every section of society, especially the vulnerable.",
      href: "/our-work/social",
      icon: "social",
    },
  ] satisfies Pillar[],
  hub: {
    title: "Spirituality & Culture",
    desc: "The core that binds them",
    icon: "spirituality",
  } satisfies Pillar,
};

export const PHILOSOPHY = {
  kicker: "02 — Why We Exist",
  title: "Our Philosophy",
  intro:
    "Lasting change never starts with the nation. It starts with a single person — and expands outward to family, community, and finally the country.",
  steps: [
    {
      number: "01",
      title: "Individual Development",
      points: ["Knowledge", "Health", "Character", "Skills"],
    },
    {
      number: "02",
      title: "Empower the Individual",
      points: ["Confidence", "Self-reliance", "Responsibility"],
    },
    {
      number: "03",
      title: "Strong Community",
      points: ["Participation", "Equality", "Cooperation"],
    },
    {
      number: "04",
      title: "Nation Building",
      points: [],
      note: "An educated, healthy, happy, progressive & prosperous India",
    },
  ] satisfies PhilosophyStep[],
};

export const CHANGE_WE_WANT = {
  kicker: "03 — Our Impact",
  title: "The change we want to create",
  intro:
    "Seven commitments that define what progress looks like on the ground — for a person, a community, and the nation.",
  items: [
    {
      title: "Unlocking Potential, Empowering Future",
      line: "Every child and young person gets the chance to discover, develop, and deploy their talent.",
    },
    {
      title: "Healthy Lives, Stronger Communities",
      line: "Care, nutrition, and dignity that keep families and villages well and resilient.",
    },
    {
      title: "Environmental Responsibility — Part of Life",
      line: "Sustainability practised every day, not reserved for a campaign or a calendar date.",
    },
    {
      title: "Youth — The Architect of Tomorrow",
      line: "Confident, skilled, civic-minded young leaders who shape what comes next.",
    },
    {
      title: "Social Responsibility — Collective Commitment",
      line: "Service and solidarity shared across every section of society, not outsourced to a few.",
    },
    {
      title: "Building Character, Preserving Values",
      line: "Integrity, compassion, and heritage held firm while we move confidently forward.",
    },
    {
      title: "Bridging Generations, Strengthening Society",
      line: "Elderly wisdom and youthful energy joined into one continuous, caring community.",
    },
  ] satisfies ChangeItem[],
};
