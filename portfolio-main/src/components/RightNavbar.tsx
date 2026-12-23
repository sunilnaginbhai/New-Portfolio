"use client";


import { useEffect, useState } from "react";

import { sections as links } from "~/portfolio.config";

export function RightNavbar() {

  const [activeSection, setActiveSection] = useState<string | null>(null);
  useEffect(() => {
    const ids = links.map((l) => l.href.slice(1));

    // Plain geometry rather than an observer band: a short section can sit
    // entirely inside an IntersectionObserver's dead zone and never register.
    // The active one is simply the last whose top has scrolled past the header.
    const sync = () => {
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) current = ids.at(-1) ?? null;
      setActiveSection(current);
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);



  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none hidden lg:block"
      style={{ width: 'calc(100vw - var(--removed-body-scroll-bar-size, 0px))' }}
    >
      <nav aria-label="Portfolio sections" className="absolute index-nav pointer-events-auto flex flex-col gap-4 mt-2">
        <p className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 dark:text-zinc-400 uppercase mb-1">Index</p>
        {links.map((link) => {
          const isActive = activeSection === link.href.slice(1);
          return (
            <a aria-current={isActive ? "location" : undefined}
              key={link.name}
              href={link.href}
              className={`text-[12px] font-medium tracking-[0.05em] transition-all duration-300 ease-out flex items-center gap-3 ${isActive
                  ? "text-zinc-800 dark:text-zinc-200"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
                }`}
            >
              <span className={`h-[1px] transition-all duration-300 ease-out ${isActive
                  ? "w-3 bg-zinc-400 dark:bg-zinc-600"
                  : "w-0 bg-transparent"
                }`} />
              {link.name}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
