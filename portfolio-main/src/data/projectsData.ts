import { links } from "~/portfolio.config";

export interface Project {
  slug: string;
  categories: string[];
  title: string;
  topic: string;
  alt: string;
  src: string;
  views?: [string, string, string];
  repo: string;
  live?: string;
  tech: string[];
  description: string;
  detail: string;
}

export const projectsData: Project[] = [
  {
    slug: "zevyq", title: "Zevyq", categories: ["Full-stack","AI"],
    src: "/assets/images/featured/zevyq.webp", views: ["Workspace","Conversation","/assets/images/featured/chat.webp"],
    topic: "AI chat workspace", alt: "Zevyq workspace with saved conversations grouped by project",
    repo: links.GitHub + "/Zevyq", tech: ["React","Redux Toolkit","Node.js","MongoDB"],
    description: "A chat workspace where I can keep course notes, coding questions and side projects in separate threads.",
    detail: "Each conversation has its own URL. I can move an existing chat into a project, open it again later and pick up where I left off. I also tested what the interface shows when a reply stops halfway through streaming."
  },
  {
    slug: "puls-cli", title: "Puls-CLI Agent", categories: ["Developer tools","AI"],
    src: "/assets/images/featured/puls.webp", views: ["Terminal","Commands","/assets/images/featured/commands.webp"],
    topic: "Terminal coding assistant", alt: "Puls terminal showing the active model, workspace and available commands",
    repo: links.GitHub + "/puls-Ai-Agent-CLI-", tech: ["Node.js","LangGraph","JavaScript"],
    description: "A terminal assistant that asks before changing files in my workspace.",
    detail: "I wanted to review an edit without leaving the terminal. Puls shows the proposed change and waits for approval. Declining leaves the file untouched. I can switch model providers and keep working in the same directory."
  },
  {
    slug: "kyrix", categories: ["Full-stack", "AI"], title: "KYRIX", src: "/assets/images/kyrix.webp",
    topic: "Study planner", alt: "KYRIX study dashboard with a revision schedule",
    repo: links.GitHub + "/KYRIX", live: "https://kyrix-1-0nf8.onrender.com/",
    tech: ["React", "Node.js", "MongoDB"],
    description: "A study planner that turns class notes and available evenings into a revision schedule.",
    detail: "A half-hour slot before dinner is enough for a few flashcards. KYRIX lets you choose the days and session length, then move individual topics when your week changes. I tested what happens when a streamed plan cuts off halfway through a task."
  },
  {
    slug: "cartograph", categories: ["Full-stack","Developer tools"], title: "CartoGraph", src: "/assets/images/cartograph.svg",
    topic: "TypeScript dependency graph", alt: "CartoGraph diagram showing import connections between source files",
    repo: links.GitHub + "/cartoGraph",
    tech: ["Next.js", "TypeScript", "ts-morph"],
    description: "Start with one file in a public repository and follow its imports across the codebase.",
    detail: "A file can import the same module in several ways. The parser keeps those statements in its report, while the graph draws a single connection. Unresolved imports are listed separately so you know where the map ends."
  },
  {
    slug: "signalforge", categories: ["Full-stack", "AI"], title: "SignalForge AI", src: "/assets/images/signalforge.webp",
    topic: "Market research tool", alt: "SignalForge AI market research dashboard",
    repo: links.GitHub + "/SignalForge-AI", live: "https://signalforge-ai-sunil.onrender.com/",
    tech: ["React", "TypeScript", "Express"],
    description: "A historical stock research prototype that checks citations against a chosen date.",
    detail: "For PromptWaves, I worked on a way to spot hindsight in research. Set a cutoff date and the dashboard flags sources that appeared later. You can compare each claim with the passage it cites."
  },
  {
    slug: "resume-analyzer", categories: ["Frontend", "AI"], title: "AI Resume Analyzer", src: "/assets/images/common/Resume-analyzer.webp",
    topic: "Job matching", alt: "Resume Analyzer interface for comparing a résumé with a job description",
    repo: links.GitHub + "/AI-Resume-Analyzer", live: "https://ai-resume-analyzer-gamma-pied.vercel.app/",
    tech: ["React", "TypeScript", "Puter.js"],
    description: "Compare a resume with a job description and get feedback for the next draft.",
    detail: "The upload flow pairs each resume with a role. You can return to earlier applications to check the feedback you received for each one."
  },
  {
    slug: "skymart", categories: ["Frontend"], title: "SkyMart", src: "/assets/images/common/E-commerce-img.webp",
    topic: "React storefront", alt: "SkyMart product catalog and shopping interface",
    repo: links.GitHub + "/SkyMart-E-commerce", live: "https://sky-mart-e-commerce.vercel.app/",
    tech: ["React", "Vite"],
    description: "A storefront with product search, filters and a shopping cart.",
    detail: "I used the catalog to practise building reusable React components. A product has to be easy to recognise in both a wide grid and a narrow cart."
  },
  {
    slug: "dashboard", categories: ["Frontend"], title: "Productive Dashboard", src: "/assets/images/common/Productive-deshborde-img.webp",
    topic: "Study and focus tools", alt: "Productivity dashboard with tasks and a focus timer",
    repo: links.GitHub + "/Productive-Deshborde-", live: "https://productive-deshborde.vercel.app/",
    tech: ["JavaScript", "CSS", "HTML"],
    description: "A task list, daily planner and Pomodoro timer on one page.",
    detail: "I built this in plain JavaScript to practise keeping each tool’s state separate. Pick a task, plan a time for it and start a focus session."
  },
  {
    slug: "tolves", categories: ["Frontend"], title: "Tolvès", src: "/assets/images/common/ToLeves-web-img.webp",
    topic: "Tea storefront", alt: "Tolvès tea storefront and product photography",
    repo: links.GitHub + "/responsive-tooleves-project-web-", live: "https://responsive-tooleves-project-web.vercel.app/",
    tech: ["JavaScript", "CSS", "HTML"],
    description: "A responsive tea storefront that uses product photography and scroll animations to guide visitors through the collection.",
    detail: "This was a layout and motion exercise. I focused on how the product photographs, type and scroll transitions fit together on phones and larger screens."
  }
];
