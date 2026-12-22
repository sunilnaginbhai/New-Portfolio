const { leetcode, request, feed } = require("../src/lib/activity.cjs");
const username = "sunil_snp";
const query = `query Activity($username:String!) {
  matchedUser(username:$username) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    userCalendar { submissionCalendar }
  }
  userContestRanking(username:$username) { rating attendedContestsCount }
  userContestRankingHistory(username:$username) { attended ranking rating contest { title startTime } }
}`;

module.exports = feed(async () => {
  const res = await request("https://leetcode.com/graphql/", {
    method:"POST",
    headers:{"Content-Type":"application/json", Referer:"https://leetcode.com/"},
    body: JSON.stringify({query, variables:{username}})
  });
  const {matchedUser, userContestRanking:rank, userContestRankingHistory:history} = (await res.json()).data;
  const solved = Object.fromEntries(matchedUser.submitStatsGlobal.acSubmissionNum.map(d => [d.difficulty,d.count]));
  return leetcode(matchedUser.userCalendar, solved, rank.rating, rank.attendedContestsCount, history);
}, async () => {
  const [calendar, totals, rank] = await Promise.all(["calendar","solved","contest"].map(async path =>
    (await request("https://alfa-leetcode-api.onrender.com/" + username + "/" + path)).json()
  ));
  const solved = {All:totals.solvedProblem, Easy:totals.easySolved, Medium:totals.mediumSolved, Hard:totals.hardSolved};
  return leetcode(calendar, solved, rank.contestRating, rank.contestAttend, rank.contestParticipation);
});
