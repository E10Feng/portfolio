export interface About {
  pitch: string;
  disciplines: { title: string; meta: string; blurb: string }[];
}

export const about: About = {
  pitch:
    "I'm a recent WashU grad (bio + cs) who now works in AI for healthcare. Joining Makai Labs as a Forward Deployed AI Analyst in Jan 2027.",
  disciplines: [
    {
      title: "Biologist",
      meta: "WashU",
      blurb: "B.S. computational biology with cs minor. prior research experience in wet labs and ml for medical imaging. i’m interested in AI for life sciences and health!",
    },
    {
      title: "Engineer",
      meta: "RediMinds & NASA",
      blurb: "1+ year of experience software and ai engineering in healthcare and aerospace domains. proven track record building production grade systems and agents in high trust & high compliance environments",
    },
    {
      title: "Swimmer",
      meta: "7× All-American",
      blurb: "WashU swammer, 7x NCAA All-American, CSCAA Individual Scholar All-American, WashU sophomore & senior athlete of the year finalist",
    },
  ],
};
