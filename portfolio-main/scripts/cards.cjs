// Render share images once, after the static export. No runtime image server.
const fs = require("node:fs/promises");
const {ImageResponse} = require("next/og");
const {createElement:h} = require("react");
const sharp = require("sharp");
const box = (style,...children)=>h("div",{style:{display:"flex",...style}},...children);
const img = (src,style)=>h("img",{src,style});
async function image(input,width,height,fit="cover"){
  const bytes=await sharp(input).resize(width,height,{fit,background:"#132541"}).png().toBuffer();
  return "data:image/png;base64,"+bytes.toString("base64");
}
async function main(){
  await fs.mkdir("out/social",{recursive:true});
  const background=await image("public/banner-dark.webp",1200,400);
  const portrait=await image("public/assets/images/sunil-portrait.webp",196,196);
  const slugs=(await fs.readdir("out/projects",{withFileTypes:true})).filter(f=>f.isDirectory()&&!f.name.startsWith("_"));
  for(const slug of ["sunil-patel","projects",...slugs.map(d=>d.name)]){
    const home=slug==="sunil-patel";
    const index=slug==="projects";
    const dir=home?"":index?"projects/":"projects/"+slug+"/";
    const html=await fs.readFile("out/"+dir+"index.html","utf8");
    const title=home?"Sunil Patel":index?"Selected projects":html.match(/<h1[^>]*>([^<]+)</)[1];
    const sub=home?"Full-stack developer  /  GEC Modasa":index?"Web apps, AI and developer tools":html.match(/<title>[^<]+? · (.*?) \|/)[1];
    const shot=!home&&!index?await image("out"+html.match(/<img [^>]*?src="(\/[^"]+)"/)[1],548,326,"contain"):null;
    const body=box({width:1200,height:630,backgroundColor:"#06142a",color:"#f6f8ff",position:"relative",flexDirection:"column"},
      img(background,{position:"absolute",left:0,bottom:0,width:1200,height:400}),
      box({position:"absolute",inset:0,width:1200,height:630,background:"linear-gradient(180deg,#06142a 28%,rgba(6,20,42,0) 90%)"}),
      box({position:"absolute",top:70,left:68,fontSize:26,color:"#abc8fa",letterSpacing:2},home?"SUNILDEV.ME":"SUNIL PATEL   /   SUNILDEV.ME"),
      box({position:"absolute",left:64,top:140,width:shot?515:800,fontSize:shot?61:92,letterSpacing:-3,lineHeight:1.08,flexDirection:"column"},
        title,box({marginTop:24,fontSize:shot?28:35,letterSpacing:0,color:"#d5e5ff"},sub)),
      shot?img(shot,{position:"absolute",top:125,right:52,width:548,height:326,borderRadius:16}):
        img(portrait,{position:"absolute",right:80,top:68,width:196,height:196,background:"#e0e9fb",borderRadius:98,border:"4px solid #94b4e5"}));
    const card=new ImageResponse(body,{width:1200,height:630});
    await sharp(Buffer.from(await card.arrayBuffer())).jpeg({quality:90,mozjpeg:true}).toFile("out/social/"+slug+".jpg");
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
