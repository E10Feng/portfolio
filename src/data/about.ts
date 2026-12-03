export interface About {
  pitch: string;
  disciplines: { title: string; meta: string; blurb: string }[];
}

// DRAFT copy: Ethan to rewrite
export const about: About = {
  pitch:
    "Computational biologist turned AI engineer. Building clinical AI at RediMinds; previously NASA.",
  disciplines: [
    {
      title: "Biologist",
      meta: "WashU",
      blurb: "B.S. Computational Biology, 3.9 GPA. Wet lab to imaging AI.",
    },
    {
      title: "Engineer",
      meta: "RediMinds",
      blurb: "RAG, LangGraph, FastAPI, Next.js, mostly in healthcare.",
    },
    {
      title: "Swimmer",
      meta: "7× All-American",
      blurb: "NCAA DIII. Lap counts taught me patience with training loops.",
    },
  ],
};
