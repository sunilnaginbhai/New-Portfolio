"use client";

import type Lenis from "lenis";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function Motion() {
  const pathname = usePathname();
  const progressBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let generation = 0;
    async function configure() {
      const version = ++generation;
      dispose?.();
      dispose = undefined;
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
      document.querySelectorAll(".heading, .reveal, .entry, .study, .project .caption, .graduate").forEach(el => observer.observe(el));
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
    return () => { generation++; dispose?.(); reduced.removeEventListener("change",configure); };
  },[pathname]);
  // Keep these enhancements independent of the smooth-scroll library.
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const banner = document.querySelector<HTMLElement>(".banner");
    let bannerVisible = true;
    let scrollFrame = 0;
    let pointerFrame = 0;
    let active: HTMLElement | null = null;
    let pending: HTMLElement | null = null;
    let pointerX = 0, pointerY = 0;

    const paintProgress = () => {
      scrollFrame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${fraction})`;
    };
    const scheduleProgress = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(paintProgress);
    };
    const pageSize = new ResizeObserver(scheduleProgress);
    pageSize.observe(document.body);

    const reset = (node: HTMLElement | null) => {
      if (!node) return;
      node.classList.remove("vfx-active");
      for (const name of ["--vfx-x", "--vfx-y", "--vfx-dx", "--vfx-dy"]) node.style.removeProperty(name);
    };
    const clearPointer = () => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      pending = null;
      reset(active);
      active = null;
    };
    const paintPointer = () => {
      pointerFrame = 0;
      if (active !== pending) {
        reset(active);
        active = pending;
      }
      if (!active) return;
      const bounds = active.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const clamp = (v: number) => Math.max(0, Math.min(1, v));
      const x = clamp((pointerX - bounds.left) / bounds.width);
      const y = clamp((pointerY - bounds.top) / bounds.height);
      active.style.setProperty("--vfx-x", `${x * 100}%`);
      active.style.setProperty("--vfx-y", `${y * 100}%`);
      active.style.setProperty("--vfx-dx", `${(x - .5) * 12}px`);
      active.style.setProperty("--vfx-dy", `${(y - .5) * 8}px`);
      active.classList.add("vfx-active");
    };
    const onPointer = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches || event.pointerType === "touch" ||
          !(event.target instanceof Element) || event.target.closest("dialog")) {
        clearPointer();
        return;
      }
      pending = event.target.closest<HTMLElement>(".banner, .project .preview, .project .showcase");
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(paintPointer);
    };

    const syncBanner = () => banner?.classList.toggle("vfx-paused", !bannerVisible || document.hidden);
    const visibility = () => { syncBanner(); clearPointer(); };
    const bannerObserver = new IntersectionObserver(([entry]) => {
      bannerVisible = entry.isIntersecting;
      syncBanner();
    });
    if (banner) bannerObserver.observe(banner);

    scheduleProgress();
    syncBanner();
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("resize", scheduleProgress);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", clearPointer);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", clearPointer);
    reduced.addEventListener("change", clearPointer);
    fine.addEventListener("change", clearPointer);
    return () => {
      cancelAnimationFrame(scrollFrame);
      clearPointer();
      pageSize.disconnect();
      bannerObserver.disconnect();
      banner?.classList.remove("vfx-paused");
      window.removeEventListener("scroll", scheduleProgress);
      window.removeEventListener("resize", scheduleProgress);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", clearPointer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", clearPointer);
      reduced.removeEventListener("change", clearPointer);
      fine.removeEventListener("change", clearPointer);
    };
  }, [pathname]);

  return <div ref={progressBar} className="motion-progress" aria-hidden="true" />;
}
