const { github, githubDays, request, feed } = require("../src/lib/activity.cjs");
const username = "sunilnaginbhai";

module.exports = feed(async () => {
  const res = await request("https://github.com/users/" + username + "/contributions", {
    headers: {"Accept-Language":"en-US"}
  });
  return github(await res.text());
}, async () => {
  const res = await request("https://github-contributions-api.jogruber.de/v4/" + username + "?y=last");
  return githubDays((await res.json()).contributions);
});
