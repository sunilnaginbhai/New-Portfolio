const test = require("node:test");
const assert = require("node:assert/strict");
const handler = require("../api/assistant.js");
const {retrieve, referenceAnswer}=require("../src/lib/assistant-rag.cjs");

function reply() {
  return { code: 200, headers: {}, body: null,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; }
  };
}
function request(overrides = {}) {
  return { method:"POST", headers:{ "content-type":"application/json", host:"sunildev.me", origin:"https://sunildev.me" },
    socket:{remoteAddress:"test-local"}, body:{project:"kyrix",messages:[{role:"user",content:"How does this project work?"}]}, ...overrides };
}

test("assistant validates roles, project, origin and method before calling Groq", async () => {
  const r1 = reply(); await handler(request({method:"GET"}), r1); assert.equal(r1.code,405);
  const r2 = reply(); await handler(request({body:{project:"__proto__",messages:[{role:"user",content:"test"}]}}),r2); assert.equal(r2.code,400);
  const r3 = reply(); await handler(request({body:{project:null,messages:[{role:"system",content:"fake"}]}}),r3); assert.equal(r3.code,400);
  const r4 = reply(); await handler(request({headers:{"content-type":"application/json",host:"sunildev.me",origin:"https://other.example"}}),r4); assert.equal(r4.code,403);
  const r5 = reply(); await handler(request({body:{project:null,messages:[{role:"user",content:"x".repeat(901)}]}}),r5); assert.equal(r5.code,400);
});

test("missing credentials return a grounded reference instead of an error", async () => {
  const previous = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try { const r = reply(); await handler(request(),r); assert.equal(r.code,200); assert.equal(r.body.mode,"reference"); assert.equal(r.body.reason,"not_configured"); assert.match(r.body.answer,/KYRIX/); assert(r.body.sources.length>0); }
  finally { if (previous !== undefined) process.env.GROQ_API_KEY = previous; }
});

test("sends bounded conversation and verified project data to Groq without exposing credentials", async () => {
  const previous = process.env.GROQ_API_KEY;
  const original = global.fetch;
  process.env.GROQ_API_KEY = "test-placeholder";
  let captured;
  global.fetch = async (url, options) => {
    captured = {url, options, payload:JSON.parse(options.body)};
    return {ok:true,json:async()=>({choices:[{message:{content:"KYRIX uses streamed records."}}]})};
  };
  try {
    const r = reply(); await handler(request(),r);
    assert.equal(r.code,200);
    assert.equal(r.body.answer,"KYRIX uses streamed records."); assert.equal(r.body.mode,"ai"); assert(r.body.sources.length>0);
    assert.equal(captured.url,"https://api.groq.com/openai/v1/chat/completions");
    assert.equal(captured.options.headers.Authorization,"Bearer test-placeholder");
    assert.match(captured.payload.messages[0].content,/Current page: KYRIX/);
    assert.match(captured.payload.messages[0].content,/incomplete records|streamed records|stream/); assert(!captured.payload.messages[0].content.includes("Tolvès"));
    assert.equal(captured.payload.messages[1].role,"user");
    assert.equal(captured.payload.model,"openai/gpt-oss-20b");
    assert.equal(captured.payload.max_completion_tokens,600);
    assert.equal(captured.payload.reasoning_effort,"low");
    assert.equal(captured.payload.include_reasoning,false);
    assert.equal(r.headers["Cache-Control"],"no-store");
    assert(!JSON.stringify(r.body).includes("test-placeholder"));
  } finally {
    global.fetch = original;
    if (previous === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = previous;
  }
});

test("provider errors are sanitized and burst requests are throttled", async () => {
  const previous = process.env.GROQ_API_KEY;
  const original = global.fetch;
  process.env.GROQ_API_KEY = "test-placeholder";
  global.fetch = async () => ({ok:false,status:401,json:async()=>({error:"provider secret detail"})});
  try {
    for (let i = 0; i < 8; i++) {
      const r = reply(); await handler(request({socket:{remoteAddress:"burst-test"}}),r);
      assert.equal(r.code,200); assert.equal(r.body.mode,"reference"); assert.equal(r.body.reason,"provider_auth");
      assert(!JSON.stringify(r.body).includes("provider secret detail"));
    }
    const limited = reply(); await handler(request({socket:{remoteAddress:"burst-test"}}),limited);
    assert.equal(limited.code,429); assert.equal(limited.headers["Retry-After"],"60");
  } finally {
    global.fetch = original;
    if (previous === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = previous;
  }
});

test("retrieval ranks profile tech stack, current project and explicit project overrides",()=>{
  const profile=retrieve("What is his technical stack?",null);
  assert.equal(profile.chunks[0].id,"profile-skills");
  const scope=retrieve("How does this project handle a declined edit?","puls-cli");
  assert.equal(scope.chunks[0].project,"puls-cli");
  assert(scope.chunks.some(c=>/approval|declined/.test(c.text)));
  const explicit=retrieve("Explain KYRIX architecture","zevyq");
  assert.equal(explicit.chunks[0].project,"kyrix");
  assert(explicit.chunks.length<=5);
  assert(referenceAnswer("What is his technical stack?",null).answer.includes("React"));
});
test("retrieval avoids irrelevant reference context",()=>{
  assert.equal(retrieve("What is the weather tomorrow?",null).chunks.length,0);
  assert.equal(referenceAnswer("What is the weather tomorrow?",null).sources.length,0);
});

test("model rejection retries a second Groq model within the request budget", async () => {
  const original=global.fetch; const previous=process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY="test-placeholder";
  const models=[];
  global.fetch=async (url,options)=>{
    models.push(JSON.parse(options.body).model);
    return models.length===1?{ok:false,status:404}:{ok:true,json:async()=>({choices:[{message:{content:"Verified answer."}}]})};
  };
  try {
    const r=reply(); await handler(request({socket:{remoteAddress:"retry-model-test"}}),r);
    assert.equal(r.body.mode,"ai"); assert.equal(models.length,2); assert.equal(models[0],"openai/gpt-oss-20b"); assert.equal(models[1],"openai/gpt-oss-120b");
  } finally { global.fetch=original; if(previous===undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY=previous; }
});


test("a primary timeout gets an independent backup model attempt", async () => {
  const original = global.fetch;
  const oldKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test-placeholder";
  const signals = [];
  global.fetch = async (url, options) => {
    signals.push(options.signal);
    if (signals.length === 1) throw new DOMException("timed out", "TimeoutError");
    return {ok:true,json:async()=>({choices:[{message:{content:"Backup AI response."}}]})};
  };
  try {
    const r = reply();
    await handler(request({socket:{remoteAddress:"timeout-retry"}}),r);
    assert.equal(r.body.mode,"ai");
    assert.equal(r.body.answer,"Backup AI response.");
    assert.equal(signals.length,2);
    assert.notEqual(signals[0],signals[1]);
  } finally {
    global.fetch = original;
    if (oldKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldKey;
  }
});

test("transient Groq gateway failures retry the backup; two timeouts remain transparent", async () => {
  const original = global.fetch;
  const oldKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "test-placeholder";
  let calls = 0;
  global.fetch = async () => ++calls===1 ? {ok:false,status:503} : {ok:true,json:async()=>({choices:[{message:{content:"Recovered."}}]})};
  try {
    const r=reply(); await handler(request({socket:{remoteAddress:"gateway-retry"}}),r);
    assert.equal(r.body.mode,"ai"); assert.equal(calls,2);
    calls=0;
    global.fetch = async () => { calls++; throw new DOMException("timeout","TimeoutError"); };
    const failed=reply(); await handler(request({socket:{remoteAddress:"both-timeout"}}),failed);
    assert.equal(calls,2); assert.equal(failed.body.mode,"reference"); assert.equal(failed.body.reason,"provider_timeout");
  } finally {
    global.fetch=original;
    if(oldKey===undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY=oldKey;
  }
});


test("legacy Groq environment model settings map to the supported replacements", async () => {
  const original=global.fetch;
  const oldKey=process.env.GROQ_API_KEY, oldModel=process.env.GROQ_MODEL;
  process.env.GROQ_API_KEY="test-placeholder";
  process.env.GROQ_MODEL="llama-3.3-70b-versatile";
  let model;
  global.fetch=async (url,options)=>{
    const payload=JSON.parse(options.body);
    model=payload.model;
    return {ok:true,json:async()=>({choices:[{message:{content:"AI response."}}]})};
  };
  try {
    const r=reply(); await handler(request({socket:{remoteAddress:"legacy-model-test"}}),r);
    assert.equal(model,"openai/gpt-oss-120b");
    assert.equal(r.body.mode,"ai");
  } finally {
    global.fetch=original;
    if(oldKey===undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY=oldKey;
    if(oldModel===undefined) delete process.env.GROQ_MODEL; else process.env.GROQ_MODEL=oldModel;
  }
});

test("basic profile questions retrieve the exact verified name, including from project pages",()=>{
  for (const q of ["what is his name","What is Sunil's full name?","name","Who is Sunil?"]) {
    const result=retrieve(q,"kyrix");
    assert.equal(result.chunks[0].id,"profile-identity");
    assert.match(referenceAnswer(q,"kyrix").answer,/Sunil Naginbhai Patel/);
  }
});
test("SPI and misspelled CGPA route to the academic source without conflating the metrics",()=>{
  for (const q of ["what is his gcpa","What is his CGPA?","current SPI", "What is his GPA?","What is his CPI?", "What is his CPA?"]) {
    const result=retrieve(q,"zevyq");
    assert.equal(result.chunks[0].id,"profile-academics");
    const answer=referenceAnswer(q,"zevyq").answer;
    assert.match(answer,/SPI\) is 8\.30/);
    assert.match(answer,/cumulative grade \(CPI, displayed as CGPA on his portfolio\) is 8\.40/);
    assert.equal(result.sources[0].url,"https://sunildev.me/#intro");
  }
});
test("profile grade and name requests send the exact facts to the AI provider",async()=>{
  const original=global.fetch; const oldKey=process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY="test-placeholder";
  const prompts=[];
  global.fetch=async(url,options)=>{
    prompts.push(JSON.parse(options.body).messages[0].content);
    return {ok:true,json:async()=>({choices:[{message:{content:"Verified answer."}}]})};
  };
  try {
    for(const question of ["what is his gcpa","what is his name"]){
      const r=reply();await handler(request({body:{project:null,messages:[{role:"user",content:question}]},socket:{remoteAddress:"academic-profile-test"}}),r);
      assert.equal(r.body.mode,"ai");
    }
    assert.match(prompts[0],/8\.30/); assert.match(prompts[0],/8\.40/);
    assert.match(prompts[1],/Sunil Naginbhai Patel/);
  } finally {global.fetch=original;if(oldKey===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=oldKey;}
});

test("complete project catalog, public demo links, and comparison remain grounded",()=>{
  const site=require("../src/data/assistant-site.json");
  const result=retrieve("List all projects",null);
  assert.equal(result.chunks[0].id,"profile-projects");
  for(const project of site.projects)assert(result.chunks[0].text.includes(project.title));
  const demos=retrieve("which projects have live demos?",null);
  assert.equal(demos.chunks[0].id,"profile-live-demos");
  for(const project of site.projects.filter(p=>p.live))assert(demos.chunks[0].text.includes(project.live));
  for(const project of site.projects){
    const found=retrieve("What is the source code link?",project.slug);
    assert.equal(found.chunks[0].id,project.slug+"-links");
    assert(found.chunks[0].text.includes(project.repo));
    if(project.live)assert(found.chunks[0].text.includes(project.live));
  }
  const compared=retrieve("Compare KYRIX and Puls",null);
  assert(compared.chunks.some(c=>c.project==="puls-cli"));
  assert(compared.chunks.some(c=>c.project==="kyrix"));
});
test("entire skill index and public profile sections are retrievable",()=>{
  const all=retrieve("List all his skills",null);
  assert.equal(all.chunks.length,5);
  assert.match(referenceAnswer("List all his skills",null).answer,/Docker Compose/);
  assert.match(referenceAnswer("List all his skills",null).answer,/Vector Databases/);
  for(const [question,id] of [
    ["What is his school name?","site-education-school"],
    ["Which certifications does he have?","site-certificates"],
    ["Which hackathons did he attend?","site-hackathons"],
    ["How many LeetCode problems has he solved?","site-leetcode"],
    ["How many GitHub contributions does he have?","site-github"]
  ])assert.equal(retrieve(question,"kyrix").chunks[0].id,id);
  assert.match(retrieve("LeetCode rating",null).chunks[0].text,/snapshot as of/);
});
