"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SiGithub, SiLeetcode } from "react-icons/si";
import { links, portfolio } from "~/portfolio.config";
import github from "@/data/github.json";
import leetcode from "@/data/leetcode.json";
import "./activity.css";

type Activity = {start:string; counts:number[]; updatedAt:string; levels?:number[]};
const day = 86400000;
const date = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const month = new Intl.DateTimeFormat("en-GB",{month:"short",timeZone:"UTC"});
const number = (n:number) => n.toLocaleString("en-US");

function useActivity<T extends Activity>(name:string, snapshot:T) {
  const [state,setState] = useState({data:snapshot, online:false});
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      try {
        const signal = AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]);
        const res = await fetch("/api/"+name, {signal});
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!Array.isArray(data?.counts) || !data.counts.length || !data.updatedAt ||
          (name === "leetcode" && (!data.ratings?.length || !data.solved))) throw Error();
        setState({data,online:true});
      } catch {
        if (!controller.signal.aborted) setState(previous=>({...previous, online:false}));
      }
    }
    refresh();
    const id = setInterval(refresh,600000);
    document.addEventListener("visibilitychange",refresh);
    return () => {
      controller.abort();
      clearInterval(id);
      document.removeEventListener("visibilitychange",refresh);
    };
  },[name]);
  return state;
}

function Status({data, online}:{data:Activity; online:boolean}) {
  const stamp = new Date(data.updatedAt);
  return <span className="meta" title={stamp.toUTCString()}>
    {online ? "Updated" : "Saved"} {date.format(stamp)} · {stamp.toISOString().slice(11,16)} UTC
  </span>;
}

function Calendar({data, unit}:{data:Activity; unit:"contribution"|"submission"}) {
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const {counts,levels} = data;
  const start = Date.parse(data.start);
  const last = counts.length-1;
  const weeks = Math.ceil(counts.length/7);
  // Keep totals in the static HTML. Mount interactive cells only near the viewport.
  const [ready,setReady] = useState(false);
  useEffect(()=>{
    if (!("IntersectionObserver" in window)) {setReady(true);return;}
    const watcher=new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) { setReady(true); watcher.disconnect(); }
    },{rootMargin:"240px"});
    watcher.observe(frame.current!);
    return ()=>watcher.disconnect();
  },[]);
  const total = counts.reduce((a,b)=>a+b,0);

  const peak = Math.max(...counts);
  const peakIndex = counts.lastIndexOf(peak);
  useEffect(hide,[start,last]);

  function onScroll() {
    const cell = scroller.current?.querySelector<HTMLButtonElement>("button:focus");
    if (cell) inspect(cell);
    else hide();
  }

  function hide() {
    tooltip.current!.hidden = true;
  }

  function inspect(cell:HTMLButtonElement) {
    const box = frame.current!.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const viewport = scroller.current!.getBoundingClientRect();
    if (rect.right <= viewport.left || rect.left >= viewport.right) return hide();
    const tip = tooltip.current!;
    tip.textContent = cell.getAttribute("aria-label");
    tip.style.left = "clamp(111px,"+(rect.left-box.left+rect.width/2)+"px,100% - 111px)";
    const below = rect.top < 42;
    tip.classList.toggle("below",below);
    tip.style.top = (below ? rect.bottom : rect.top)-box.top+"px";
    tip.hidden = false;
  }

  function navigate(event:React.KeyboardEvent<HTMLButtonElement>, i:number) {
    const destinations:Record<string,number> = {ArrowDown:i+1,ArrowUp:i-1,ArrowLeft:i-7,ArrowRight:i+7,Home:0,End:last};
    if (event.key === "Escape") hide();
    if (!(event.key in destinations)) return;
    event.preventDefault();
    const next = Math.min(last,Math.max(0,destinations[event.key]));
    const cell = frame.current!.querySelectorAll("button")[next];
    cell.scrollIntoView({inline:"nearest",block:"nearest"});
    cell.focus({preventScroll:true});
  }

  return <figure className="calendar">
    <figcaption className="activity-row">
      <strong>{number(total)} {unit}s</strong>
      <span>{date.format(start)} – {date.format(start+last*day)}</span>
    </figcaption>
    <div className="calendar-frame" ref={frame} onPointerLeave={e=>{ if (e.pointerType==="mouse") hide(); }}>
      <div className="calendar-strip">
        <div className="weekdays" aria-hidden><span>Mon</span><span>Wed</span><span>Fri</span></div>
        <div className="calendar-scroll" ref={scroller} onScroll={onScroll}>
          <div className="calendar-inner">
            <div className="months" aria-hidden>
              {Array.from({length:weeks-1},(_,w)=>{
                const sunday = start+w*7*day;
                if (new Date(sunday).getUTCDate()>7) return null;
                return <span key={w} style={{left:w*100/weeks+"%"}}>{month.format(sunday)}</span>;
              })}
            </div>
            <div className="days" role="group" aria-label={"Daily "+unit+"s from "+date.format(start)+". Use arrow keys to explore."}
              style={{gridTemplateColumns:"repeat("+weeks+",minmax(0,1fr))",aspectRatio:weeks+" / 7"}}>
              {ready && counts.map((count,i)=>{
              const label = number(count)+" "+unit+(count===1?"":"s")+" on "+date.format(start+i*day);
              return <button key={i} aria-label={label} tabIndex={i===last?0:-1}
                data-level={levels?.[i] ?? (count===0 ? 0 : count<=2 ? 1 : count<=4 ? 2 : count<=7 ? 3 : 4)}
                onPointerEnter={e=>{ if (e.pointerType==="mouse") inspect(e.currentTarget); }} onClick={e=>inspect(e.currentTarget)}
                onFocus={e=>inspect(e.currentTarget)} onBlur={hide}
                onKeyDown={e=>navigate(e,i)}/>;
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="day-tip" role="tooltip" hidden ref={tooltip}/>
    </div>
    <div className="activity-row">
      <span>{counts.filter(Boolean).length} active days</span>
      {peak>0 && <button className="peak-day" disabled={!ready} onClick={()=>{
        const cell = scroller.current!.querySelectorAll("button")[peakIndex];
        cell.scrollIntoView({inline:"center",block:"nearest"});
        cell.focus({preventScroll:true});
        inspect(cell);
      }}>Peak {peak} · {date.format(start+peakIndex*day)}</button>}
      <span className="legend">Less {[0,1,2,3,4].map(level=><i data-level={level} key={level}/>)} More</span>
    </div>
  </figure>;
}

export function GithubGraph() {
  const feed = useActivity("github",github);
  return <div className="activity reveal">
    <div className="activity-row">
      <a href={links.GitHub}><SiGithub/>@{portfolio.handles.github}<ArrowUpRight size={14}/></a>
      <Status {...feed}/>
    </div>
    <Calendar data={feed.data} unit="contribution"/>
  </div>;
}

function RatingChart({ratings}:{ratings:typeof leetcode.ratings}) {
  const [selected,select] = useState<number|null>(null);
  const active = ratings[selected ?? -1] ?? ratings[ratings.length-1];
  const values = ratings.map(r=>r.rating);
  const low = Math.floor(Math.min(...values)/100)*100;
  const high = Math.max(low+100,Math.ceil(Math.max(...values)/100)*100);
  const points = ratings.map((r,i)=>({
    ...r, x:ratings.length===1 ? 50 : 100*i/(ratings.length-1), y:100*(high-r.rating)/(high-low)
  }));
  const ticks = [high,Math.round((low+high)/2),low];
  return <figure className="rating" onPointerLeave={e=>{ if (e.pointerType==="mouse") select(null); }}>
    <figcaption className="activity-row">
      <strong>Contest rating</strong>
      <span>{active.title} · {date.format(Date.parse(active.date))} · <b>{number(active.rating)}</b></span>
    </figcaption>
    <div className="plot">
      {ticks.map((n,i)=><span key={n} style={{top:i*50+"%"}}>{number(n)}</span>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <polyline points={points.map(p=>p.x+","+p.y).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
      </svg>
      {points.map((p,i)=><button key={p.title} style={{left:p.x+"%",top:p.y+"%"}}
        aria-label={p.title+", "+date.format(Date.parse(p.date))+", rating "+number(p.rating)}
        aria-pressed={active===ratings[i]} onPointerEnter={e=>{ if (e.pointerType==="mouse") select(i); }} onFocus={()=>select(i)}
        onClick={()=>select(i)} onBlur={()=>select(null)}/>)}
    </div>
    <div className="activity-row plot-dates">
      <span>{date.format(Date.parse(points[0].date))}</span><span>{date.format(Date.parse(points[points.length-1].date))}</span>
    </div>
  </figure>;
}

export function LeetCodeActivity() {
  const feed = useActivity("leetcode",leetcode);
  const {solved,rating,ratings,contests} = feed.data;
  return <div className="activity leetcode reveal">
    <div className="activity-row">
      <a href={links.LeetCode}><SiLeetcode/>LeetCode · {portfolio.handles.leetcode}<ArrowUpRight size={14}/></a>
      <Status {...feed}/>
    </div>
    <dl className="numbers">
      {[["Solved",solved.All],["Rating",rating],["Peak",Math.max(...ratings.map(c=>c.rating))],["Contests",contests]].map(([label,n])=>
        <div key={label}><dt>{label}</dt><dd>{number(Number(n))}</dd></div>)}
    </dl>
    <p className="difficulty">{solved.Easy} easy · {solved.Medium} medium · {solved.Hard} hard</p>
    <RatingChart ratings={ratings}/>
    <Calendar data={feed.data} unit="submission"/>
  </div>;
}
