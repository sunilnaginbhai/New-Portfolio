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

## Portfolio AI assistant

The floating assistant follows the currently viewed project. It uses a local retrieval-augmented generation architecture: the verified reference corpus is chunked by section, ranked with BM25 lexical relevance, query synonyms and project metadata, and the best five passages are sent to Groq. No external vector database is required for this small corpus. Replies show retrieved source links. A clearly labeled deterministic portfolio reference is returned if the provider is missing, slow or unavailable; the browser can also retrieve local references if the function cannot be reached. Public project facts, architecture, testing notes, limitations and suggested questions live in `portfolio-main/src/data/assistant-context.json`. Update that file whenever a project's implementation changes. Project pages use the same data, and the Vercel serverless function supplies it to Groq as verified reference context.

Set `GROQ_API_KEY` under the Vercel project's **Settings → Environment Variables** (Preview and Production as appropriate). Optionally set `GROQ_MODEL`; the default is `llama-3.1-8b-instant`. Redeploy after changing environment variables. Never include a real key in Git, a client-side `NEXT_PUBLIC_` variable, or browser code. Rotate any exposed key. For local end-to-end development use `vercel dev` with a local, ignored environment file or Vercel environment variables; plain Next.js static development does not serve the Vercel function.

The public POST `/api/assistant` endpoint validates message roles, size, project IDs and same-origin browser requests, caps model output and applies a best-effort per-instance request limit. The endpoint has no tools or access to private repositories. For public production use configure a durable Vercel Firewall/API rate limit and Groq usage controls; the in-memory limiter alone is not distributed protection. Visitors are informed that their questions are sent to AI. Conversation history is in React state only; opening a different project starts a new session.

Run `node --test tests/assistant.test.cjs` inside `portfolio-main` to test the server handler with a mocked provider.
