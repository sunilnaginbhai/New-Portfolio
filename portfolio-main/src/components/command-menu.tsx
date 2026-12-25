"use client";

import { useRef, useEffect, useState } from "react";
import { Search, X, Copy, Check } from "lucide-react";
import { sections, portfolio } from "~/portfolio.config";
import { skills } from "@/data/skills";
import { projectsData } from "@/data/projectsData";

const keywords:Record<string,string>={
  "#dsa":"leetcode codeforces competitive programming rating",
  "#notes":"puls zevyq signalforge", "#education":"college modasa school vidyalaya sheryians cgpa cpi spi 8.40",
  "#projects":"case studies portfolio live demos source code",
  "#certificates":"certificates ibm hackerrank google promptwaves", "#github":"contributions activity"
};
const commands = [
  ...sections.map(s=>({...s,kind:"Section",tags:keywords[s.href]||""})),
  ...skills.map(group=>({name:group.title,href:"#"+group.id,kind:"Skills",tags:group.items.join(" ")})),
  ...projectsData.map(p=>({name:p.title,href:"/projects/"+p.slug+"/",kind:"Project",tags:p.tech.join(" ")})),
  {name:"Resume",href:portfolio.resume,kind:"PDF",tags:"cv"},
  {name:"Send an email",href:"mailto:"+portfolio.email,kind:"Contact",tags:"mail"},
];

export function CommandMenu(){
  const ref=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const [query,setQuery]=useState("");
  const [active,select]=useState(0);
  const term=query.toLowerCase().trim();
  const results=commands.filter(c=>term.split(/\s+/).every(word=>
    (c.name+" "+c.tags).toLowerCase().includes(word)
  )).sort((a,b)=>Number(b.name.toLowerCase().startsWith(term))-Number(a.name.toLowerCase().startsWith(term)));
  function open(){
    ref.current?.showModal();
    input.current?.focus({preventScroll:true});
  }
  function reset(value:string){
    setQuery(value);
    select(0);
    ref.current?.querySelector(".matches")?.scrollTo(0,0);
  }
  useEffect(()=>{
    function toggle(e:KeyboardEvent){
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){
        e.preventDefault();
        if(ref.current?.open) ref.current.close();
        else if(!document.querySelector("dialog[open]")) open();
      }
    }
    const viewport=window.visualViewport;
    function resize(){
      if (viewport) ref.current?.style.setProperty("--available", Math.max(145,viewport.height-50)+"px");
    }
    resize();
    viewport?.addEventListener("resize",resize);
    window.addEventListener("keydown",toggle);
    return ()=>{
      viewport?.removeEventListener("resize",resize);
      window.removeEventListener("keydown",toggle);
    };
  },[]);
  return <>
    <button aria-label="Search portfolio" aria-keyshortcuts="Control+k Meta+k" className="search" onClick={open}>
      <Search size={16}/><kbd>Ctrl K</kbd>
    </button>
    <dialog className="finder" data-lenis-prevent ref={ref} aria-label="Portfolio search"
      onClose={()=>reset("")} onClick={e=>{if(e.target===ref.current) ref.current.close()}}>
      <div className="find-head">
        <div className="find-box">
          <Search size={18}/>
          <input ref={input} role="combobox" aria-expanded="true" aria-controls="matches" autoComplete="off"
            aria-activedescendant={results.length?"match-"+active:undefined} enterKeyHint="go"
            aria-label="Search sections and projects" placeholder="Search portfolio…" value={query}
            onChange={e=>reset(e.target.value)} onKeyDown={e=>{
              if(e.nativeEvent.isComposing||!results.length) return;
              if(e.key==="Enter"){
                e.preventDefault();
                document.getElementById("match-"+active)?.click();
              } else if(e.key==="ArrowDown"||e.key==="ArrowUp"){
                e.preventDefault();
                const next=(active+(e.key==="ArrowDown"?1:-1)+results.length)%results.length;
                select(next);
                document.getElementById("match-"+next)?.scrollIntoView({block:"nearest"});
              }
            }}/>
          {query&&<button aria-label="Clear search" onClick={()=>{reset("");input.current?.focus()}}><X size={16}/></button>}
        </div>
        <button className="close-find" aria-label="Close search" onClick={()=>ref.current?.close()}>Close</button>
      </div>
      <div className="matches" id="matches" role="listbox" aria-label="Results">
        {results.map((c,i)=><a key={c.href} id={"match-"+i} role="option" tabIndex={-1} aria-selected={i===active}
          onPointerMove={e=>{if(e.pointerType==="mouse") select(i)}} href={c.href} onClick={()=>ref.current?.close()}>
          {c.name}<small>{c.kind}</small></a>)}
      </div>
      {!results.length&&<p className="empty" role="status">No matches. Try “React” or “LeetCode”.</p>}
      <div className="find-foot"><span>{results.length} results</span><span>↑ ↓ Navigate　 Enter Open　 Esc Close</span></div>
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

