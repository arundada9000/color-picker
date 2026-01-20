export const TOPICS = ["Use it", "Color", "Design"] as const;
export type Demo = "pick" | "mix" | "ramp" | "pairs" | "contrast" | "vision" | "codes" | "match";
export type Guide = {
  slug: string;
  title: string;
  description: string;
  topic: (typeof TOPICS)[number];
  colors: string[];
  published: string;
  updated: string;
  minutes: number;
  /** Markdown, in the small dialect Prose understands. :::name places a demo. */
  body: string;
  faq?: { q: string; a: string }[];
};
export type Draft = Omit<Guide, "minutes" | "published" | "updated"> & Partial<Pick<Guide, "published" | "updated">>;
