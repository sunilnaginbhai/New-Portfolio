import { pageMeta, StructuredData } from "@/lib/seo";
import { Showcase } from "@/components/ProjectsGrid";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { projectsData } from "@/data/projectsData";
import assistantContext from "@/data/assistant-context.json";
import { AskProjectButton } from "@/components/PortfolioAssistant";

export const generateStaticParams = () => projectsData.map(({slug}) => ({slug}));
type Props = { params: Promise<{ slug: string }> };

async function getProject({params}: Props) {
  const {slug} = await params;
  return projectsData.find(p => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const p = await getProject(props);
  return pageMeta("/projects/"+p.slug+"/",p.title+" · "+p.topic+" | Sunil Patel",
    p.description+" Built by Sunil Patel with "+p.tech.join(", ")+".",p.slug,p.alt);
}

export default async function ProjectPage(props: Props) {
  const p = await getProject(props);
  const engineering = assistantContext.projects[p.slug as keyof typeof assistantContext.projects];
  const next = projectsData[(projectsData.indexOf(p) + 1) % projectsData.length];
  return <main className="sheet sub">
    <StructuredData path={"/projects/"+p.slug+"/"} project={p}/>
    <Link href="/#projects">← Portfolio</Link> · <Link href="/projects/">All projects</Link>
    <h1>{p.title}</h1>
    <p>{p.description}</p>
    {p.views ? <div className="my-7"><Showcase project={p}/></div> : <Image src={p.src} alt={p.alt} width={1000} height={600} preload className="my-7 w-full h-auto rounded-lg"/>}
    <h2 className="mb-2 font-semibold text-base">How it works</h2>
    <p>{p.detail}</p>
    <p className="meta">{p.tech.join(" · ")}</p>
    <AskProjectButton title={p.title}/>
    {engineering && <section className="project-engineering" aria-label="Engineering details">
      <h2>Engineering details</h2>
      <h3>Architecture &amp; implementation</h3>
      <ul>{engineering.architecture.map(item => <li key={item}>{item}</li>)}</ul>
      <h3>How to verify it</h3><p>{engineering.verification}</p>
      <h3>Scope &amp; limitations</h3><p>{engineering.limits}</p>
    </section>}
    <div className="project-links">{p.live && <a href={p.live}>Visit live site</a>}<a href={p.repo}>View source code</a></div>
    <Link className="all" href={`/projects/${next.slug}/`}>Next project · {next.title} →</Link>
  </main>;
}
