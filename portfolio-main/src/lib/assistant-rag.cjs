// A small, local, server/browser-compatible retrieval index over verified public facts.
// Chunked lexical BM25 + project metadata routing. No secrets or vector service.
const data = require("../data/assistant-context.json");
const STOP = new Set("a an the and or to of for on in is are was were be been can could would should i my me him his he it its they their this that what how who when which where why about with do does did you your tell more please explain sunil patel project projects works work use uses using".split(" "));
const ALIASES = {
  technology:["tech","stack","skills","languages"], technical:["tech","stack","skills"], technologies:["tech","stack","skills"], tech:["technology","stack","skills"], stack:["technology","skills","frameworks"], skills:["stack","technology","frameworks"], framework:["stack","technology"], 
  authentication:["auth","jwt","session","login","cookie"], auth:["authentication","jwt","session"], login:["authentication","session","jwt"], streaming:["stream","sse","reply","interrupted"], stream:["streaming","sse","interrupted"], interrupted:["stream","failure","incomplete"], 
  test:["tests","verification","validate"], testing:["test","verification","validate"], verify:["verification","test"], decline:["approval","permission","declined"], edit:["changes","workspace","approval"], architecture:["implementation","pipeline","backend","frontend"], backend:["api","express","server","architecture"], frontend:["react","interface","architecture"], 
  job:["internship","contact","resume"], hire:["internship","contact","resume"], contact:["email","linkedin","internship"], cv:["resume"], education:["college","degree","gec"], limitation:["limitations","scope"], limits:["limitations","scope"], strongest:["featured","overview","projects"], portfolio:["profile","overview"] 
};
const normalize = s => String(s ?? "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g," ").trim();
const tokenize = s => normalize(s).split(/\s+/).filter(t=>t.length>1 && !STOP.has(t));
const chunks = [];
function add(id, project, title, kind, text, url, tags="") {
  const body = Array.isArray(text) ? text.join("\n") : text;
  const tokens = tokenize(title+" "+kind+" "+body+" "+tags);
  const frequency = new Map();
  for (const word of tokens) frequency.set(word,(frequency.get(word)||0)+1);
  chunks.push({id,project,title,kind,text:body,url,tokens,frequency});
}
const p = data.profile;
const academicText = "Sunil Patel's current Semester Performance Index (SPI) is " + p.academics.currentSPI +
  ". This is a semester-specific result, not a cumulative grade. " +
  (p.academics.cgpa === null ? "His cumulative GPA (CGPA/CPI) has not been published in this portfolio." : "His cumulative GPA is " + p.academics.cgpa + ".");
add("profile-identity",null,"Sunil Patel","Full name","His full name is " + p.name + ". " + p.summary,p.links.portfolio,"name identity who introduction full name");
add("profile-academics",null,"Sunil Patel","Academic performance",academicText,p.links.portfolio+"/#education","spi sgpa cgpa gcpa gpa cpi grade grades semester result academic performance score");
add("profile-overview",null,"Sunil Patel","Profile",p.name+". "+p.summary+" Based in "+p.location+".",p.links.portfolio,"overview developer background introduction");
add("profile-skills",null,"Sunil Patel","Technical stack",p.skills.join(", ")+".",p.links.portfolio,"technical tech technology skills stack languages frameworks expertise");
add("profile-education",null,"Sunil Patel","Education",p.education,p.links.portfolio,"college degree study student");
add("profile-achievements",null,"Sunil Patel","Achievements",p.achievements.join("\n"),p.links.portfolio,"hackathon certification achievement");
add("profile-contact",null,"Sunil Patel","Contact & résumé","Open to software engineering internships. Email: "+p.links.email.replace("mailto:","")+". GitHub: "+p.links.github+". LinkedIn: "+p.links.linkedin+". Résumé: "+p.links.resume,p.links.resume,"email linkedin hiring resume cv job internship available contact");
add("profile-projects",null,"Sunil Patel","Selected projects",Object.values(data.projects).slice(0,5).map(v=>v.title+": "+v.overview),p.links.portfolio,"strongest featured overview projects compare");
for (const [slug, project] of Object.entries(data.projects)) {
  const url = p.links.portfolio + "/projects/" + slug + "/";
  add(slug+"-overview",slug,project.title,"Overview",project.overview,url,"description purpose features problem project overview");
  add(slug+"-stack",slug,project.title,"Technical stack",project.stack.join(", ")+".",url,"tech stack technologies frameworks languages");
  add(slug+"-architecture",slug,project.title,"Architecture",project.architecture,url,"implementation pipeline frontend backend architecture technical system design");
  add(slug+"-verification",slug,project.title,"Verification",project.verification,project.repo,"testing tests verify failure validation");
  add(slug+"-limits",slug,project.title,"Limitations",project.limits,url,"scope limits caveat unavailable");
}
const df = new Map();
for (const chunk of chunks) for (const token of chunk.frequency.keys()) df.set(token,(df.get(token)||0)+1);
const averageLength=chunks.reduce((sum,c)=>sum+c.tokens.length,0)/chunks.length;
function projectIn(query) {
  const normalized=" "+normalize(query)+" ";
  const matched=Object.entries(data.projects).filter(([slug,value])=>{
    const names=[normalize(value.title), normalize(slug)];
    if(slug==="puls-cli") names.push("puls");
    if(slug==="signalforge") names.push("signalforge");
    if(slug==="resume-analyzer") names.push("resume analyzer");
    if(slug==="cartograph") names.push("cartograph");
    if(slug==="dashboard") names.splice(0,names.length,"productive dashboard","productivity dashboard");
    return names.some(n=>normalized.includes(" "+n+" "));
  });
  return matched.map(([slug])=>slug);
}
function retrieve(query, currentProject=null, previous="") {
  const q=String(query||"").slice(0,900);
  const explicit=projectIn(q);
  const previousProjects=projectIn(previous);
  // Exact profile-field routing handles short questions where stopword removal
  // leaves only a single token ("name", "SPI", or the common "gcpa" typo).
  const normalized=normalize(q);
  const academicIntent=/\b(spi|sgpa|cgpa|gcpa|gpa|cpi|semester performance index|cumulative grade|academic (?:performance|score|result|grade|grades)|grades|semester result)\b/.test(normalized);
  const identityIntent= /\b(?:his|sunil s|sunil|patel s|patel) (?:full |real |actual )?name\b/.test(normalized) ||
    /^(?:what is |whats |what s )?(?:the |his )?(?:full |real )?name$/.test(normalized) ||
    /\bwho is (?:sunil|he|sunil patel)\b/.test(normalized);
  const profileFields=[];
  if(!explicit.length && identityIntent && !/\b(college|university|school|project|company|repository|repo|app|website)\b/.test(normalized)) profileFields.push("profile-identity");
  if(!explicit.length && academicIntent) profileFields.push("profile-academics");
  if(profileFields.length){
    const selectedChunks=profileFields.map(id=>chunks.find(c=>c.id===id)).map(({id,project,title,kind,text,url})=>({id,project,title,kind,text,url}));
    return {chunks:selectedChunks,sources:selectedChunks.map(c=>({label:c.title+" · "+c.kind,url:c.url}))};
  }
  const followUp=/^(and |also |what about|how about|why |how |does it|can it|is it|what if|what else)/i.test(q.trim());
  const profileIntent=/\b(his|sunil|your|he|portfolio)\b/i.test(q) && /\b(education|college|contact|skills|stack|technical|resume|internship|job|hire|achievement)\b/i.test(q);
  const active=explicit.length?explicit:profileIntent?[]:currentProject&&Object.hasOwn(data.projects,currentProject)?[currentProject]:followUp?previousProjects:[];
  const tokens=tokenize(q);
  const terms=new Map(tokens.map(t=>[t,1]));
  for(const t of tokens) for(const alias of ALIASES[t]||[]) if(!terms.has(alias))terms.set(alias,.42);
  if(followUp && previous && tokens.length<=5)for(const t of tokenize(previous).slice(0,10))if(!terms.has(t))terms.set(t,.18);
  const intent = /\b(stack|skills|technolog(?:y|ies)|frameworks?|languages?)\b/i.test(q)?"Technical stack":
    /\b(test|tests|tested|testing|verif\w+|decline\w?|incomplete|failure|interrupt\w*)\b/i.test(q)?"Verification":
    /\b(limit\w*|scope|not implemented|without|unsupported)\b/i.test(q)?"Limitations":
    /\b(architecture|implementation|backend|frontend|how|workflow|system design|stream\w*|auth\w*)\b/i.test(q)?"Architecture":null;
  const ranked=chunks.map(c=>{
    let score=0;
    for(const [term,weight] of terms) {
      const tf=c.frequency.get(term)||0;if(!tf)continue;
      const idf=Math.log(1+(chunks.length-(df.get(term)||0)+.5)/((df.get(term)||0)+.5));
      score+=weight*idf*tf*2.2/(tf+1.2*(.25+.75*c.tokens.length/averageLength));
    }
    const lexical=score;
    if(active.length){
      if(active.includes(c.project))score+=4+(c.kind===intent?3:0);
      else score*=.42;
    }else if(profileIntent && c.project===null)score+=4+(c.kind===intent?3:0);
    else if(intent===c.kind)score+=1.4;
    return {c,score,lexical};
  }).sort((a,b)=>b.score-a.score||a.c.id.localeCompare(b.c.id));
  // An unrelated query shouldn't pull random context. A project name/route alone
  // is enough for a project overview, not for unsupported factual claims.
  const selected=ranked.filter(x=>x.lexical>0.35 || active.includes(x.c.project) || (profileIntent&&x.c.project===null&&x.c.kind===intent));
  const best=selected.slice(0,5);
  if(!best.length && /\b(hello|hi|hey|help|about|overview)\b/i.test(q)) {
    const id=active.length?active[0]+"-overview":"profile-overview";
    const c=chunks.find(c=>c.id===id);if(c)best.push({c,score:1,lexical:0});
  }
  const selectedChunks=best.map(({c})=>({id:c.id,project:c.project,title:c.title,kind:c.kind,text:c.text,url:c.url}));
  const sources=selectedChunks.map(c=>({label:c.title+" · "+c.kind,url:c.url}));
  return {chunks:selectedChunks,sources};
}
function referenceAnswer(query,project,previous="") {
  const result=retrieve(query,project,previous);
  if(!result.chunks.length)return {answer:"I can help you explore Sunil's projects, skills, education or contact information. Try asking about his technical stack or a named project.",mode:"reference",sources:[]};
  const main=result.chunks[0];
  if(result.chunks.every(c=>c.id==="profile-identity"||c.id==="profile-academics")){
    return {answer:result.chunks.map(c=>c.text).join("\n\n"),mode:"reference",sources:result.sources};
  }
  const supplement=result.chunks.find(c=>c.id!==main.id && c.project===main.project && c.kind!==main.kind && (c.kind==="Overview"||c.kind==="Architecture"||c.kind==="Verification"));
  const parts=[main.title+" — "+main.kind+"\n"+main.text];
  if(supplement&&parts[0].length<420)parts.push(supplement.kind+"\n"+supplement.text);
  const used=[main,...(parts.length>1&&supplement?[supplement]:[])];
  return {answer:parts.join("\n\n").slice(0,1700),mode:"reference",sources:used.map(c=>({label:c.title+" · "+c.kind,url:c.url}))};
}
module.exports={retrieve,referenceAnswer};

