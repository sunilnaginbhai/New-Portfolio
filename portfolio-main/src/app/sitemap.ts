import type { MetadataRoute } from "next";
import { projectsData } from "@/data/projectsData";
import { absolute } from "@/lib/seo";

export const dynamic="force-static";
export default function sitemap():MetadataRoute.Sitemap {
  return ["/","/projects/",...projectsData.map(p=>"/projects/"+p.slug+"/")].map(path=>({url:absolute(path)}));
}
