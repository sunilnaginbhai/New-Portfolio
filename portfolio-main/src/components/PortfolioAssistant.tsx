"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, MessageCircle, X, RotateCcw, ArrowUpRight, BookOpen, ChevronDown } from "lucide-react";
import { referenceAnswer, type Source } from "@/lib/assistant-rag.cjs";
import context from "@/data/assistant-context.json";

type ProjectKey = keyof typeof context.projects;
type Message = { role: "user" | "assistant"; content: string; mode?: "ai" | "reference"; sources?: Source[]; reason?: string };
const referenceLabels: Record<string,string> = {
  no_context:"No matching portfolio source",
  not_configured:"Verified portfolio details · AI connection not configured",
  provider_auth:"Verified portfolio details · AI credentials rejected",
  provider_rate_limit:"Verified portfolio details · AI usage limit reached",
  provider_model:"Verified portfolio details · model temporarily unavailable",
  provider_timeout:"Verified portfolio details · AI request took too long",
  provider_network:"Verified portfolio details · AI connection interrupted",
  provider_error:"Verified portfolio details · AI provider temporarily unavailable",
  browser_timeout:"Verified portfolio details · request timed out",
  browser_error:"Verified portfolio details · assistant connection failed",
  request_rejected:"Verified portfolio details · assistant request rejected",
  request_limit:"Verified portfolio details · try again in a minute",
};
function Avatar({small=false}:{small?:boolean}) {
  return <span className={"assistant-avatar"+(small?" small":"")} aria-hidden="true"><img src="/media/sunil-patel.webp" alt="" width={small?28:44} height={small?28:44}/></span>;
}
const MAX_MESSAGE = 900;
const OPEN_EVENT = "portfolio-assistant:open";

export function AskProjectButton({title}: {title: string}) {
  return <button type="button" className="ask-project" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
    <MessageCircle size={15}/> Ask about {title}<ArrowUpRight size={14}/>
  </button>;
}

export function PortfolioAssistant() {
  const pathname = usePathname();
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  const slug = match && Object.hasOwn(context.projects, match[1]) ? match[1] as ProjectKey : null;
  // A new route gets an independent conversation and matching project context.
  return <AssistantSession key={slug ?? "portfolio"} slug={slug}/>;
}

function AssistantSession({slug}: {slug: ProjectKey | null}) {
  const project = slug ? context.projects[slug] : null;
  const prompts = project?.questions ?? context.profile.questions;
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    const show = () => {
      if (!dialog.current?.open && !document.querySelector("dialog[open]")) {
        dialog.current?.showModal();
        setOpen(true);
        title.current?.focus({preventScroll:true});
      }
    };
    const viewport = window.visualViewport;
    const resize = () => {
      if (viewport && dialog.current) {
        dialog.current.style.setProperty("--assistant-available", Math.max(220,viewport.height) + "px");
        dialog.current.style.setProperty("--assistant-inset", Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop) + "px");
      }
    };
    resize(); viewport?.addEventListener("resize",resize); viewport?.addEventListener("scroll",resize);
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      viewport?.removeEventListener("resize",resize); viewport?.removeEventListener("scroll",resize);
      controller.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, busy, error, open]);

  function reset() {
    controller.current?.abort();
    controller.current = null;
    setMessages([]);
    setDraft("");
    setError("");
    setBusy(false);
  }

  async function request(history: Message[]) {
    if (controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setBusy(true);
    setError("");
    const question = history.at(-1)?.content || "";
    const previous = history.slice(0,-1).reverse().find(m=>m.role==="user")?.content || "";
    const addReference = (reason = "browser_error") => {
      const local = referenceAnswer(question,slug,previous);
      setMessages(prev=>[...prev,{role:"assistant" as const,content:local.answer,mode:local.mode,sources:local.sources,reason}].slice(-21));
    };
    // Leave room for a Vercel cold start, both Groq attempts and transmission.
    const timer = window.setTimeout(() => current.abort(), 50_000);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        cache: "no-store",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          project: slug,
          messages: history.slice(-9).map(m => ({role: m.role, content: m.content.slice(0, MAX_MESSAGE)}))
        }),
        signal: current.signal
      });
      const result = await response.json().catch(() => null);
      if (controller.current !== current) return;
      if (!response.ok || !result || typeof result.answer !== "string") {
        if (response.status === 429) { setError("Please wait a minute before asking another AI question."); }
        addReference(response.status === 429 ? "request_limit" : response.status === 403 ? "request_rejected" : "browser_error");
        return;
      }
      // Links are restricted to the locally retrieved, public portfolio corpus.
      const available = referenceAnswer(question,slug,previous);
      const mode = result.mode === "ai" ? "ai" : "reference";
      const sources:Source[] = Array.isArray(result.sources) ? result.sources.filter((s:Source) => s && typeof s.label==="string" && typeof s.url==="string" && (s.url.startsWith("https://sunildev.me/") || s.url==="https://sunildev.me" || s.url.startsWith("https://github.com/sunilnaginbhai/"))).slice(0,5) : available.sources;
      setMessages(prev => [...prev, {role:"assistant", content:result.answer, mode, sources, reason:typeof result.reason==="string"?result.reason:undefined}].slice(-21) as Message[]);
    } catch {
      if (controller.current === current) {
        addReference(current.signal.aborted?"browser_timeout":"browser_error");
      }
    } finally {
      window.clearTimeout(timer);
      if (controller.current === current) {
        controller.current = null;
        setBusy(false);
      }
    }
  }

  function send(value: string) {
    const content = value.trim().slice(0, MAX_MESSAGE);
    if (!content || controller.current) return;
    const history: Message[] = [...messages, {role:"user" as const, content}].slice(-20);
    setMessages(history);
    setDraft("");
    void request(history);
  }
  function submit(event: FormEvent) { event.preventDefault(); send(draft); }

  return <>
    <button type="button" className="assistant-launch" aria-label="Open AI portfolio assistant" aria-expanded={open}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      <Avatar small/><span>Ask AI</span>
    </button>
    <dialog ref={dialog} className="assistant-dialog" data-lenis-prevent aria-labelledby="assistant-title"
      onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}
      onClose={() => setOpen(false)}>
      <header className="assistant-head">
        <Avatar/>
        <div className="assistant-heading">
          <h2 ref={title} tabIndex={-1} id="assistant-title">Sunil’s portfolio guide</h2>
          <p>{project ? `Context: ${project.title}` : "Sunil Patel · Projects & skills"}</p>
        </div>
        <button className="assistant-icon" type="button" title="New conversation" aria-label="New conversation" onClick={reset}><RotateCcw size={16}/></button>
        <button className="assistant-icon" type="button" aria-label="Close assistant" onClick={() => dialog.current?.close()}><X size={19}/></button>
      </header>
      <div ref={log} className="assistant-log" role="log" aria-live="polite" aria-label="Conversation">
        {!messages.length && <div className="assistant-welcome">
          <h3>{project ? `Explore ${project.title}` : "Hi, I’m your portfolio guide."}</h3>
          <p>{project?.overview ?? "Explore Sunil’s projects, technical skills, engineering decisions and internship availability."}</p>
          <div className="assistant-suggestions">
            {prompts.map(question => <button type="button" key={question} onClick={() => send(question)}>
              {question}<ArrowUpRight size={14}/>
            </button>)}
          </div>
        </div>}
        {messages.map((message, index) => <div key={index} className={`assistant-message ${message.role}`}>
          {message.role==="assistant"&&<div className="assistant-reply-label"><Avatar small/><span>{message.mode==="reference"?"Portfolio reference":"Portfolio guide"}</span>{message.mode==="ai"&&<span className="assistant-mode">AI</span>}</div>}
          {message.role==="user"&&<span className="assistant-you">You</span>}
          <p>{message.content}</p>
          {message.role==="assistant"&&message.mode==="reference"&&<span className="assistant-reference-note">{referenceLabels[message.reason??""]??"Verified portfolio details · AI reply not available"}</span>}
          {!!message.sources?.length&&<details className="assistant-sources">
            <summary><BookOpen size={13}/> Sources ({message.sources.length})<ChevronDown size={14}/></summary>
            <div>{message.sources.map(source=><a key={source.label+source.url} href={source.url} target="_blank" rel="noreferrer">{source.label}<ArrowUpRight size={12}/></a>)}</div>
          </details>}
        </div>)}
        {busy && <div className="assistant-thinking" role="status"><Avatar small/><i/><i/><i/><span>Reading portfolio context…</span></div>}
        {error && <div className="assistant-error" role="status"><p>{error}</p></div>}
      </div>
      <form className="assistant-form" onSubmit={submit}>
        <div className="assistant-composer">
          <textarea ref={input} rows={2} aria-label="Your question" placeholder={project ? `Ask about ${project.title}…` : "Ask about Sunil…"}
            maxLength={MAX_MESSAGE} value={draft} onChange={event => setDraft(event.target.value)}
            onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {event.preventDefault(); send(draft);} }}/>
          <button type="submit" aria-label="Send question" disabled={!draft.trim() || busy}><ArrowUp size={18}/></button>
        </div>
        <p className="assistant-note">Groq + portfolio retrieval · Avoid sharing private information.</p>
      </form>
    </dialog>
  </>;
}

