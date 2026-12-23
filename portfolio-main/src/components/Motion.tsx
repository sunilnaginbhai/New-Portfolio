"use client";

import type Lenis from "lenis";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function Motion() {
  const pathname = usePathname();
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let generation = 0;
    async function configure() {
      const version = ++generation;
      dispose?.();
      if (reduced.matches) return;
      const {default: SmoothScroll} = await import("lenis");
      if (version !== generation) return;
      const lenis:Lenis = new SmoothScroll({ autoRaf: true, lerp: .115, smoothWheel: true });
      function jump(event: MouseEvent) {
        if (event.defaultPrevented || event.button || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
        const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link || !link.hash) return;
        const section = document.getElementById(link.hash.slice(1));
        if (!section) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null,"",link.hash);
        lenis.scrollTo(section, { offset: -22, duration: 1, onComplete: () => section.focus({preventScroll:true}) });
      }

      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("arrived");
          observer.unobserve(entry.target);
        }
      });
      document.querySelectorAll(".heading, .reveal").forEach(el => observer.observe(el));
      const cards = Array.from(document.querySelectorAll<HTMLElement>(".stack-card"));
      const statement = document.querySelector<HTMLElement>(".statement");
      const words = statement?.querySelectorAll<HTMLElement>("span");
      const clamp = (n:number) => Math.max(0,Math.min(1,n));
      function paint() {
        const height = innerHeight;
        if (statement && words) {
          const y = statement.getBoundingClientRect().top;
          const progress = clamp((height * .92 - y)/(height * .46));
          words.forEach((word,i) => {
            word.style.opacity = String(.35 + .65 * clamp(progress * (words.length+2) - i));
          });
        }
        const boxes = cards.map(card => card.getBoundingClientRect());
        cards.slice(0,-1).forEach((card,i) => {
          const p = clamp(1 - (boxes[i+1].top - boxes[i].top) / boxes[i].height);
          card.style.setProperty("--overlap",String(p));
        });
      }
      paint();
      lenis.on("scroll",paint);
      window.addEventListener("resize",paint);
      document.addEventListener("click",jump);
      dispose = () => {
        observer.disconnect();
        lenis.destroy();
        window.removeEventListener("resize",paint);
        document.removeEventListener("click",jump);
        words?.forEach(w => w.style.removeProperty("opacity"));
        cards.forEach(c => c.style.removeProperty("--overlap"));
      };
    }
    configure();
    reduced.addEventListener("change",configure);
    return () => { dispose?.(); reduced.removeEventListener("change",configure); };
  },[pathname]);
  return null;
}
