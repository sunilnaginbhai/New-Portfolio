import { Showcase } from "@/components/ProjectsGrid";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { projectsData } from "@/data/projectsData";

export const generateStaticParams = () => projectsData.map(({slug}) => ({slug}));
type Props = { params: Promise<{ slug: string }> };

async function getProject({params}: Props) {
  const {slug} = await params;
  return projectsData.find(p => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const p = await getProject(props);
  return {title: p.title + " · Sunil Patel", description: p.description};
}

export default async function ProjectPage(props: Props) {
  const p = await getProject(props);
  const next = projectsData[(projectsData.indexOf(p) + 1) % projectsData.length];
  return <main className="sheet sub">
    <Link href="/#projects">← Portfolio</Link> · <Link href="/projects/">All projects</Link>
    <h1>{p.title}</h1>
    <p>{p.description}</p>
    {p.views ? <div className="my-7"><Showcase project={p}/></div> : <Image src={p.src} alt={p.title + " preview"} width={1000} height={600} preload className="my-7 w-full h-auto rounded-lg"/>}
    <p>{p.detail}</p>
    <p className="meta">{p.tech.join(" · ")}</p>
    <div className="project-links">{p.live && <a href={p.live}>Visit live site</a>}<a href={p.repo}>View source code</a></div>
    <Link className="all" href={`/projects/${next.slug}/`}>Next project · {next.title} →</Link>
  </main>;
}
