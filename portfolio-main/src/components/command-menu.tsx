"use client";

import { useRef, useEffect, useState } from "react";
import { Search, X, Copy, Check } from "lucide-react";
import { sections, portfolio } from "~/portfolio.config";
import { projectsData } from "@/data/projectsData";

const commands = [
  ...sections,
  ...projectsData.map(p => ({name:p.title,href:"/projects/"+p.slug+"/"})),
  {name:"Resume",href:portfolio.resume},
  {name:"Send an email",href:"mailto:"+portfolio.email},
];

export function CommandMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const results = commands.filter(c => c.name.toLowerCase().includes(query.toLowerCase().trim()));
  useEffect(() => {
    function toggle(e:KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (ref.current?.open) ref.current.close();
        else ref.current?.showModal();
      }
    }
    window.addEventListener("keydown",toggle);
    return () => window.removeEventListener("keydown",toggle);
  },[]);
  return <>
    <button aria-label="Search portfolio" aria-keyshortcuts="Control+k Meta+k" className="search" onClick={() => ref.current?.showModal()}>
      <Search size={15}/><kbd>Ctrl K</kbd>
    </button>
    <dialog data-lenis-prevent ref={ref} aria-label="Portfolio search" onClose={()=>setQuery("")}
      onClick={e => { if(e.target===ref.current) ref.current.close(); }}
      onKeyDown={e=>{
        const rows = Array.from(ref.current!.querySelectorAll<HTMLElement>("input, a"));
        const index = rows.indexOf(document.activeElement as HTMLElement);
        if (e.key==="Enter" && index===0) { e.preventDefault(); rows[1]?.click(); }
        if (e.key==="ArrowDown" || e.key==="ArrowUp") {
          e.preventDefault();
          rows[(index+(e.key==="ArrowDown" ? 1 : -1)+rows.length)%rows.length]?.focus();
        }
      }}>
      <div className="p-3">
        <div className="flex items-center gap-2">
          <Search size={16}/>
          <input autoFocus aria-label="Search sections and projects" placeholder="Find a section or project…" className="grow min-w-0 py-2" value={query} onChange={e=>setQuery(e.target.value)}/>
          <button aria-label="Close search" onClick={()=>ref.current?.close()}><X size={18}/></button>
        </div>
        {results.map(c=><a key={c.href} href={c.href} onClick={()=>ref.current?.close()}>{c.name}</a>)}
        {!results.length && <p className="p-4">No matching section or project.</p>}
      </div>
    </dialog>
  </>;
}

export function CopyEmail() {
  const [status,setStatus] = useState("");
  useEffect(() => {
    if(!status) return;
    const timeout = setTimeout(()=>setStatus(""),3000);
    return () => clearTimeout(timeout);
  },[status]);
  return <button className="copy" aria-label="Copy email address" onClick={async()=>{
    try { await navigator.clipboard.writeText(portfolio.email); setStatus("Copied"); }
    catch { setStatus("Select the address to copy it"); }
  }}>{status==="Copied" ? <Check size={15}/> : <Copy size={15}/>}<span role="status">{status}</span></button>;
}
