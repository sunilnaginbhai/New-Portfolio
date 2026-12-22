"use client";

import { useEffect, useRef, useState } from "react";
import { portfolio } from "~/portfolio.config";

const monthInIndia = new Intl.DateTimeFormat("en-US", { timeZone:portfolio.timeZone, month:"numeric" });

export function seasonFor(month:number) {
  if (month >= 3 && month <= 5) return "summer";
  if (month >= 6 && month <= 10) return "monsoon";
  return "winter";
}

export function BannerParticles() {
  const [season,setSeason] = useState("");
  const layer = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const sync = () => setSeason(seasonFor(Number(monthInIndia.format(new Date()))));
    sync();
    const timer = setInterval(sync,60000);
    document.addEventListener("visibilitychange",sync);
    const observer = new IntersectionObserver(([entry])=>{
      entry.target.classList.toggle("paused",!entry.isIntersecting);
    });
    observer.observe(layer.current!);
    return ()=>{
      observer.disconnect();
      clearInterval(timer);
      document.removeEventListener("visibilitychange",sync);
    };
  },[]);
  return <div className="weather" ref={layer} aria-hidden="true" data-season={season}>
    {Array.from({length:48},(_,i)=><i key={i} style={{
      left:(i*37%109)+"%",animationDelay:-(i*0.71)+"s",
      animationDuration: (season==="monsoon" ? .8+i%6*.085 : 7+i%9)+"s",
      opacity: .25+i%5*.14
    }}/>)}
  </div>;
}
