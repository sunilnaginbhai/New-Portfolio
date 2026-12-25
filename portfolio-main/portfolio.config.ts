export const portfolio = {
  name: "Sunil Patel",
  fullName: "Sunil Naginbhai Patel",
  description: "Sunil Naginbhai Patel is a full-stack developer and competitive programmer at GEC Modasa, India. Explore his AI projects, source code and hackathon work.",
  location: "Gujarat, India",
  timeZone: "Asia/Kolkata",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://sunildev.me",
  handles: {
    github: "sunilnaginbhai",
    linkedin: "sunil-patel-5ab064384",
    leetcode: "sunil_snp",
    codeforces: "sunilnaginbhai",
  },
  repo: "https://github.com/sunilnaginbhai/New-Portfolio",
  email: "sunilnaginbhai@gmail.com",
  resume: "/assets/files/Sunil_Patel_Resume_v2.pdf",
  portrait: "/assets/images/sunil-portrait.webp",
} as const;

export const links = {
  GitHub: `https://github.com/${portfolio.handles.github}`,
  LinkedIn: `https://www.linkedin.com/in/${portfolio.handles.linkedin}/`,
  LeetCode: `https://leetcode.com/u/${portfolio.handles.leetcode}/`,
  Codeforces: `https://codeforces.com/profile/${portfolio.handles.codeforces}`,
};

export const sections = [
  ["projects","Projects"], ["skills","Skills"], ["github","GitHub"], ["dsa","DSA / CP"], ["hackathons","Hackathons"],
  ["notes","Project notes"], ["education","Education"], ["certificates","Certifications"], ["contact","Contact"],
].map(([id,name]) => ({ name, href: "#" + id }));

