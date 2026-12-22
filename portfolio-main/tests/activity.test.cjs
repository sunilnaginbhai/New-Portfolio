const test = require("node:test");
const assert = require("node:assert/strict");
const {github, leetcode, feed} = require("../src/lib/activity.cjs");

test("GitHub preserves the date and intensity when cells arrive out of order", () => {
  const cells = Array.from({length:365},(_,i)=>{
    const id = "contribution-day-component-"+i%7+"-"+Math.floor(i/7);
    const date = new Date(Date.UTC(2026,0,4+i)).toISOString().slice(0,10);
    return '<td data-level="'+(i===10?4:0)+'" id="'+id+'" data-date="'+date+'"></td>'+
      '<tool-tip for="'+id+'">'+(i===10?51:"No")+' contributions on '+date+'</tool-tip>';
  });
  const result = github(cells.reverse().join(""));
  assert.equal(result.start,"2026-01-04");
  assert.equal(result.counts[10],51);
  assert.equal(result.levels[10],4);
  assert.equal(result.counts[11],0);
  assert.throws(()=>github(cells.slice(1).join("")),/Incomplete/);
});

test("LeetCode includes only ranked contests and preserves UTC day boundaries", () => {
  const now = new Date("2026-01-01T23:55:00Z");
  const timestamp = Date.parse("2025-12-31")/1000;
  const history = [0,123].map(ranking=>({ranking,attended:true,rating:1621.09,
    contest:{title:"Weekly Contest",startTime:timestamp}}));
  const result = leetcode({submissionCalendar:JSON.stringify({[timestamp]:3})},
    {All:1,Easy:1,Medium:0,Hard:0},1621.09,1,history,now);
  assert.deepEqual(result.counts.slice(-2),[3,0]);
  assert.equal(result.ratings.length,1);
  assert.equal(result.ratings[0].rating,1621);
  assert.equal(new Date(result.start).getUTCDay(),0);
});

test("A failed source uses the backup and a total outage is never cached as zero activity", async ()=>{
  const unavailable = async ()=>{throw Error("offline")};
  const res = {
    setHeader(key,value){this[key]=value},
    status(code){this.code=code;return this},
    json(data){this.data=data}
  };
  await feed(unavailable,async()=>({counts:[4]}))({method:"GET"},res);
  assert.equal(res.code,200);
  assert.deepEqual(res.data.counts,[4]);
  await feed(unavailable,unavailable)({method:"GET"},res);
  assert.equal(res.code,503);
  assert.equal(res["Cache-Control"],"no-store");
});
