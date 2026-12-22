import Link from "next/link";
import { Directory } from "@/components/ProjectsGrid";
export const metadata = { title: "Projects · Sunil Patel" };
export default function Projects() {
  return <main className="sheet sub">
    <Link href="/#projects">← Back to portfolio</Link>
    <h1>Projects</h1>
    <Directory/>
  </main>;
}
