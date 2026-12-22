"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CurrentTime } from "./CurrentTime";
import { BannerParticles } from "./BannerParticles";
import { ChevronDown, Pause, Play } from "lucide-react";

const scenes = ["Auto","Daylight","Sunset","Moonlight","Aurora"];
export function Scenes() {
  const [scene,choose] = useState("Auto");
  const [paused,pause] = useState(false);
  const glow = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    try {
      const saved = localStorage.getItem("banner-scene");
      if (saved && scenes.includes(saved)) choose(saved);
      pause(localStorage.getItem("still")==="true");
    } catch {}
  },[]);
  useEffect(()=>{
    document.body.toggleAttribute("data-still",paused);
    if (paused) return;
    const allowed = matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)");
    const node = glow.current!;
    let frame=0;
    function track(e:PointerEvent){
      if (!allowed.matches || e.pointerType==="touch") return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        node.style.transform="translate3d("+e.clientX+"px,"+e.clientY+"px,0)";
        node.style.opacity="1";
        node.classList.toggle("over",!!(e.target as Element)?.closest("a,button,summary,select"));
      });
    }
    const leave=()=>{node.style.opacity="0"};
    window.addEventListener("pointermove",track);
    document.documentElement.addEventListener("pointerleave",leave);
    return ()=>{
      cancelAnimationFrame(frame);
      leave();
      window.removeEventListener("pointermove",track);
      document.documentElement.removeEventListener("pointerleave",leave);
    };
  },[paused]);
  return <>
    <div className="cursor-light" ref={glow} aria-hidden/>
    <div className="banner ruled" data-scene={scene}>
      <div className="landscape">
        <Image src="/banner-light.jpg" fill alt="" className="object-cover daylight" preload/>
        <Image src="/banner-dark.webp" fill alt="" className="object-cover night" preload/>
        <div className="sky"/>
      </div>
      <BannerParticles/>
      <div className="scene-tools">
        <label>Scene <select aria-label="Banner scene" value={scene} onChange={e=>{
          choose(e.target.value);
          try {localStorage.setItem("banner-scene",e.target.value)} catch {}
        }}>{scenes.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={13}/></label>
        <button aria-label={paused?"Resume effects":"Pause effects"} onClick={()=>{
          pause(!paused);
          try {localStorage.setItem("still",String(!paused))} catch {}
        }}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>
      </div>
      <div className="clock" title="Local time in Gujarat, India"><CurrentTime/></div>
    </div>
  </>;
}
