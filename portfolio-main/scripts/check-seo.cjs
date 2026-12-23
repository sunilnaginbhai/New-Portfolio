const {parse} = require("node-html-parser");
const {readFileSync, existsSync, readdirSync} = require("node:fs");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const read = path => readFileSync("out/"+path,"utf8");
const urls = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const origin = new URL(urls[0]).origin;
assert(origin.startsWith("https://"));
assert(read("robots.txt").includes("Sitemap: "+origin+"/sitemap.xml"));
assert(!/Disallow:\s*\//i.test(read("robots.txt")));
const pages = new Map();
for(const file of readdirSync("out",{recursive:true})) {
  const path = file.replaceAll("\\","/");
  if(!/(^|\/)index\.html$/.test(path) || path.startsWith("_") || path==="404/index.html") continue;
  pages.set(origin+"/"+path.slice(0,-10),parse(read(file)));
}
assert.deepEqual(urls.sort(),[...pages.keys()].sort());
const unique = {titles:new Set(), descriptions:new Set(), cards:new Set()};
async function check(url,doc) {
  const one = selector=>{
    const matches=doc.querySelectorAll(selector);
    assert.equal(matches.length,1,url+" needs exactly one "+selector);
    return matches[0];
  };
  const meta = key=>one('meta['+(key.startsWith("og:")?"property":"name")+'="'+key+'"]').getAttribute("content");
  const title = one("title").text;
  const description = meta("description");
  assert(title && description && one("h1").text.trim());
  assert.equal(one('link[rel="canonical"]').getAttribute("href"),url);
  assert(!meta("robots").includes("noindex"));
  assert.equal(meta("og:url"),url);
  assert.equal(meta("twitter:card"),"summary_large_image");
  const image=meta("og:image");
  for(const prefix of ["og:","twitter:"]){
    assert.equal(meta(prefix+"image"),image);
    assert.equal(meta(prefix+"title"),title);
    assert.equal(meta(prefix+"description"),description);
  }
  unique.titles.add(title);
  unique.descriptions.add(description);
  unique.cards.add(image);
  assert.equal(new URL(image).origin,origin);
  const {width,height}=await sharp("out"+new URL(image).pathname).metadata();
  assert.deepEqual([width,height],[1200,630]);
  const graph=JSON.parse(one('script[type="application/ld+json"]').innerHTML)["@graph"];
  const entity=type=>graph.find(x=>x["@type"]===type);
  assert(entity("WebSite") && entity("Person").sameAs.length>=4);
  assert(url===origin+"/"?entity("ProfilePage"):entity("BreadcrumbList"));
  for(const element of doc.querySelectorAll("a[href],img")) {
    const img = element.tagName==="IMG";
    if(img) assert(element.hasAttribute("alt"));
    const link=new URL(element.getAttribute(img?"src":"href"),url);
    if(link.origin!==origin) continue;
    const target=pages.get(origin+link.pathname);
    if(link.hash) assert(target?.getElementById(decodeURIComponent(link.hash.slice(1))),link.href);
    assert(target || existsSync("out"+decodeURIComponent(link.pathname)),link.href);
  }
}
(async()=>{
  for(const [url,page] of pages) await check(url,page);
  for(const [key,set] of Object.entries(unique)) assert.equal(set.size,pages.size,"Duplicate "+key);
  assert.deepEqual(parse(read("404.html")).querySelectorAll('meta[name="robots"]').map(m=>m.getAttribute("content")),["noindex"]);
  console.log("SEO checks passed for "+pages.size+" pages");
})().catch(error=>{ console.error(error); process.exitCode=1; });
