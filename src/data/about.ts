export interface About {
  pitch: string;
  disciplines: { title: string; meta: string; blurb: string }[];
}

export const about: About = {
  pitch:
    "I’m a computational biologist and AI engineer who builds retrieval systems and agents for healthcare. I’m joining Makai Labs as a Forward Deployed AI Analyst in January 2027.",
  disciplines: [
    {
      title: "Biologist",
      meta: "WashU",
      blurb: "B.S. in Computational Biology with a Computer Science minor and a 3.9 GPA. My research spans muscle regeneration, medical imaging, and ML fairness.",
    },
    {
      title: "Engineer",
      meta: "RediMinds & NASA",
      blurb: "At RediMinds, I built an AI system that cut medical necessity review time by about 95%. At NASA, I built a hybrid graph-vector retrieval system for biomedical flight controllers.",
    },
    {
      title: "Swimmer",
      meta: "7× All-American",
      blurb: "WashU varsity swimmer, NCAA finalist, and CSCAA Individual Scholar All-American.",
    },
  ],
};
