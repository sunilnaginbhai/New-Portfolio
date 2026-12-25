"use client";

import { useEffect, useRef, useState, type FormEvent, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, MessageCircle, X, RotateCcw, ArrowUpRight, BookOpen, ChevronDown, Copy, Check } from "lucide-react";
import { referenceAnswer, type Source } from "@/lib/assistant-rag.cjs";
import context from "@/data/assistant-context.json";

type ProjectKey = keyof typeof context.projects;
type Message = { id:number; role: "user" | "assistant"; content: string; mode?: "ai" | "reference"; sources?: Source[]; reason?: string };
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
// Parse supported Markdown into safe semantic React nodes. The full answer
// is received before reveal; no incomplete Markdown is shown and no HTML is run.
function ReplyBody({content,animate}:{content:string;animate:boolean}) {
  const [revealing,setRevealing]=useState(animate);
  const count=Math.max(1,content.match(/\S+/g)?.length??1);
  const step=Math.min(32,1900/count);
  useEffect(()=>{
    if(!animate||matchMedia("(prefers-reduced-motion: reduce)").matches){setRevealing(false);return;}
    const timer=window.setTimeout(()=>setRevealing(false),Math.min(2200,count*step+180));
    return ()=>window.clearTimeout(timer);
  },[animate,count,step]);
  let wordIndex=0;
  function words(value:string) {
    return value.split(/(\s+)/).filter(Boolean).map((word,index)=>{
      if(/^\s+$/.test(word)) return word;
      const delay=Math.min(1900,wordIndex++*step);
      return <span key={index} className="reply-word" style={{"--word-delay":`${delay}ms`} as CSSProperties}>{word}</span>;
    });
  }
  function inline(line:string) {
    return line.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\n]+\*)/g).filter(Boolean).map((part,index)=>
      part.startsWith("**")&&part.endsWith("**")?<strong key={index}>{words(part.slice(2,-2))}</strong>:
      part.startsWith("`")&&part.endsWith("`")?<code key={index}>{words(part.slice(1,-1))}</code>:
      part.startsWith("*")&&part.endsWith("*")?<em key={index}>{words(part.slice(1,-1))}</em>:<span key={index}>{words(part)}</span>);
  }
  const blocks=[];
  const lines=content.split(/\r?\n/);
  for(let i=0;i<lines.length;){
    const line=lines[i];
    if(!line.trim()){i++;continue;}
    if(/^\s*```/.test(line)){
      const first=i,code=[]; i++;
      while(i<lines.length&&!/^\s*```/.test(lines[i]))code.push(lines[i++]);
      if(i<lines.length)i++;
      blocks.push(<pre key={first}><code>{words(code.join("\n"))}</code></pre>);continue;
    }
    const heading=line.match(/^#{1,6}\s+(.+)/);
    if(heading){blocks.push(<h3 key={i}>{inline(heading[1])}</h3>);i++;continue;}
    const item=line.match(/^\s*([-*•]|\d+[.)])\s+(.+)/);
    if(item){
      const ordered=/^\d/.test(item[1]); const first=i, items=[];
      while(i<lines.length){
        const next=lines[i].match(/^\s*([-*•]|\d+[.)])\s+(.+)/);
        if(!next||/^\d/.test(next[1])!==ordered)break;
        items.push(<li key={i}>{inline(next[2])}</li>);i++;
      }
      blocks.push(ordered?<ol key={first} start={parseInt(item[1],10)}>{items}</ol>:<ul key={first}>{items}</ul>);continue;
    }
    const first=i,paragraph=[line];i++;
    while(i<lines.length&&lines[i].trim()&&!/^\s*(?:#{1,6}\s|[-*•]\s|\d+[.)]\s|```)/.test(lines[i]))paragraph.push(lines[i++]);
    blocks.push(<p key={first}>{inline(paragraph.join("\n"))}</p>);
  }
  return <div className="assistant-response">
    <div className={"assistant-answer"+(revealing?" is-revealing":"")}>{blocks}</div>
    {revealing&&<button type="button" className="show-answer" onClick={()=>setRevealing(false)}>Show full answer</button>}
  </div>;
}
const retryable = new Set(["provider_timeout","provider_network","provider_error","provider_model","browser_timeout","browser_error"]);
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
  const sequence=useRef(0);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copyStatus,setCopyStatus] = useState<{index:number;text:string}|null>(null);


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
    setCopyStatus(null);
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
      const id=++sequence.current;
      setMessages(prev=>[...prev,{id,role:"assistant" as const,content:local.answer,mode:local.mode,sources:local.sources,reason}].slice(-21));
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
      const id=++sequence.current;
      setMessages(prev => [...prev, {id,role:"assistant", content:result.answer, mode, sources, reason:typeof result.reason==="string"?result.reason:undefined}].slice(-21) as Message[]);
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
    const history: Message[] = [...messages, {id:++sequence.current,role:"user" as const, content}].slice(-20);
    setMessages(history);
    setCopyStatus(null);
    setDraft("");
    void request(history);
  }
  function retry() {
    if (controller.current || messages.at(-1)?.role!=="assistant") return;
    const history=messages.slice(0,-1);
    if(history.at(-1)?.role!=="user")return;
    setMessages(history);setCopyStatus(null);void request(history);
  }
  async function copyReply(message:Message,index:number) {
    try {await navigator.clipboard.writeText(message.content.replace(/\*\*([^*]+)\*\*/g,"$1"));setCopyStatus({index,text:"Copied"});}
    catch {setCopyStatus({index,text:"Select text to copy"});}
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
          <p>{project?.overview ?? "Ask about Sunil’s projects, technical skills, education, achievements, academic scores or internship availability."}</p>
          <div className="assistant-suggestions">
            {prompts.map(question => <button type="button" key={question} onClick={() => send(question)}>
              {question}<ArrowUpRight size={14}/>
            </button>)}
          </div>
        </div>}
        {messages.map((message, index) => <div key={message.id} className={`assistant-message ${message.role}`}>
          {message.role==="assistant"&&<div className="assistant-reply-label"><Avatar small/><span>{message.mode==="reference"?"Portfolio reference":"Portfolio guide"}</span>{message.mode==="ai"&&<span className="assistant-mode">AI</span>}</div>}
          {message.role==="user"&&<span className="assistant-you">You</span>}
          {message.role==="assistant"?<ReplyBody content={message.content} animate={message.mode==="ai"}/>:<p>{message.content}</p>}
          {message.role==="assistant"&&message.mode==="reference"&&<span className="assistant-reference-note">{referenceLabels[message.reason??""]??"Verified portfolio details · AI reply not available"}</span>}
          {message.role==="assistant"&&<div className="assistant-reply-actions">
            <button type="button" onClick={()=>void copyReply(message,index)} aria-label="Copy response">{copyStatus?.index===index&&copyStatus.text==="Copied"?<Check size={13}/>:<Copy size={13}/>}<span>{copyStatus?.index===index?copyStatus.text:"Copy"}</span></button>
            {index===messages.length-1&&message.mode==="reference"&&retryable.has(message.reason??"")&&<button type="button" disabled={busy} onClick={retry}><RotateCcw size={13}/> Retry AI</button>}
          </div>}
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

