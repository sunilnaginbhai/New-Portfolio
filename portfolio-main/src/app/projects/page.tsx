import { pageMeta, StructuredData } from "@/lib/seo";
import { projectsData } from "@/data/projectsData";
import Link from "next/link";
import { Directory } from "@/components/ProjectsGrid";
export const metadata = pageMeta("/projects/","Full-Stack and AI Projects | Sunil Patel",
  "Explore Sunil Patel’s web apps, AI projects and developer tools. Filter projects by category, see screenshots and read the code on GitHub.",
  "projects","Sunil Patel’s software projects");
export default function Projects() {
  return <main className="sheet sub">
    <StructuredData path="/projects/" projects={projectsData}/>
    <Link href="/#projects">← Back to portfolio</Link>
    <h1>Projects</h1>
    <Directory/>
  </main>;
}
