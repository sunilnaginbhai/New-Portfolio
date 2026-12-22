import Image from "next/image";
import { ArrowUpRight, Mail, FileText, School, Layers } from "lucide-react";
import { skills } from "@/data/skills";
import type { IconType } from "react-icons";
import { SiHtml5, SiCss, SiJavascript, SiTypescript, SiReact, SiNextdotjs, SiTailwindcss, SiBootstrap, SiRedux, SiVite, SiReactrouter, SiGithub, SiLeetcode, SiCodeforces } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { portfolio, links } from "~/portfolio.config";
import { Scenes } from "@/components/Scenes";
import { ThemeToggle } from "@/components/theme-toggle";
import { CommandMenu, CopyEmail } from "@/components/command-menu";
import { RightNavbar } from "@/components/RightNavbar";
import { GithubGraph, LeetCodeActivity } from "@/components/GithubGraph";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import SoftPillButton from "@/components/pixel-perfect/soft-pill-button";

const profiles = { GitHub:SiGithub, LinkedIn:FaLinkedin, LeetCode:SiLeetcode, Codeforces:SiCodeforces };
const frontendIcons:Record<string,IconType> = {
  HTML:SiHtml5, CSS:SiCss, JavaScript:SiJavascript, TypeScript:SiTypescript,
  React:SiReact, "Next.js":SiNextdotjs, "Tailwind CSS":SiTailwindcss, Bootstrap:SiBootstrap,
  Redux:SiRedux, Vite:SiVite, "React Router":SiReactrouter
};
const certificates = [
  ["promptwaves","PromptWaves","Signal in the Noise · Participation","promptwaves.webp"],
  ["ibm","IBM SkillsBuild","Applied Data Science with Python","Completion%20Certificate%20_%20SkillsBuild.pdf"],
  ["google","Google","Fund My Crazy: Build Night Edition","Google%20fund%20my%20crazy%20certificate%20Sunil%20Naginbhai%202.pdf"],
  ["hackerrank","HackerRank","Problem Solving (Basic)","https://www.hackerrank.com/certificates/79249cd999e4"],
];
const statement = "I built two ways to work with AI. Zevyq keeps conversations together by project. Puls runs in my terminal.";

function Section({id,title,children}:{id:string;title:string;children:React.ReactNode}) {
  return <section id={id} tabIndex={-1}>
    <h2 className="heading ruled"><span>{title}</span></h2>
    <div className="section-body">{children}</div>
  </section>;
}

export default function Home() {
  return <>
    <a href="#projects" className="skip">Skip to projects</a>
    <RightNavbar />
    <main className="sheet" id="top" tabIndex={-1}>
      <Scenes/>
      <header className="profile ruled">
        <div className="avatar">
          <Image src={portfolio.portrait} alt={portfolio.name} width={160} height={160} preload/>
        </div>
        <div className="identity"><h1>{portfolio.name}</h1><p>{portfolio.location}</p></div>
        <div className="controls"><CommandMenu/><ThemeToggle/></div>
      </header>

      <div className="intro">
        <p>{portfolio.tagline}. I study computer engineering at Government Engineering College, Modasa.</p>
        <a className="graduate" href="https://www.aspireleaders.org/program/aspire-leaders-program/">
          <Image src="/assets/images/featured/aspire.png" alt="" width={34} height={34}/>
          <span>Aspire Leaders Program (ALP) <strong>2026 Graduate</strong></span>
          <ArrowUpRight size={15}/>
        </a>
        <ul>
          <li>I build web apps with React, TypeScript and Node.js.</li>
          <li>My latest projects are <a href="/projects/zevyq/">Zevyq</a> and <a href="/projects/puls-cli/">Puls-CLI Agent</a>.</li>
          <li>I practise algorithms in C++ on LeetCode and Codeforces.</li>
        </ul>
        <div className="actions">
          <SoftPillButton as="a" href={portfolio.resume} target="_blank" rel="noreferrer" variant="primary"><FileText/>View resume</SoftPillButton>
          <SoftPillButton as="a" href={"mailto:"+portfolio.email}><Mail/>Send an email</SoftPillButton>
        </div>
        <div className="mt-3" />
        <div className="actions">
          {(Object.keys(profiles) as (keyof typeof profiles)[]).map(name=>{
            const Icon = profiles[name];
            return <SoftPillButton as="a" key={name} href={links[name]} target="_blank" rel="noreferrer">
              <Icon/>{name}
            </SoftPillButton>;
          })}
        </div>
      </div>

      <Section id="github" title="GitHub Activity"><GithubGraph/></Section>
      <Section id="dsa" title="DSA &amp; Competitive Programming">
        <LeetCodeActivity/>
        <a className="entry" href={links.Codeforces}>
          <div><h3><SiCodeforces/> Codeforces · {portfolio.handles.codeforces}</h3><p>500 rating · Newbie · December 2026</p></div>
          <ArrowUpRight size={17}/>
        </a>
      </Section>
      <Section id="hackathons" title="Hackathons">
        <a className="entry" href="/projects/kyrix/"><div><h3>Ryze Hacks 2026</h3><p>KYRIX · Student Wellbeing &amp; Productivity</p></div><ArrowUpRight size={17}/></a>
        <a className="entry" href="/projects/signalforge/"><div><h3>PromptWaves 2026</h3><p>SignalForge AI · Signal in the Noise</p></div><ArrowUpRight size={17}/></a>
      </Section>
      <Section id="skills" title="Skills">
        {skills.map(({id,title,items})=><div key={id} id={id} tabIndex={-1} className="skills reveal">
          <h3>{title}</h3>
          <ul>{items.map(item=>{
            const Icon = frontendIcons[item] ?? Layers;
            return <li key={item}>{id==="frontend" && <Icon aria-hidden="true" size={22}/>}{item}</li>;
          })}</ul>
        </div>)}
      </Section>
      <Section id="projects" title="Projects">
        <p className="statement">{statement.split(" ").map((word,i)=><span key={i}>{word} </span>)}</p>
        <ProjectsGrid/>
      </Section>
      <Section id="notes" title="Project notes">
        <details><summary>How does Puls handle a rejected edit?</summary>
          <p>The useful test is what’s left on disk. I ask Puls to create a file in an empty folder, decline the change, then check that the folder is still empty. <a href="https://github.com/sunilnaginbhai/puls-Ai-Agent-CLI-/tree/main/tests">Browse the tests</a></p>
        </details>
        <details><summary>What happens when a Zevyq reply cuts off?</summary>
          <p>A stream can start successfully and still fail halfway through. Zevyq’s conversation tests simulate a model so the same failure can be reproduced without waiting for a real outage. <a href="/projects/zevyq/">Explore Zevyq</a></p>
        </details>
        <details><summary>Why does SignalForge need a cutoff date?</summary>
          <p>When I look back at a market event, it’s easy to use information that came out later. I set a date and check which sources were available at the time. <a href="/projects/signalforge/">Explore SignalForge</a></p>
        </details>
      </Section>
      <Section id="education" title="Education">
        <a className="study" href="https://www.gecmodasa.ac.in/">
          <Image src="/assets/images/featured/collegelogo.png" width={54} height={54} alt=""/>
          <div><h3>Government Engineering College, Modasa</h3>
            <p>B.E. in Computer Engineering · Gujarat Technological University</p>
            <p className="meta">June 2025 – May 2029 (expected)</p></div>
          <ArrowUpRight size={16}/>
        </a>
        <a className="study" href="https://sheryians.com/courses/69aaf85ed2c69a507ba793ad">
          <Image src="/assets/images/featured/coding.webp" width={54} height={54} alt=""/>
          <div><h3>Sheryians Coding School</h3><p>Student, Cohort 3.0</p></div>
          <ArrowUpRight size={16}/>
        </a>
        <div className="study school">
          <span className="school-icon" aria-hidden="true"><School size={26}/></span>
          <div><h3>C. N. Vidyalaya, Kapadvanj</h3><p>Completed 12th standard</p></div>
        </div>
      </Section>
      <Section id="certificates" title="Certifications">
        <div className="certificates">
          {certificates.map(([id,name,description,file])=>
            <a key={id} className="reveal" href={file.startsWith("https://") ? file : "/assets/images/certificates/"+file} target="_blank" rel="noreferrer">
              <Image src={`/assets/images/certificates/${id}.webp`} width={640} height={450} alt={name+" certificate"}/>
              <h3>{name} <ArrowUpRight size={14}/></h3>
              <p>{description}</p>
            </a>)}
        </div>
        <a href={portfolio.resume} className="entry" target="_blank" rel="noreferrer">
          <div><h3>IBM SkillsBuild</h3><p>Introduction to Generative AI · Listed on my résumé</p></div><FileText size={17}/>
        </a>
        <a href={links.LinkedIn+"details/certifications/"} className="entry" target="_blank" rel="noreferrer">
          <h3>Licenses and certifications on LinkedIn</h3><ArrowUpRight size={17}/>
        </a>
      </Section>
      <Section id="contact" title="Contact">
        <p>I’m looking for a software engineering internship. You can reach me by email or on <a className="underline" href={links.LinkedIn}>LinkedIn</a>.</p>
        <div className="email"><a href={"mailto:"+portfolio.email}>{portfolio.email}</a><CopyEmail/></div>
      </Section>
      <footer className="ruled"><a href={portfolio.repo}><SiGithub/> Source on GitHub</a><a href="#top">Back to top ↑</a></footer>
    </main>
  </>;
}
