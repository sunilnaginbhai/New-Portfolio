const DAY = 86400000;
const iso = ms => new Date(ms).toISOString().slice(0,10);
const valid = n => Number.isSafeInteger(n) && n >= 0;

function github(html) {
  // GitHub renders cells by weekday. Match counts to dates by ID before sorting.
  const totals = new Map();
  for (const [,id,n] of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contribution/g)) {
    totals.set(id, n === "No" ? 0 : Number(n.replaceAll(",", "")));
  }
  const days = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    days.push({
      date: tag.match(/data-date="([^"]+)"/)[1],
      count: totals.get(tag.match(/\bid="([^"]+)"/)?.[1]),
      level: Number(tag.match(/data-level="(\d)"/)?.[1])
    });
  }
  return githubDays(days);
}

function githubDays(days) {
  days.sort((a,b) => a.date.localeCompare(b.date));
  const start = days[0]?.date;
  if (days.length < 365 || days.length > 372 || new Date(start).getUTCDay() !== 0 ||
      days.some(({date,count,level},i) => date !== iso(Date.parse(start)+i*DAY)
        || !valid(count) || !valid(level) || level > 4)) throw Error("Incomplete GitHub calendar");
  return {start, counts:days.map(d=>d.count), levels:days.map(d=>d.level)};
}

function leetcode(calendar, solved, rating, contests, history, now = new Date()) {
  const submissions = JSON.parse(calendar.submissionCalendar);
  const end = Date.parse(iso(now));
  const first = end - (364 + now.getUTCDay()) * DAY;
  const counts = [];
  for (let ms = first; ms <= end; ms += DAY) counts.push(submissions[ms / 1000] ?? 0);
  // LeetCode includes registered contests without a recorded rank in the history.
  const ratings = history.filter(c => c.attended && c.ranking > 0).map(c => ({
    title:c.contest.title, date:iso(c.contest.startTime * 1000), rating:Math.round(c.rating)
  })).sort((a,b)=>a.date.localeCompare(b.date));
  if (!counts.every(valid) || ![solved.All,solved.Easy,solved.Medium,solved.Hard].every(valid) ||
    !Number.isFinite(rating) || !valid(contests) || contests === 0 || ratings.length !== contests ||
    ratings.some(c => !valid(c.rating) || !c.title)) throw Error("Incomplete LeetCode data");
  return {start:iso(first), counts, solved, rating:Math.round(rating), contests, ratings};
}

async function request(url, options = {}) {
  const response = await fetch(url,{signal:AbortSignal.timeout(6000), ...options});
  if (!response.ok) throw Error("Upstream returned " + response.status);
  return response;
}

function feed(primary, backup) {
  return async function handler(req, res) {
    if (req.method !== "GET") return res.status(405).end();
    try {
      const result = await primary().catch(backup);
      res.setHeader("Cache-Control","public, max-age=60, s-maxage=600, stale-while-revalidate=120");
      return res.status(200).json({...result, updatedAt:new Date().toISOString()});
    } catch {
      res.setHeader("Cache-Control","no-store");
      return res.status(503).json({error:"Activity unavailable"});
    }
  };
}

module.exports = {github,githubDays,leetcode,request,feed};
