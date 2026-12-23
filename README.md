# Sunil Patel · Portfolio

My portfolio includes projects, hackathons, programming practice, education and certificates. The site uses Next.js, TypeScript, Tailwind CSS and Lenis.

[Portfolio](https://new-sunil-portfolio.vercel.app/) · [All projects](https://new-sunil-portfolio.vercel.app/projects/) · [SEO audit and monitoring](SEO.md)

## Local development

Use Node.js 22 or 24. From the repository root, run the following commands.

```sh
cd portfolio-main
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run typecheck` and `npm run build` to verify the static export. The Vercel project root is `portfolio-main` and the output directory is `out`.

## Updating content

- Change contact links and handles in [portfolio.config.ts](portfolio-main/portfolio.config.ts).
- Edit the [project list](portfolio-main/src/data/projectsData.ts) to update the project pages, filters, search menu and gallery. The first three projects appear in the scroll stack.
- GitHub and LeetCode refresh on page load, on return to the tab and every ten minutes while visible. Vercel serves the two functions under [api](portfolio-main/api) and caches successful responses for ten minutes. The public GitHub calendar and LeetCode GraphQL API are the primary sources. The backup sources are github-contributions-api.jogruber.de and alfa-leetcode-api.onrender.com. No tokens are required.
- Static hosting and plain Next development use the dated snapshots in [src/data](portfolio-main/src/data) when the endpoints are unavailable. Run `vercel dev` to include the functions locally. Update the usernames in the functions and snapshots too if you change accounts.
- Place images and documents under [public](portfolio-main/public).

The banner cycles through daylight, sunset, moonlight and aurora every 12 seconds while the tab is visible. Reduced motion keeps the banner still. The command menu opens with Ctrl+K or Cmd+K. Reduced motion turns off smooth scrolling, card stacking and scroll effects.

## Credits

Adapted from [Paras’s portfolio](https://github.com/Paras-ydv/portfolio/tree/c463037), including its banner artwork, components and layout, under the [MIT license](portfolio-main/LICENSE). The project stack and scroll-linked typography take inspiration from [AW Media](https://awmedia.marketing/).

## Artwork and seasonal banner

The banner uses India time. March through May brings summer light, June through October brings monsoon rain and November through February brings winter colors. The calendar is a visual convention, independent of actual weather. Reduced motion keeps the seasonal palette and hides particles.

The education and graduate marks come from [GEC Modasa](https://www.gecmodasa.ac.in/), [Sheryians](https://www.sheryians.com/) and [Aspire Institute](https://www.aspireleaders.org/). Zevyq previews use the project frontend with sample chats. Puls previews render its terminal output with an example workspace. Edit the two featured projects in the project list to change their preview pairs.
