"use client";

import {useState} from "react";

const sorted = [2,5,9,12,18,23,31,42,56,68];
function trace(target:number) {
  const steps = [];
  let lo=0, hi=sorted.length-1;
  while (lo<=hi) {
    const mid=Math.floor((lo+hi)/2);
    steps.push({lo,hi,mid});
    if (sorted[mid]===target) break;
    if (sorted[mid]<target) lo=mid+1;
    else hi=mid-1;
  }
  return steps;
}

export function Practice(){
  const [target,setTarget]=useState(42);
  const [step,setStep]=useState(0);
  const steps=trace(target);
  const {lo,hi,mid}=steps[step];
  const value=sorted[mid];
  const done=value===target;
  return <div className="practice">
    <h3>Binary search</h3>
    <p>Pick a number. Each comparison rules out half the remaining list.</p>
    <div className="sequence" role="group" aria-label="Choose a target">
      {sorted.map((n,i)=><button key={n} aria-pressed={n===target} data-state={i===mid?"mid":i<lo||i>hi?"out":"in"}
        onClick={()=>{setStep(0);setTarget(n)}}>{n}</button>)}
    </div>
    <p aria-live="polite">{done ? "Found "+target+" at index "+mid+" in "+(step+1)+(step?" comparisons.":" comparison.") :
      value+(value<target?" is smaller than ":" is larger than ")+target+". Search the "+(value<target?"right":"left")+" half."}</p>
    <div className="stepper">
      <button disabled={!step} onClick={()=>setStep(step-1)}>Back</button>
      <button onClick={()=>setStep(done?0:step+1)}>{done?"Restart":"Next step"}</button>
      <span className="meta">Step {step+1} / {steps.length}</span>
    </div>
  </div>;
}
