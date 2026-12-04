import { ResumeItem } from "@/types"

export const resumeItems: ResumeItem[] = [
  {
    id: "makai-labs",
    type: ["work"],
    organization: "Makai Labs",
    role: "Forward Deployed AI Analyst",
    startDate: "Incoming Jan 2027",
    location: "New York, NY / remote",
    description: ["Will build and deploy AI workflows for client teams."],
  },
  {
    id: "rediminds-co-op",
    type: ["work"],
    organization: "RediMinds Inc.",
    role: "AI Engineer",
    startDate: "jan 2026",
    endDate: "dec 2026",
    location: "Detroit, MI / remote",
    description: [
      "led development of an automated workers' compensation medical necessity review system using hierarchical RAG and agent frameworks (python, postgresql, google cloud sdk), reducing review time by ~95% compared to manual workflows",
      "rapidly prototyped ai features into production workflow software — including agentic vectorless rag, ocr, automated extraction, and audio transcription — across multiple client deployments",
    ],
    technologies: ["python", "postgres", "gcp", "vertexai", "google adk", "flask"],
  },
  {
    id: "nasa-intern",
    type: ["work", "internship"],
    organization: "nasa",
    role: "ai systems engineering intern",
    startDate: "jun 2025",
    endDate: "aug 2025",
    location: "houston, tx",
    description: [
      "devised a hybrid graph-vector RAG system with PyTorch and LangGraph to help biomedical flight controllers perform daily tasks and troubleshoot ISS crew health issues, enabling faster decision-making",
      "optimized indexing and query pipelines to improve retrieval efficiency. The work was highlighted in NASA's New Technology Report (MSC-28048) and added to the Johnson Space Center Software Portfolio",
      "developed search algorithms and embedding-based semantic search to explore large astronaut health data sets, combining nlp and llms for better data retrieval; built an intuitive gui with Streamlit that shortens the learning curve for decision makers"
    ],
    technologies: ["python", "pytorch", "langgraph", "neo4j", "streamlit", "vertexai", "gcp"],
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
    organization: "washington university in st. louis, institute for biomedical informatics",
    role: "medical imaging ai undergraduate research intern",
    startDate: "aug 2024",
    endDate: "jan 2025",
    location: "st. louis, mo",
    description: [
      "led an independent study evaluating sam2 across multiple biomedical imaging modalities, characterizing performance boundaries and generalization limits to assess readiness for clinical deployment",
      "investigated computer vision technology to improve performance and fairness in medical ai, applying python image processing techniques",
    ],
    technologies: ["python", "pytorch", "sam2", "computer vision", "medical imaging"],
  },
  {
    id: "biomedical-informatics-intern",
    type: ["research", "internship"],
    organization: "Vanderbilt University, Department of Biomedical Informatics",
    role: "machine learning research intern",
    startDate: "may 2024",
    endDate: "aug 2024",
    location: "nashville, tn",
    description: [
      "investigated how synthetic dermatology medical images could augment training data sets to improve fairness between skin tones in machine learning classification models",
      "discovered potential for GAN-generated synthetic data to increase both AUC and fairness without tradeoffs",
    ],
    technologies: ["python", "pytorch", "gans", "ml"]

  },
  {
    id: "bio-research",
    type: ["research", "internship"],
    organization: "Washington University in St. Louis, Sah Lab",
    role: "Biology Undergraduate Vagelos Research Fellow",
    startDate: "may 2023",
    endDate: "nov 2023",
    location: "st. louis, mo",
    description: [
      "investigated the role of anion channel SWELL1 in the recruitment of satellite muscle cells in response to injury",
      "performed Western blotting, skeletal muscle tissue sectioning, and microscopy to analyze protein expression and tissue morphology",
      "conducted fully funded summer research on muscle cell recruitment and repair through the Vagelos Fellowship"
    ],
    technologies: ["wet lab", "western blot", "cryogenic tissue sectioning", "microscopy", "animal husbandry"]
  },
  {
    id: "bs-cs",
    type: ["education"],
    organization: "washington university in st. louis",
    role: "B.S. in Computational Biology, Minor in Computer Science",
    startDate: "aug 2022",
    endDate: "may 2026",
    location: "st. louis, mo",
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
    startDate: "aug 2022",
    endDate: "may 2026",
    location: "St. Louis, MO",
    description: [
      "Balanced 22+ hours of weekly training with academic work.",
      "Seven-time NCAA All-American, NCAA finalist, and CSCAA Individual Scholar All-American.",
    ],
  },
]
