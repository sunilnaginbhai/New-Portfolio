import { experiences } from "@/data/experienceData";
import { GraduationCap, ChevronDown } from "lucide-react";
import Image from "next/image";

export function ExperienceList() {
  return experiences.map(item =>
    <details key={item.title}>
      <summary>
        <span className="tile">{item.icon ? <Image src={item.icon} alt="" width={26} height={26}/> : <GraduationCap size={24}/>}</span>
        <span className="grow"><strong>{item.title}</strong><span className="muted block text-[13px]">{item.role}</span></span>
        <span className="meta hidden sm:block">{item.type}</span><ChevronDown size={15}/>
      </summary>
      <p>{item.text}</p>
    </details>);
}
