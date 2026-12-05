import { ResumeItem } from "@/types"

export const resumeItems: ResumeItem[] = [
  {
    id: "makai-labs",
    type: ["work"],
    organization: "Makai Labs",
    role: "Forward Deployed AI Analyst",
    startDate: "Incoming Jan 2027",
    location: "New York, NY / remote",
    description: ["i’ll be embedded directly with clients and will build/deploy AI automation systems to streamline their workflows"],
  },
  {
    id: "rediminds-co-op",
    type: ["work"],
    organization: "RediMinds Inc.",
    role: "AI Engineer",
    startDate: "Jan 2026",
    endDate: "Dec 2026",
    location: "Detroit, MI / remote",
    description: [
      "Led development of an automated workers' compensation medical necessity review system using hierarchical RAG and agent frameworks (Python, PostgreSQL, Google Cloud SDK), reducing review time by ~95% compared to manual workflows.",
      "Rapidly prototyped AI features into production workflow software — including agentic vectorless RAG, OCR, automated extraction, and audio transcription — across multiple client deployments.",
    ],
    technologies: ["Python", "PostgreSQL", "GCP", "Vertex AI", "Google ADK", "Flask"],
  },
  {
    id: "nasa-intern",
    type: ["work", "internship"],
    organization: "NASA",
    role: "AI Systems Engineering Intern",
    startDate: "Jun 2025",
    endDate: "Aug 2025",
    location: "Houston, TX",
    description: [
      "Devised a hybrid graph-vector RAG system with PyTorch and LangGraph to help biomedical flight controllers perform daily tasks and troubleshoot ISS crew health issues, enabling faster decision-making.",
      "Optimized indexing and query pipelines to improve retrieval efficiency. The work was highlighted in NASA's New Technology Report (MSC-28048) and added to the Johnson Space Center Software Portfolio.",
      "Developed search algorithms and embedding-based semantic search to explore large astronaut health data sets, combining NLP and LLMs for better data retrieval; built an intuitive GUI with Streamlit that shortens the learning curve for decision makers."
    ],
    technologies: ["Python", "PyTorch", "LangGraph", "Neo4j", "Streamlit", "Vertex AI", "GCP"],
    photos: [
      "/NASA-photo-1.jpg",
      "/NASA-photo-2.jpg",
      "/NASA-photo-3.jpg",
      "/NASA-photo-4.jpg",
      "/NASA-photo-5.jpg",
      "/NASA-photo-6.jpg",
      "/NASA-photo-7.jpg",
      "/NASA-photo-8.jpg",
    ],
  },
  {
    id: "washu-biomedical-informatics",
    type: ["research", "internship"],
    organization: "Washington University in St. Louis, Institute for Biomedical Informatics",
    role: "Medical Imaging AI Undergraduate Research Intern",
    startDate: "Aug 2024",
    endDate: "Jan 2025",
    location: "St. Louis, MO",
    description: [
      "Led an independent study evaluating SAM 2 across multiple biomedical imaging modalities, characterizing performance boundaries and generalization limits to assess readiness for clinical deployment.",
      "Investigated computer vision technology to improve performance and fairness in medical AI, applying Python image processing techniques.",
    ],
    technologies: ["Python", "PyTorch", "SAM 2", "Computer vision", "Medical imaging"],
  },
  {
    id: "biomedical-informatics-intern",
    type: ["research", "internship"],
    organization: "Vanderbilt University, Department of Biomedical Informatics",
    role: "Machine Learning Research Intern",
    startDate: "May 2024",
    endDate: "Aug 2024",
    location: "Nashville, TN",
    description: [
      "Investigated how synthetic dermatology medical images could augment training data sets to improve fairness between skin tones in machine learning classification models.",
      "Discovered potential for GAN-generated synthetic data to increase both AUC and fairness without tradeoffs.",
    ],
    technologies: ["Python", "PyTorch", "GANs", "ML"]

  },
  {
    id: "bio-research",
    type: ["research", "internship"],
    organization: "Washington University in St. Louis, Sah Lab",
    role: "Biology Undergraduate Vagelos Research Fellow",
    startDate: "May 2023",
    endDate: "Nov 2023",
    location: "St. Louis, MO",
    description: [
      "Investigated the role of anion channel SWELL1 in the recruitment of satellite muscle cells in response to injury.",
      "Performed Western blotting, skeletal muscle tissue sectioning, and microscopy to analyze protein expression and tissue morphology.",
      "Conducted fully funded summer research on muscle cell recruitment and repair through the Vagelos Fellowship."
    ],
    technologies: ["Wet lab", "Western blot", "Cryogenic tissue sectioning", "Microscopy", "Animal husbandry"]
  },
  {
    id: "bs-cs",
    type: ["education"],
    organization: "Washington University in St. Louis",
    role: "B.S. in Computational Biology, Minor in Computer Science",
    startDate: "Aug 2022",
    endDate: "May 2026",
    location: "St. Louis, MO",
    description: [
      "3.9/4.0 GPA",
      "College of Arts and Sciences Dean’s List, all eight semesters",
      "Coursework included machine learning, practical bioinformatics, data structures and algorithms, object-oriented programming, computer engineering, probability and statistics, population genetics, matrix algebra, biology, organic chemistry, and physics.",
    ],
  },
  {
    id: "washu-varsity-swimming",
    type: ["athletics"],
    organization: "Washington University in St. Louis, Varsity Swim Team",
    role: "Student Athlete",
    startDate: "Aug 2022",
    endDate: "May 2026",
    location: "St. Louis, MO",
    description: [
      "Balanced 22+ hours of weekly training with academic work.",
      "Seven-time NCAA All-American, NCAA finalist, and CSCAA Individual Scholar All-American.",
    ],
  },
]
