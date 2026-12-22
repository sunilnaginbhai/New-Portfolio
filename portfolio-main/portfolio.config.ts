export const portfolio = {
  name: "Sunil Patel",
  tagline: "Student full-stack developer",
  description: "I study computer engineering in Modasa, Gujarat. Explore my web apps, developer tools, hackathon projects and programming practice.",
  location: "Gujarat, India",
  timeZone: "Asia/Kolkata",
  url: "https://www.sunildev.me",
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
  ["github","GitHub"], ["dsa","DSA / CP"], ["practice","Algorithm lab"], ["hackathons","Hackathons"], ["skills","Skills"],
  ["projects","Projects"], ["notes","Project notes"], ["education","Education"], ["certificates","Certifications"], ["contact","Contact"],
].map(([id,name]) => ({ name, href: "#" + id }));
