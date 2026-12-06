// Single source for every design direction. Keep claims in step with
// CVs_private/fourth_stage/resume_details/. Link public repositories only.

export type Category = "agents" | "retrieval" | "inference" | "indic" | "tools";

export interface Project {
  id: string;
  name: string;
  line: string;
  stat?: string;
  tags: string[];
  cats: Category[];
  url: string;
}

export interface Experience {
  span: string;
  role: string;
  org: string;
  line: string;
  tags: string[];
}

export interface Education {
  span: string;
  degree: string;
  school: string;
  grade: string;
}

export const person = {
  name: "Harikesh Kushwaha",
  first: "Harikesh",
  last: "Kushwaha",
  role: "AI Engineer",
  where: "India",
  now: "KPMG · AI Center of Excellence",
  before: "Paisabazaar, Nuvoretail",
  studied: "IIT Delhi, BITS Pilani",
};

export const links = [
  { label: "GitHub", url: "https://github.com/hari31416" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/hari31416/" },
  { label: "Hugging Face", url: "https://huggingface.co/hari31416" },
  { label: "Kaggle", url: "https://www.kaggle.com/hari31416" },
  { label: "Blog", url: "https://blogs.hari31416.in" },
];

export const copy = {
  heroIntro:
    "AI engineer in India. I work on agentic workflows, hybrid search, local browser inference, and tools for Indian languages.",
  manifestoLabel: "( 01 ) Focus",
  manifesto: [
    "I build AI systems for government platforms and publish open-source tools on the side.",
    "Most of my work covers sandboxed agents, hybrid search, local browser inference, and Indian languages.",
  ],
  manifestoHot: new Set(["agents,", "search,", "browser", "languages."]),
  projectsLabel: "( 02 ) Open source",
  projectsTitleTop: "Side",
  projectsTitleAccent: "projects.",
  projectsEnd: "More repositories on GitHub and models on Hugging Face.",
  dayJobLabel: "( 03 ) Day job",
  dayJobTitleTop: "AI for",
  dayJobTitleAccent: "government",
  dayJobNote:
    "KPMG · AI Center of Excellence. Agentic, retrieval, and voice systems built for public infrastructure.",
  backgroundLabel: "( 04 ) Background",
  backgroundTitleTop: "Experience",
  backgroundTitleAccent: "& education",
  experienceLabel: "Experience",
  educationLabel: "Education",
  contactLabel: "( 05 ) Contact",
  contactAction: "Say hi",
  footerNote: "© 2026 · Served from R2 via a custom Worker",
};

export const experience: Experience[] = [
  {
    span: "2025 — Present",
    role: "AI Engineer",
    org: "KPMG",
    line: "Multilingual citizen AI, legal hybrid RAG, conversational BI, and microVM execution for Indian government platforms.",
    tags: ["LangGraph", "vLLM", "Qdrant"],
  },
  {
    span: "2024 — 2025",
    role: "Senior Analyst",
    org: "Paisabazaar",
    line: "Credit-risk and fraud ML models, LoRA-tuned LLaMA for Hinglish call scoring, and ColBERT v2 bureau Q&A.",
    tags: ["PyTorch", "LoRA", "ColBERT v2"],
  },
  {
    span: "2023 — 2024",
    role: "Junior Data Scientist",
    org: "Nuvoretail",
    line: "Automated Amazon and Flipkart ad-bidding with ML models, a Flask review service, and Airflow pipelines.",
    tags: ["Python", "Flask", "Airflow"],
  },
];

export const education: Education[] = [
  {
    span: "2025 — Present",
    degree: "M.Tech. in AI & ML",
    school: "BITS Pilani",
    grade: "8.1 CGPA",
  },
  {
    span: "2021 — 2023",
    degree: "M.Sc. in Physics",
    school: "IIT Delhi",
    grade: "8.6 GPA",
  },
  {
    span: "2018 — 2021",
    degree: "B.Sc. in Physics",
    school: "Banaras Hindu University",
    grade: "8.4 GPA",
  },
];

// KPMG work, given equal weight. No links: these are employer projects.
export const work = [
  {
    name: "GenBI",
    line: "Conversational BI workspace turning database and sheet queries into SQL, charts, and PDF reports.",
    status: "Government use",
  },
  {
    name: "AI Coding Agent",
    line: "Executes agent-generated Python and data analysis workflows inside ephemeral microVMs.",
    status: "Internal",
  },
  {
    name: "DRT AI Platform",
    line: "Modular OCR, filing scrutiny, and hybrid judgment search for Debt Recovery Tribunals.",
    status: "Legal AI",
  },
  {
    name: "Nyaya Setu",
    line: "Multilingual hybrid RAG answering citizen queries across Indian legal statutes.",
    status: "Nationwide",
  },
  {
    name: "CPGRAMS",
    line: "Voice and text grievance intake in 22 Indian languages, routing across 90+ ministries.",
    status: "Nationwide",
  },
];

export const projects: Project[] = [
  {
    id: "browser-agents",
    name: "Browser Agents",
    line: "TypeScript agent runtime with tool calling, OPFS staging, and sandboxed Pyodide Python.",
    tags: ["TypeScript", "Pyodide", "OPFS"],
    cats: ["agents"],
    url: "https://github.com/Hari31416/browser-agents",
  },
  {
    id: "webvoice",
    name: "WebVoice Studio",
    line: "Client-side voice workbench running STT, local LLMs, and streaming TTS over WebGPU and WASM.",
    tags: ["WebGPU", "Whisper", "Piper"],
    cats: ["inference", "indic"],
    url: "https://github.com/Hari31416/local-voice-chat",
  },
  {
    id: "indictrans2",
    name: "IndicTrans2 ONNX",
    line: "Custom ONNX export pipeline for running IndicTrans2 translation models locally on WebGPU and WASM.",
    stat: "1.9 → 1.05 GB",
    tags: ["ONNX", "INT8", "WebGPU"],
    cats: ["inference", "indic"],
    url: "https://github.com/Hari31416/indictrans2-onnx-export",
  },
  {
    id: "search-anything",
    name: "Search Anything",
    line: "Hybrid keyword and semantic search across documents, images, audio, and timestamped video.",
    stat: "1308 → 466 ms",
    tags: ["EmbeddingGemma", "Whisper", "pgvector"],
    cats: ["retrieval"],
    url: "https://github.com/Hari31416/search-anything",
  },
  {
    id: "indic-utils",
    name: "indic-language-utils",
    line: "Provider-neutral Python interface for detection, translation, transliteration, and speech across 22 languages.",
    stat: "22 languages",
    tags: ["Python", "Bhashini", "PyPI"],
    cats: ["indic", "tools"],
    url: "https://github.com/Hari31416/indic-language-utils",
  },
  {
    id: "grug",
    name: "Grug fine-tune",
    line: "LoRA SFT and DPO experiments compressing verbose reasoning traces on 1.5B and 7B models.",
    stat: "160 → 107 tok",
    tags: ["QLoRA", "DPO", "GSM8K"],
    cats: ["inference"],
    url: "https://github.com/Hari31416/qwen-grug-finetune",
  },
  {
    id: "browser-rag",
    name: "Browser RAG",
    line: "Client-side RAG engine using WASM PDF parsing, PGlite pgvector search, and cited local answers.",
    stat: "0 servers",
    tags: ["PGlite", "pgvector", "Web Workers"],
    cats: ["retrieval", "inference"],
    url: "https://github.com/Hari31416/browser-rag",
  },
  {
    id: "agentic-analyst",
    name: "Agentic RAG Analyst",
    line: "Resumable LangGraph analyst across docs, SQL, and sheets with network-disabled microVM Python.",
    stat: "50-question eval",
    tags: ["LangGraph", "microVMs"],
    cats: ["agents", "retrieval"],
    url: "https://github.com/Hari31416/agentic-analyst",
  },
  {
    id: "bodhan",
    name: "Bodhan AI Exports",
    line: "MLX and ONNX exports for IndicOCR and an INT8-quantized 1B FastConformer speech model.",
    stat: "−67.6% size",
    tags: ["MLX", "ONNX"],
    cats: ["inference", "indic"],
    url: "https://github.com/Hari31416/bodhan-ai-exports",
  },
  {
    id: "kagglex",
    name: "kagglex",
    line: "Python SDK and CLI for packaging local projects and running jobs on Kaggle GPUs and TPUs.",
    tags: ["CLI", "PyPI"],
    cats: ["tools"],
    url: "https://github.com/Hari31416/kagglex",
  },
  {
    id: "md2pdf",
    name: "md2pdf",
    line: "Pure-Python Markdown-to-PDF compiler with Mermaid diagrams, math, and tables; no Pandoc or browser.",
    stat: "0 binary deps",
    tags: ["Python", "ReportLab", "PyPI"],
    cats: ["tools"],
    url: "https://github.com/Hari31416/md2pdf",
  },
  {
    id: "r2-webdav",
    name: "R2 WebDAV",
    line: "Extended a Cloudflare Workers WebDAV server on R2 with an OPDS 1.2 e-book catalog and cached EPUB metadata.",
    stat: "OPDS 1.2",
    tags: ["Workers", "R2", "TypeScript"],
    cats: ["tools"],
    url: "https://github.com/Hari31416/r2-webdav",
  },
];

export const ticker = [
  "LangGraph",
  "vLLM",
  "ONNX",
  "MLX",
  "WebGPU",
  "Pyodide",
  "pgvector",
  "Qdrant",
  "FastAPI",
  "React",
  "TypeScript",
  "Whisper",
  "Bhashini",
  "Cloudflare Workers",
  "AWS",
  "GCP",
  "LoRA",
  "DPO",
];
