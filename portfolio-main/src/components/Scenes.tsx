"use client";


import { useEffect, useRef, useState } from "react";
import { CurrentTime } from "./CurrentTime";
import { BannerParticles } from "./BannerParticles";


const scenes = ["Daylight","Sunset","Moonlight","Aurora"];
export function Scenes() {
  const [scene,choose] = useState("Auto");
  const glow = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(()=>{
      if (document.hidden || reduced.matches) return;
      choose(current=>{
        const index = current==="Auto" ? (document.documentElement.classList.contains("dark") ? 2 : 0) : scenes.indexOf(current);
        return scenes[(index+1)%scenes.length];
      });
    },12000);
    return ()=>window.clearInterval(timer);
  },[]);
  useEffect(()=>{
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
  },[]);
  return <>
    <div className="cursor-light" ref={glow} aria-hidden/>
    <div className="banner ruled" data-scene={scene}>
      <div className="landscape">
        {(["light","dark"] as const).map(tone=><img key={tone}
          src={"/media/meadow-"+tone+"-720.webp"}
          srcSet={"/media/meadow-"+tone+"-720.webp 720w, /media/meadow-"+tone+"-1440.webp 1440w"}
          sizes="(max-width: 760px) 100vw, 980px" width={1440} height={480}
          fetchPriority={tone==="light"?"high":"low"} alt=""
          className={"absolute inset-0 size-full object-cover "+(tone==="light"?"daylight":"night")}/>)}
        <div className="sky"/>
      </div>
      <BannerParticles/>
      <div className="clock" title="Local time in Gujarat, India"><CurrentTime/></div>
    </div>
  </>;
}
