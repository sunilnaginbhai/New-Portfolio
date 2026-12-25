// A small, local, server/browser-compatible retrieval index over verified public facts.
// Chunked lexical BM25 + project metadata routing. No secrets or vector service.
const data = require("../data/assistant-context.json");
const site = require("../data/assistant-site.json");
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
const academicText = "Sunil Patel's current cumulative grade (CPI, displayed as CGPA on his portfolio) is " + p.academics.currentCPI +
  ". His current Semester Performance Index (SPI) is " + p.academics.currentSPI +
  ". SPI is semester-specific; CPI/CGPA is cumulative. Both are owner-confirmed scores.";
add("profile-identity",null,"Sunil Patel","Full name","His full name is " + p.name + ". " + p.summary,p.links.portfolio,"name identity who introduction full name");
add("profile-academics",null,"Sunil Patel","Academic performance",academicText,p.links.portfolio+"/#intro","spi sgpa cgpa gcpa cpa gpa cpi grade grades semester result academic performance score");
add("profile-overview",null,"Sunil Patel","Profile",p.name+". "+p.summary+" Based in "+p.location+".",p.links.portfolio,"overview developer background introduction");
add("profile-skills",null,"Sunil Patel","Technical stack",p.skills.join(", ")+".",p.links.portfolio+"/#skills","technical tech technology skills stack languages frameworks expertise");
for (const group of site.skillGroups) add("skills-"+group.id,null,"Sunil Patel",group.title,group.items.join(", ")+".",p.links.portfolio+"/#"+group.id,group.title+" skills technology");
add("profile-education",null,"Sunil Patel","Education",p.education,p.links.portfolio,"college degree study student");
add("profile-achievements",null,"Sunil Patel","Achievements",p.achievements.join("\n"),p.links.portfolio,"hackathon certification achievement");
add("profile-contact",null,"Sunil Patel","Contact & résumé","Open to software engineering internships. Email: "+p.links.email.replace("mailto:","")+". GitHub: "+p.links.github+". LinkedIn: "+p.links.linkedin+". Résumé: "+p.links.resume,p.links.resume,"email linkedin hiring resume cv job internship available contact");
add("profile-projects",null,"Sunil Patel","Selected projects",[site.projects.length+" projects are listed:",...site.projects.map(v=>v.title+" — "+v.topic+" ("+v.categories.join(", ")+")")],p.links.portfolio+"/projects/","strongest featured overview all projects list compare count");
add("profile-live-demos",null,"Sunil Patel","Published demos",site.projects.filter(v=>v.live).map(v=>v.title+": "+v.live),p.links.portfolio+"/projects/","live demo deployed deployment links project preview");
for (const fact of site.publicFacts) add("site-"+fact.id,null,"Sunil Patel",fact.kind,fact.text,p.links.portfolio+"/#"+fact.anchor,fact.tags);
add("site-github",null,"Sunil Patel","GitHub activity","Saved GitHub snapshot as of "+site.github.asOf.slice(0,10)+": "+site.github.contributions+" contributions in the displayed period starting "+site.github.periodStart+". The live website may show more recent data. GitHub profile: "+site.links.GitHub,p.links.portfolio+"/#github","github activity contributions commits contribution graph");
add("site-leetcode",null,"Sunil Patel","LeetCode activity","Saved LeetCode snapshot as of "+site.leetcode.asOf.slice(0,10)+": "+site.leetcode.solved.All+" solved ("+site.leetcode.solved.Easy+" easy, "+site.leetcode.solved.Medium+" medium, "+site.leetcode.solved.Hard+" hard), contest rating "+site.leetcode.rating+", "+site.leetcode.contests+" ranked contests. Recent contest history: "+site.leetcode.ratings.map(r=>r.title+" "+r.date+" rating "+r.rating).join("; ")+". Live data may differ. Profile: "+site.links.LeetCode,p.links.portfolio+"/#dsa","leetcode rating solved problems contests difficulty programming history dsa");
add("site-links",null,"Sunil Patel","Public profiles",Object.entries(site.links).map(([name,url])=>name+": "+url),p.links.portfolio+"/#contact","link links socials github linkedin leetcode codeforces resume portfolio repository");
for (const [slug, project] of Object.entries(data.projects)) {
  const url = p.links.portfolio + "/projects/" + slug + "/";
  const page=site.projects.find(v=>v.slug===slug);
  add(slug+"-overview",slug,project.title,"Overview",page?[project.overview,page.description,page.detail].join("\n"):project.overview,url,"description purpose features problem project overview");
  if(page) add(slug+"-links",slug,project.title,"Project links","Case study: "+url+". Source code: "+page.repo+". "+(page.live?"Published demo URL: "+page.live+". Availability may vary.":"No live demo URL is listed.")+" Categories: "+page.categories.join(", ")+".",url,"live demo deployment source code github link url visit");
  add(slug+"-stack",slug,project.title,"Technical stack",[...new Set([...project.stack,...(page?.tech||[])])].join(", ")+".",url,"tech stack technologies frameworks languages");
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
  const academicIntent=/\b(spi|sgpa|cgpa|gcpa|cpa|gpa|cpi|semester performance index|cumulative grade|academic (?:performance|score|result|grade|grades)|grades|semester result)\b/.test(normalized);
  const identityIntent= /\b(?:his|sunil s|sunil|patel s|patel) (?:full |real |actual )?name\b/.test(normalized) ||
    /^(?:what is |whats |what s )?(?:the |his )?(?:full |real )?name$/.test(normalized) ||
    /\bwho is (?:sunil|he|sunil patel)\b/.test(normalized);
  const profileFields=[];
  if(!explicit.length && identityIntent && !/\b(college|university|school|project|company|repository|repo|app|website)\b/.test(normalized)) profileFields.push("profile-identity");
  if(!explicit.length && academicIntent) profileFields.push("profile-academics");
  if(!explicit.length) {
    if (/\b(projects|demos)\b/.test(normalized) && /\b(live|demo|demos|deployed)\b/.test(normalized)) profileFields.push("profile-live-demos");
    else if (/\bprojects\b/.test(normalized) && !/\b(tech|stack|using|with|ai|frontend|backend|full stack|strongest|best)\b/.test(normalized)) profileFields.push("profile-projects");
    if (/\b(school|college|university|degree|education|graduation)\b/.test(normalized) && !/\b(this project|this app)\b/.test(normalized)) profileFields.push("site-education-school");
    if (/\b(certificates?|certifications?|credentials?)\b/.test(normalized)) profileFields.push("site-certificates");
    if (/\b(hackathons?|ryze)\b/.test(normalized)) profileFields.push("site-hackathons");
    if (/\b(leetcode)\b/.test(normalized) && /\b(rating|problems?|solved|contests?|history|score)\b/.test(normalized)) profileFields.push("site-leetcode");
    if (/\b(github)\b/.test(normalized) && /\b(contribution|contributions|count|activity|commits|graph)\b/.test(normalized)) profileFields.push("site-github");
  }
  if(profileFields.length){
    const selectedChunks=[...new Set(profileFields)].slice(0,5).map(id=>chunks.find(c=>c.id===id)).map(({id,project,title,kind,text,url})=>({id,project,title,kind,text,url}));
    return {chunks:selectedChunks,sources:selectedChunks.map(c=>({label:c.title+" · "+c.kind,url:c.url}))};
  }
  const followUp=/^(and |also |what about|how about|why |how |does it|can it|is it|what if|what else)/i.test(q.trim());
  const profileIntent=/\b(his|sunil|your|he|portfolio)\b/i.test(q) && /\b(education|college|contact|skills|stack|technical|resume|internship|job|hire|achievement)\b/i.test(q);
  const active=explicit.length?explicit:profileIntent?[]:currentProject&&Object.hasOwn(data.projects,currentProject)?[currentProject]:followUp?previousProjects:[];
  const tokens=tokenize(q);
  const terms=new Map(tokens.map(t=>[t,1]));
  for(const t of tokens) for(const alias of ALIASES[t]||[]) if(!terms.has(alias))terms.set(alias,.42);
  if(followUp && previous && tokens.length<=5)for(const t of tokenize(previous).slice(0,10))if(!terms.has(t))terms.set(t,.18);
  const intent = /\b(live|demo|deployment|deployed|source code|repo|repository|link|url)\b/i.test(q)&&active.length?"Project links":
    /\b(stack|skills|technolog(?:y|ies)|frameworks?|languages?)\b/i.test(q)?"Technical stack":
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
  // Include the main stack group with broad skill questions, and relevant
  // specific skill groups instead of restricting the answer to ten old items.
  if (!active.length && /\b(all|complete|every)\b/.test(normalized) && /\bskills?\b/.test(normalized)) {
    best.splice(0,best.length,...chunks.filter(c=>c.id.startsWith("skills-")).map(c=>({c,score:1,lexical:1})));
  }
  // For explicitly named comparisons, guarantee one relevant passage from
  // each requested project before filling remaining space.
  if(explicit.length>1){
    const covered=explicit.slice(0,5).map(slug=>ranked.find(x=>x.c.project===slug&&x.c.kind===(intent||"Overview"))||ranked.find(x=>x.c.project===slug)).filter(Boolean);
    best.splice(0,best.length,...covered,...selected.filter(x=>!covered.includes(x)).slice(0,5-covered.length));
  }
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
  if(result.chunks.every(c=>c.id==="profile-identity"||c.id==="profile-academics"||c.id==="profile-projects"||c.id==="profile-live-demos"||c.id.startsWith("site-")||c.id.startsWith("skills-"))){
    return {answer:result.chunks.map(c=>c.id.startsWith("skills-")?c.kind+": "+c.text:c.text).join("\n\n"),mode:"reference",sources:result.sources};
  }
  const supplement=result.chunks.find(c=>c.id!==main.id && c.project===main.project && c.kind!==main.kind && (c.kind==="Overview"||c.kind==="Architecture"||c.kind==="Verification"));
  const parts=[main.title+" — "+main.kind+"\n"+main.text];
  if(supplement&&parts[0].length<420)parts.push(supplement.kind+"\n"+supplement.text);
  const used=[main,...(parts.length>1&&supplement?[supplement]:[])];
  return {answer:parts.join("\n\n").slice(0,1700),mode:"reference",sources:used.map(c=>({label:c.title+" · "+c.kind,url:c.url}))};
}
module.exports={retrieve,referenceAnswer};

