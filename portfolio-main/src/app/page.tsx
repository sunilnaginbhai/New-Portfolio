import Image from "next/image";
import { ArrowUpRight, Mail, FileText } from "lucide-react";
import { SiGithub, SiLeetcode, SiCodeforces } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { portfolio, links } from "~/portfolio.config";
import { BannerParticles } from "@/components/BannerParticles";
import { CurrentTime } from "@/components/CurrentTime";
import { ThemeToggle } from "@/components/theme-toggle";
import { CommandMenu, CopyEmail } from "@/components/command-menu";
import { RightNavbar } from "@/components/RightNavbar";
import { GithubGraph, LeetCodeActivity } from "@/components/GithubGraph";
import { ExperienceList } from "@/components/ExperienceList";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import SoftPillButton from "@/components/pixel-perfect/soft-pill-button";

const profiles = { GitHub:SiGithub, LinkedIn:FaLinkedin, LeetCode:SiLeetcode, Codeforces:SiCodeforces };
const skills = [
  ["Languages","C++","JavaScript","TypeScript","Python","SQL","Java"],
  ["Frontend","React","Next.js","HTML","CSS","Tailwind","Vite"],
  ["Backend & data","Node.js","Express","REST APIs","MongoDB","MySQL"],
  ["Tools","Git","GitHub Actions","Docker","Jest","Postman"],
];
const certificates = [
  ["promptwaves","PromptWaves","Signal in the Noise · Participation","promptwaves.webp"],
  ["ibm","IBM SkillsBuild","Applied Data Science with Python","Completion%20Certificate%20_%20SkillsBuild.pdf"],
  ["google","Google","Fund My Crazy: Build Night Edition","Google%20fund%20my%20crazy%20certificate%20Sunil%20Naginbhai%202.pdf"],
  ["hackerrank","HackerRank","Problem Solving (Basic)","https://www.hackerrank.com/certificates/79249cd999e4"],
];
const statement = "I built KYRIX around one question. If I have half an hour to study tonight, where should I start?";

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
      <div className="banner ruled">
        <Image src="/banner-light.jpg" fill alt="" className="object-cover dark:hidden" preload/>
        <Image src="/banner-dark.jpg" fill alt="" className="object-cover hidden dark:block" preload/>
        <BannerParticles/>
        <div className="clock" title="Local time in Gujarat, India"><CurrentTime /></div>
      </div>
      <header className="profile ruled">
        <div className="avatar">
          <Image src={portfolio.portrait} alt={portfolio.name} width={160} height={160} preload/>
        </div>
        <div className="identity"><h1>{portfolio.name}</h1><p>{portfolio.location}</p></div>
        <div className="controls"><CommandMenu/><ThemeToggle/></div>
      </header>

      <div className="intro">
        <p>{portfolio.tagline}. I study computer engineering at Government Engineering College, Modasa.</p>
        <ul>
          <li>I build web apps with React, TypeScript and Node.js.</li>
          <li>My latest projects include <a href="/projects/kyrix/">KYRIX</a>, a study planner, and <a href="/projects/cartograph/">CartoGraph</a>, a tool for exploring code.</li>
          <li>I practise algorithms in C++ on LeetCode and Codeforces.</li>
        </ul>
        <div className="actions">
          <SoftPillButton as="a" href={portfolio.resume} target="_blank" rel="noreferrer" variant="primary"><FileText/>View resume</SoftPillButton>
          <SoftPillButton as="a" href={"mailto:"+portfolio.email}><Mail/>Send an email</SoftPillButton>
        </div>
        <p className="social-label">Here are my <b>socials</b></p>
        <div className="actions">
          {(Object.keys(profiles) as (keyof typeof profiles)[]).map(name=>{
            const Icon = profiles[name];
            return <SoftPillButton as="a" key={name} href={links[name]} target="_blank" rel="noreferrer">
              <Icon/>{name}
            </SoftPillButton>;
          })}
        </div>
      </div>

      <Section id="experience" title="Experience"><ExperienceList/></Section>
      <Section id="projects" title="Projects">
        <p className="statement">{statement.split(" ").map((word,i)=><span key={i}>{word} </span>)}</p>
        <ProjectsGrid/>
      </Section>
      <Section id="hackathons" title="Hackathons">
        <a className="entry" href="/projects/kyrix/"><div><h3>Ryze Hacks 2026</h3><p>KYRIX · Student Wellbeing &amp; Productivity</p></div><ArrowUpRight size={17}/></a>
        <a className="entry" href="/projects/signalforge/"><div><h3>PromptWaves 2026</h3><p>SignalForge AI · Signal in the Noise</p></div><ArrowUpRight size={17}/></a>
      </Section>
      <Section id="github" title="GitHub Activity"><GithubGraph/></Section>
      <Section id="dsa" title="DSA &amp; Competitive Programming">
        <LeetCodeActivity/>
        <a className="entry" href={links.Codeforces}>
          <div><h3><SiCodeforces/> Codeforces · {portfolio.handles.codeforces}</h3><p>500 rating · Newbie · December 2026</p></div>
          <ArrowUpRight size={17}/>
        </a>
      </Section>
      <Section id="skills" title="Skills">
        {skills.map(([group,...list])=><div key={group} className="skills reveal">
          <h3>{group}</h3>{list.map(item=><span key={item}>{item}</span>)}
        </div>)}
      </Section>
      <Section id="education" title="Education">
        <h3>B.E. in Computer Engineering</h3>
        <p>Government Engineering College, Modasa<br/>Gujarat Technological University</p>
        <p className="meta mt-2">June 2025 – May 2029 (expected)</p>
      </Section>
      <Section id="certificates" title="Certificates">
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
