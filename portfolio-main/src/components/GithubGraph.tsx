import { links } from "~/portfolio.config";
import snapshot from "@/data/github.json";

const days = snapshot.counts.map((count,i) => {
  const date = new Date(Date.parse(snapshot.start) + 86400000*i);
  return {count, date: date.toISOString().slice(0,10), level: count === 0 ? 0 : Math.min(4,Math.ceil(count/3))};
});

export function GithubGraph() {
  const total = snapshot.counts.reduce((a,b)=>a+b,0);
  return <figure className="reveal">
    <figcaption className="flex justify-between flex-wrap gap-1">
      <a href={links.GitHub}>{total} contributions</a>
      <span className="meta">{snapshot.start} — {days.at(-1)?.date}</span>
    </figcaption>
    <div className="heat" role="img" aria-label={`${total} contributions by day on GitHub. Darker cells in light mode indicate more activity.`}>
      {days.map(day=><span key={day.date} title={day.date + " · " + day.count} data-level={day.level}/>)}
    </div>
  </figure>;
}
