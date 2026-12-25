"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, MessageCircle, Sparkles, X, RotateCcw, ArrowUpRight } from "lucide-react";
import context from "@/data/assistant-context.json";

type ProjectKey = keyof typeof context.projects;
type Message = { role: "user" | "assistant"; content: string };
const MAX_MESSAGE = 900;
const OPEN_EVENT = "portfolio-assistant:open";

export function AskProjectButton({title}: {title: string}) {
  return <button type="button" className="ask-project" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
    <Sparkles size={15}/> Ask AI about {title}<ArrowUpRight size={14}/>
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
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const show = () => {
      if (!dialog.current?.open && !document.querySelector("dialog[open]")) {
        dialog.current?.showModal();
        setOpen(true);
        title.current?.focus({preventScroll:true});
      }
    };
    window.addEventListener(OPEN_EVENT, show);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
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
    setOffline(false);
    setBusy(false);
  }

  async function request(history: Message[]) {
    if (controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setBusy(true);
    setError("");
    setOffline(false);
    const timer = window.setTimeout(() => current.abort(), 19_000);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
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
        setError(typeof result?.error === "string" ? result.error : "The AI assistant is unavailable right now.");
        setOffline(response.status === 503 || response.status === 404);
        return;
      }
      setMessages(prev => [...prev, {role:"assistant", content:result.answer}].slice(-21) as Message[]);
    } catch {
      if (controller.current === current) {
        setError(current.signal.aborted ? "The request timed out. Try again." : "Could not reach the assistant. Please try again.");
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
      <MessageCircle size={20}/><span>Ask AI</span><span className="assistant-spark" aria-hidden="true"/>
    </button>
    <dialog ref={dialog} className="assistant-dialog" data-lenis-prevent aria-labelledby="assistant-title"
      onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}
      onClose={() => setOpen(false)}>
      <header className="assistant-head">
        <span className="assistant-mark" aria-hidden="true"><Sparkles size={20}/></span>
        <div className="assistant-heading">
          <h2 ref={title} tabIndex={-1} id="assistant-title">Portfolio assistant</h2>
          <p>{project ? `Context: ${project.title}` : "Sunil Patel · Projects & skills"}</p>
        </div>
        <button className="assistant-icon" type="button" title="New conversation" aria-label="New conversation" onClick={reset}><RotateCcw size={16}/></button>
        <button className="assistant-icon" type="button" aria-label="Close assistant" onClick={() => dialog.current?.close()}><X size={19}/></button>
      </header>
      <div ref={log} className="assistant-log" role="log" aria-live="polite" aria-label="Conversation">
        {!messages.length && <div className="assistant-welcome">
          <h3>{project ? `Ask about ${project.title}` : "What would you like to know?"}</h3>
          <p>{project?.overview ?? "Explore Sunil’s projects, technical skills, engineering decisions and internship availability."}</p>
          <div className="assistant-suggestions">
            {prompts.map(question => <button type="button" key={question} onClick={() => send(question)}>
              {question}<ArrowUpRight size={14}/>
            </button>)}
          </div>
        </div>}
        {messages.map((message, index) => <div key={index} className={`assistant-message ${message.role}`}>
          <span>{message.role === "user" ? "You" : "Assistant"}</span><p>{message.content}</p>
        </div>)}
        {busy && <div className="assistant-thinking" role="status"><i/><i/><i/><span>Thinking…</span></div>}
        {error && <div className="assistant-error" role="alert">
          <p>{error}</p>
          {offline && project && <div className="assistant-offline"><strong>Project reference (not an AI response)</strong><p>{project.overview}</p><ul>{project.architecture.map(item=><li key={item}>{item}</li>)}</ul></div>}
          <button type="button" disabled={busy} onClick={() => void request(messages)}>Retry</button>
        </div>}
      </div>
      <form className="assistant-form" onSubmit={submit}>
        <div className="assistant-composer">
          <textarea ref={input} rows={2} aria-label="Your question" placeholder={project ? `Ask about ${project.title}…` : "Ask about Sunil…"}
            maxLength={MAX_MESSAGE} value={draft} onChange={event => setDraft(event.target.value)}
            onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {event.preventDefault(); send(draft);} }}/>
          <button type="submit" aria-label="Send question" disabled={!draft.trim() || busy}><ArrowUp size={18}/></button>
        </div>
        <p className="assistant-note">Powered by Groq · Questions are sent to AI. Avoid sharing private information.</p>
      </form>
    </dialog>
  </>;
}
