import type { Metadata } from "next";
import { links, portfolio } from "~/portfolio.config";
import type { Project } from "@/data/projectsData";

export const absolute = (path:string) => new URL(path,portfolio.url).href;
const home = absolute("/");
const author = {"@id":home+"#person"};
const site = {"@id":home+"#website"};
const identity = {
  "@type":"Person", ...author, name:portfolio.fullName, alternateName:portfolio.name,
  url:home, image:absolute(portfolio.portrait), sameAs:Object.values(links),
  description:portfolio.description,
  knowsAbout:["Full-stack development","AI applications","Competitive programming","C++","TypeScript"],
  affiliation:{"@type":"CollegeOrUniversity",name:"Government Engineering College, Modasa",url:"https://www.gecmodasa.ac.in/"}
};
const website = {"@type":"WebSite",...site,name:"Sunil Patel Portfolio",url:home,publisher:author,inLanguage:"en-IN"};

export function pageMeta(path:string,title:string,description:string,card:string,alt:string):Metadata {
  const url=absolute(path);
  const image=absolute("/social/"+card+".jpg");
  return {
    robots:{index:true,follow:true,googleBot:{"max-image-preview":"large"}},
    title,description,alternates:{canonical:url},
    openGraph:{title,description,url,siteName:website.name,type:path==="/"?"profile":"website",
      locale:"en_IN",images:[{url:image,width:1200,height:630,alt,type:"image/jpeg"}]},
    twitter:{card:"summary_large_image",title,description,images:[{url:image,alt}]}
  };
}

export function StructuredData({path,project,projects}:{path:string;project?:Project;projects?:Project[]}){
  const url=absolute(path);
  const profile=path==="/";
  const crumbs=[["Sunil Patel",home],["Projects",absolute("/projects/")]];
  if(project) crumbs.push([project.title,url]);
  const breadcrumb={"@type":"BreadcrumbList","@id":url+"#breadcrumbs",
    itemListElement:crumbs.map(([name,item],i)=>({"@type":"ListItem",position:i+1,name,item}))};
  const entity=project ? {
    "@type":"SoftwareSourceCode","@id":url+"#source",name:project.title,
    description:project.description,codeRepository:project.repo,url,author,
    image:absolute("/social/"+project.slug+".jpg")
  } : projects ? {
    "@type":"ItemList",itemListElement:projects.map((p,i)=>({"@type":"ListItem",position:i+1,
      name:p.title,url:absolute("/projects/"+p.slug+"/")}))
  } : author;
  const page={
    "@type":profile?"ProfilePage":project?"WebPage":"CollectionPage",
    "@id":url+"#page",url,isPartOf:site,mainEntity:entity,inLanguage:"en-IN",
    name:profile?portfolio.fullName:project?.title??"Projects by Sunil Patel",
    ...(!profile && {breadcrumb:{"@id":breadcrumb["@id"]}})
  };
  const data={"@context":"https://schema.org","@graph":[website,identity,page,...(profile?[]:[breadcrumb])]};
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}
