"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X, Search } from "lucide-react";
import { projectsData, type Project } from "@/data/projectsData";

export function Showcase({project}:{project:Project}) {
  const [view,setView] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const views = project.views!;
  const [manual,setManual] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el = container.current;
    if (!el || manual || !el.closest(".stack")) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer:number|undefined;
    const observer = new IntersectionObserver(([entry])=>{
      window.clearInterval(timer);
      if (entry.intersectionRatio < .55) return;
      timer = window.setInterval(()=>{
        if (document.hidden || motion.matches
          || el.matches(":hover,:focus-within") || document.querySelector("dialog[open]")) return;
        setView(current=>1-current);
      },5500);
    },{threshold:.55});
    observer.observe(el);
    return ()=>{observer.disconnect();window.clearInterval(timer)};
  },[manual]);
  const controls = <div className="view-tabs" role="group" aria-label={project.title+" views"}>
    {[views[0],views[1]].map((label,i)=><button key={label} aria-pressed={i===view} onClick={()=>setView(i)}>{label}</button>)}
  </div>;
  const images = <div className="screens">
    {[project.src,views[2]].map((src,i)=><Image key={src} src={src} alt={i===0?project.alt:project.title+" · "+views[i]}
      width={1240} height={740} aria-hidden={i!==view} className={i===view?"visible-screen":""}/>)}
  </div>;
  return <div ref={container} onClickCapture={()=>setManual(true)} className={"showcase "+project.slug}>
    <button className="open-shot" aria-label={"Enlarge "+project.title+" preview"} onClick={()=>dialog.current?.showModal()}>
      {images}<Maximize2 size={15}/>
    </button>
    {controls}
    <dialog data-lenis-prevent ref={dialog} aria-label={project.title+" preview"} onClick={e=>{
      if (e.target===e.currentTarget) dialog.current?.close();
    }}>
      <div className="viewer-bar">{controls}<button aria-label="Close preview" onClick={()=>dialog.current?.close()}><X size={18}/></button></div>
      {images}
    </dialog>
  </div>;
}

export function ProjectCard({ project }: {project: Project}) {
  return (
    <article className="project">
      {project.views ? <Showcase project={project}/> : <Link className="preview" href={`/projects/${project.slug}/`} aria-label={`Read about ${project.title}`}>
        <Image src={project.src} alt={project.alt} width={900} height={560} />
      </Link>}
      <div className="caption">
        <h3><Link href={`/projects/${project.slug}/`}>{project.title} <ArrowUpRight size={16}/></Link></h3>
        <p>{project.description}</p>
        <div className="meta">{project.tech.join(" · ")}</div>
        <div className="project-links">
          <Link href={`/projects/${project.slug}/`} aria-label={"Case study for "+project.title}>Case study <ArrowRight size={13}/></Link>
          {project.live && <a href={project.live} target="_blank" rel="noreferrer" aria-label={"Live site for "+project.title}>Live site</a>}
          <a href={project.repo} target="_blank" rel="noreferrer" aria-label={"Source code for "+project.title}>Source code</a>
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
  const [query, setQuery] = useState("");
  const [liveOnly, setLiveOnly] = useState(false);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const projects = projectsData.filter(p => {
    const searchable = [p.title,p.topic,p.description,...p.tech,...p.categories].join(" ").toLowerCase();
    return (category === "All" || p.categories.includes(category)) && (!liveOnly || Boolean(p.live)) && terms.every(t=>searchable.includes(t));
  });
  function clear() { setQuery(""); setCategory("All"); setLiveOnly(false); }
  return <>
    <div className="directory-tools">
      <label className="project-search">
        <Search size={17}/>
        <input aria-label="Search projects" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search projects or technologies…" />
        {query && <button type="button" aria-label="Clear project search" onClick={()=>setQuery("")}><X size={16}/></button>}
      </label>
      <label className="live-filter"><input type="checkbox" checked={liveOnly} onChange={e=>setLiveOnly(e.target.checked)}/> Live demos only</label>
    </div>
    <div role="group" aria-label="Filter projects" className="filters">
      {["All","Full-stack","AI","Frontend","Developer tools"].map(name=>
        <button key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>{name}</button>
      )}
    </div>
    <p role="status" className="directory-count">{projects.length} of {projectsData.length} projects</p>
    {projects.length ? <div className="directory">{projects.map(p => <ProjectCard project={p} key={p.slug}/>)}</div> :
      <div className="directory-empty"><h2>No matching projects</h2><p>Try another technology or clear your filters.</p><button type="button" onClick={clear}>Clear filters</button></div>}
  </>;
}
