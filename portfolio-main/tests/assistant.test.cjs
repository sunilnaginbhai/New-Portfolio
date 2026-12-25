const test = require("node:test");
const assert = require("node:assert/strict");
const handler = require("../api/assistant.js");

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

test("missing credentials return a safe configuration error", async () => {
  const previous = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try { const r = reply(); await handler(request(),r); assert.equal(r.code,503); assert.match(r.body.error,/not configured/); }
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
    assert.deepEqual(r.body,{answer:"KYRIX uses streamed records."});
    assert.equal(captured.url,"https://api.groq.com/openai/v1/chat/completions");
    assert.equal(captured.options.headers.Authorization,"Bearer test-placeholder");
    assert.match(captured.payload.messages[0].content,/Current page: KYRIX/);
    assert.match(captured.payload.messages[0].content,/incomplete records/);
    assert.equal(captured.payload.messages[1].role,"user");
    assert.equal(captured.payload.max_completion_tokens,300);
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
      assert.equal(r.code,502);
      assert(!JSON.stringify(r.body).includes("provider secret detail"));
    }
    const limited = reply(); await handler(request({socket:{remoteAddress:"burst-test"}}),limited);
    assert.equal(limited.code,429); assert.equal(limited.headers["Retry-After"],"60");
  } finally {
    global.fetch = original;
    if (previous === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = previous;
  }
});
