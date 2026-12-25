// Generate the public RAG index from the same project, skill and profile data
// the portfolio renders. No network calls, private files, or environment secrets.
const fs=require("node:fs"), path=require("node:path"), ts=require("typescript");
const root=path.resolve(__dirname,"..");
function loadTs(file,resolve=()=>{throw new Error("Unexpected import in "+file)}) {
  const source=fs.readFileSync(path.join(root,file),"utf8");
  const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
  const mod={exports:{}};
  new Function("require","module","exports",code)(resolve,mod,mod.exports);
  return mod.exports;
}
const config=loadTs("portfolio.config.ts");
const {projectsData}=loadTs("src/data/projectsData.ts",name=>{if(name==="~/portfolio.config")return config;throw new Error("Unexpected import "+name)});
const {skills}=loadTs("src/data/skills.ts");
const github=require("../src/data/github.json"), leetcode=require("../src/data/leetcode.json");
const data={
  projects:projectsData.map(({slug,title,topic,categories,description,detail,repo,live,tech})=>({slug,title,topic,categories,description,detail,repo,live:live||null,tech})),
  skillGroups:skills,
  links:{...config.links,portfolio:config.portfolio.repo,resume:"https://sunildev.me"+config.portfolio.resume},
  sections:config.sections,
  github:{asOf:github.updatedAt,periodStart:github.start,contributions:github.counts.reduce((sum,n)=>sum+n,0)},
  leetcode:{asOf:leetcode.updatedAt,solved:leetcode.solved,rating:leetcode.rating,contests:leetcode.contests,ratings:leetcode.ratings},
  // Public homepage facts not yet represented by a separate data module.
  publicFacts:[
    {id:"education-school",kind:"Education",anchor:"education",text:"Government Engineering College, Modasa — B.E. in Computer Engineering, Gujarat Technological University, June 2025 to May 2029 (expected). Sheryians Coding School — Cohort 3.0 student. C. N. Vidyalaya, Kapadvanj — completed 12th standard.",tags:"college school university degree graduation 12th sheryians"},
    {id:"aspire",kind:"Leadership",anchor:"intro",text:"Aspire Leaders Program (ALP) — 2026 Graduate. Open to software engineering internships.",tags:"aspire leadership graduate programme program internship"},
    {id:"certificates",kind:"Certifications",anchor:"certificates",text:"The portfolio lists PromptWaves — Signal in the Noise participation; IBM SkillsBuild — Applied Data Science with Python; Google — Fund My Crazy: Build Night Edition; HackerRank — Problem Solving (Basic). Additional licenses and certifications are on his LinkedIn profile.",tags:"certificates certification credentials ibm google hackerrank promptwaves"},
    {id:"hackathons",kind:"Hackathons",anchor:"hackathons",text:"Ryze Hacks 2026 — KYRIX, a study planner for revision around classes and exams. PromptWaves 2026 — SignalForge AI, checking market claims against dated sources.",tags:"hackathon ryze promptwaves participation"},
    {id:"codeforces",kind:"Competitive programming",anchor:"dsa",text:"The homepage lists Codeforces rating 500 (Newbie), dated December 2026. It is a dated snapshot, not a guarantee of the current rating.",tags:"codeforces rating newbie competitive programming contests"},
    {id:"website",kind:"Portfolio navigation",anchor:"top",text:"The public portfolio includes a searchable nine-project directory, filters by category and live demos, individual engineering case studies, GitHub activity, LeetCode history, skills, hackathons, project notes, education, certifications, résumé and contact. It supports keyboard search (Ctrl/Cmd+K), light/dark theme and a project-aware AI guide with portfolio sources.",tags:"website portfolio navigate search features filter theme keyboard"}
  ]
};
const output=JSON.stringify(data,null,2)+"\n";
fs.writeFileSync(path.join(root,"src/data/assistant-site.json"),output);
console.log("Public RAG index:",data.projects.length,"projects,",data.skillGroups.length,"skill groups");
