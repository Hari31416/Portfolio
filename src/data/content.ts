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

export const person = {
  name: "Harikesh Kushwaha",
  first: "Harikesh",
  last: "Kushwaha",
  role: "AI Engineer",
  where: "New Delhi",
  now: "KPMG · AI Center of Excellence",
  before: "Paisabazaar, Nuvoretail",
  studied: "IIT Delhi, BITS Pilani",
};

export const builds = ["agents", "search engines", "voices", "tiny models", "things that ship"];

export const links = [
  { label: "GitHub", url: "https://github.com/hari31416" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/hari31416/" },
  { label: "Hugging Face", url: "https://huggingface.co/hari31416" },
  { label: "Kaggle", url: "https://www.kaggle.com/hari31416" },
];

// KPMG work, given equal weight. No links: these are employer projects.
export const work = [
  {
    name: "GenBI",
    line: "Ask questions of your data; get SQL, charts and a report.",
    status: "Government use",
  },
  {
    name: "AI Coding Agent",
    line: "Writes, runs and fixes Python inside an isolated microVM.",
    status: "Internal",
  },
  {
    name: "DRT AI Platform",
    line: "Reads scanned legal case files and checks filings.",
    status: "Legal AI",
  },
  {
    name: "Nyaya Setu",
    line: "Legal guidance for citizens, grounded in Indian law.",
    status: "Nationwide",
  },
  {
    name: "CPGRAMS",
    line: "A grievance assistant that speaks 22 Indian languages.",
    status: "Nationwide",
  },
];

export const projects: Project[] = [
  {
    id: "browser-agents",
    name: "Browser Agents",
    line: "An agent that plans, uses tools and runs Python, all inside a browser tab.",
    tags: ["TypeScript", "Pyodide", "OPFS"],
    cats: ["agents"],
    url: "https://github.com/Hari31416/browser-agents",
  },
  {
    id: "webvoice",
    name: "WebVoice Studio",
    line: "Talk to an LLM. Speech in, speech out, nothing leaves the browser.",
    tags: ["WebGPU", "Whisper", "Piper"],
    cats: ["inference", "indic"],
    url: "https://github.com/Hari31416/local-voice-chat",
  },
  {
    id: "indictrans2",
    name: "IndicTrans2, shrunk",
    line: "Translation models squeezed to run on WebGPU.",
    stat: "1.9 → 1.05 GB",
    tags: ["ONNX", "INT8", "WebGPU"],
    cats: ["inference", "indic"],
    url: "https://github.com/Hari31416/indictrans2-onnx-export",
  },
  {
    id: "search-anything",
    name: "Search Anything",
    line: "Find the moment in a video, audio clip, image or PDF.",
    stat: "1308 → 466 ms",
    tags: ["EmbeddingGemma", "Whisper", "pgvector"],
    cats: ["retrieval"],
    url: "https://github.com/Hari31416/search-anything",
  },
  {
    id: "indic-utils",
    name: "indic-language-utils",
    line: "One interface for translation, speech and script across 22 Indian languages.",
    stat: "22 languages",
    tags: ["Python", "Bhashini", "PyPI"],
    cats: ["indic", "tools"],
    url: "https://github.com/Hari31416/indic-language-utils",
  },
  {
    id: "grug",
    name: "Grug fine-tune",
    line: "Teaching a reasoning model to talk less with SFT and DPO.",
    stat: "me think less",
    tags: ["QLoRA", "DPO", "GSM8K"],
    cats: ["inference"],
    url: "https://github.com/Hari31416/qwen-grug-finetune",
  },
  {
    id: "browser-rag",
    name: "Browser RAG",
    line: "Embed, search and answer with citations, fully client-side.",
    stat: "0 servers",
    tags: ["PGlite", "pgvector", "Web Workers"],
    cats: ["retrieval", "inference"],
    url: "https://github.com/Hari31416/browser-rag",
  },
  {
    id: "agentic-analyst",
    name: "Agentic RAG Analyst",
    line: "Research across docs, SQL and sheets, with code sealed in a microVM.",
    stat: "50-question eval",
    tags: ["LangGraph", "microVMs"],
    cats: ["agents", "retrieval"],
    url: "https://github.com/Hari31416/agentic-analyst",
  },
  {
    id: "bodhan",
    name: "Bodhan AI Exports",
    line: "Indic OCR on MLX and a 1B speech model at a third of the size.",
    stat: "−67.6% size",
    tags: ["MLX", "ONNX"],
    cats: ["inference", "indic"],
    url: "https://github.com/Hari31416/bodhan-ai-exports",
  },
  {
    id: "kagglex",
    name: "kagglex",
    line: "Ship a local project to a Kaggle GPU with one command.",
    tags: ["CLI", "PyPI"],
    cats: ["tools"],
    url: "https://github.com/Hari31416/kagglex",
  },
];

// Hero words and the category each one highlights.
export const tokens: { word: string; cat: Category }[] = [
  { word: "agents", cat: "agents" },
  { word: "search", cat: "retrieval" },
  { word: "voices", cat: "indic" },
  { word: "tiny models", cat: "inference" },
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
  "LoRA",
  "DPO",
];
