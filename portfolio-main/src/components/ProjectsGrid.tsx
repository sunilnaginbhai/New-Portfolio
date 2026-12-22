"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projectsData, type Project } from "@/data/projectsData";

export function ProjectCard({ project }: {project: Project}) {
  return (
    <article className="project">
      <Link className="preview" href={`/projects/${project.slug}/`} aria-label={`Read about ${project.title}`}>
        <Image src={project.src} alt={project.title + " preview"} width={900} height={560} />
      </Link>
      <div className="caption">
        <h3><Link href={`/projects/${project.slug}/`}>{project.title} <ArrowUpRight size={16}/></Link></h3>
        <p>{project.description}</p>
        <div className="meta">{project.tech.join(" · ")}</div>
        <div className="project-links">
          {project.live && <a href={project.live} target="_blank" rel="noreferrer">Live site</a>}
          <a href={project.repo} target="_blank" rel="noreferrer">Source code</a>
        </div>
      </div>
    </article>
  );
}

export function ProjectsGrid() {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  function move(direction: number) {
    const el = rail.current;
    if (el?.firstElementChild) el.scrollBy({ left: direction * (el.firstElementChild.clientWidth + 16) });
  }
  return <>
    <div className="stack">
      {projectsData.slice(0,3).map((p,i) =>
        <div className="stack-card" key={p.slug} style={{top: 24 + 13*i}}>
          <ProjectCard project={p} />
        </div>
      )}
    </div>
    <div className="rail-controls">
      <h3>More projects</h3>
      <button aria-label="Previous projects" disabled={edges.start} onClick={() => move(-1)}><ArrowLeft size={16}/></button>
      <button aria-label="Next projects" disabled={edges.end} onClick={() => move(1)}><ArrowRight size={16}/></button>
    </div>
    <div className="rail" ref={rail} tabIndex={0} role="region" aria-label="More projects"
      onScroll={({currentTarget: el}) => setEdges({start: el.scrollLeft < 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2})}>
      {projectsData.slice(3).map(p => <ProjectCard key={p.slug} project={p} />)}
    </div>
    <Link href="/projects/" className="all">View all projects <ArrowRight size={15}/></Link>
  </>;
}

export function Directory() {
  const [category, setCategory] = useState("All");
  const projects = projectsData.filter(p => category === "All" || p.categories.includes(category));
  return <>
    <div role="group" aria-label="Filter projects" className="filters">
      {["All","Full-stack","AI","Frontend"].map(name=>
        <button key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>{name}</button>
      )}
    </div>
    <span role="status" className="sr-only">{projects.length} projects shown</span>
    <div className="directory">{projects.map(p => <ProjectCard project={p} key={p.slug}/>)}</div>
  </>;
}
