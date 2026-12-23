# Sunil Patel portfolio SEO audit

23 December 2026 · Baseline [4a4ec84](https://github.com/sunilnaginbhai/New-Portfolio/commit/4a4ec84d540ad4b2b30a43694465eef3ff863417). The priority is helping someone who knows Sunil's name, college or projects find the right developer. Track “Sunil Naginbhai Patel” and “Sunil Patel Developer” first. A broad query such as “Sunil” has many possible meanings.

## What changed

| Static export | Before | After |
|---|---:|---:|
| Public HTML pages with a single H1 | 11 | 11 |
| Distinct titles | 11 | 11 |
| Distinct descriptions | 10 | 11 |
| Canonical links | 0 | 11 |
| Pages with JSON-LD | 0 | 11 |
| Distinct Open Graph titles / images | 1 / 1 | 11 / 11 |
| Sitemap URLs | 0 | 11 |
| robots.txt | Missing | Present |
| Homepage HTML, bytes | 168,546 | 109,722 |

The original Next.js export already served readable HTML. The project directory repeated the home description and project shares inherited the home preview. The release keeps static generation, clean project slugs, the existing Skills layout, animations and mobile controls. Titles and descriptions now follow project data. Open Graph and X use 1200 × 630 cards built from the portrait, artwork and project screenshots. Edit project titles, topics, alt text and screenshots in [projectsData.ts](portfolio-main/src/data/projectsData.ts). Run the production build to regenerate the cards.

The homepage pairs the full name with the familiar short name, computer engineering at GEC Modasa, Gujarat, competitive programming and actual AI work. Zevyq and Puls link to their own pages. Hackathon entries explain what KYRIX and SignalForge do without claiming prizes. Project notes explain failure cases, link to source material and sit alongside certificates and contest activity. Each detail page includes an implementation heading, project links and a path back to the directory. The navigation label no longer creates a stray heading.

A stable Person ID connects the ProfilePage and WebSite with GitHub, LinkedIn, LeetCode and Codeforces. Project pages use SoftwareSourceCode, the directory uses ItemList, and nested pages include BreadcrumbList. The same facts are readable in HTML. Verify with [Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org Validator](https://validator.schema.org/). Some valid types have no Google search enhancement.

## Measured mobile results

Three cold Lighthouse 13.9.1 mobile runs per build per setup, local Chromium, simulated throttling, identical activity snapshots. The table shows the median of each metric independently. Gzip applied to text assets on both builds in the compressed series. The plain server sent raw files. These are lab measurements of the homepage before enabling optional analytics. They don't measure production latency, user interaction or rank.

| Metric | Gzip before | Gzip after | Plain before | Plain after |
|---|---:|---:|---:|---:|
| Performance | 88 | 95 | 77 | 90 |
| SEO | 100 | 100 | 100 | 100 |
| Accessibility | 100 | 100 | 100 | 100 |
| First contentful paint | 1.06 s | 1.06 s | 1.96 s | 1.65 s |
| Largest contentful paint | 3.98 s | 2.93 s | 5.55 s | 3.53 s |
| Total blocking time | 45 ms | 128 ms | 77 ms | 34 ms |
| Cumulative layout shift | .001 | .001 | .001 | .001 |
| Speed index | 1.59 s | 1.39 s | 3.01 s | 2.35 s |
| Total transfer, bytes | 873,404 | 640,935 | 1,456,351 | 1,170,619 |

Compressed performance scores were 86/88/88 and 95/92/95. Transfer fell 27%. Blocking time increased in the compressed sample, with new results ranging from 33 to 175 ms. Profile graph mounting and main-thread work on a lower-end phone next. The LCP goal of 2.5 seconds still needs work. Test the initial theme image priority on both light and dark devices. Check production mobile p75 LCP, INP and CLS in [PageSpeed Insights](https://pagespeed.web.dev/) and Search Console when enough traffic exists. INP needs real interactions. No field metrics or search positions were available for this audit.

Responsive WebP banners and a smaller portrait reduce early transfer. The build keeps HTML activity summaries, reserves calendar space and defers hundreds of buttons until near the viewport. Lenis loads separately when motion is allowed. Below-fold images use lazy loading. Vercel caches media for one day with a stale revalidation window. API responses get a noindex header. The error page retains noindex.

## Indexing checks and account setup

1. Verify the primary domain first. The Vercel production alias responded, while the audit network filtered both custom hosts with HTTP 403. This leaves Google's access unknown. Check the apex and www variant in Vercel Domains, including HTTPS and DNS. The configured canonical is https://sunildev.me/ because this is the requested address. If www is the final address set NEXT_PUBLIC_SITE_URL to https://www.sunildev.me and rebuild. Redirect secondary domains permanently to the confirmed host, retaining paths. Test a project and avoid redirect loops. Both slash variants responded on the alias during the audit. The sitemap, internal project links and canonicals use trailing slashes. Keep API paths working when changing redirects.
2. In [Search Console](https://search.google.com/search-console) add a Domain property for sunildev.me. Copy Google's unique TXT record to the DNS root, verify and leave the record in place. Alternatively use a URL-prefix property and set GOOGLE_SITE_VERIFICATION to the HTML meta content value in Vercel, redeploy and verify.
3. Open [robots.txt](https://sunildev.me/robots.txt) and [sitemap.xml](https://sunildev.me/sitemap.xml) on the confirmed primary host. Check for 200 responses and the 11 correct URLs. In Sitemaps submit the final sitemap URL. Inspect home, /projects/, /projects/zevyq/ and /projects/puls-cli/ with Test live URL. Check rendered content, indexing permission and selected canonical. Request indexing for key pages once accessible. In Bing Webmaster Tools import the verified site or verify separately and submit the same sitemap.
4. Check Page indexing weekly. Fix DNS or firewall errors before editing content. For duplicates, align redirects and links with Google's selected canonical. For discovered or crawled pages pending indexing, inspect the rendered page, distinctive project evidence and incoming links. Keep genuinely removed pages at 404. No private coverage report was available. Search sampling alone cannot establish indexing.
5. In Vercel enable Web Analytics for this project, then set ENABLE_ANALYTICS=true for production and redeploy. Verify a page view in the dashboard after visiting a project without a blocker. The integration is gated until enabled. Keep verification tokens and private exports out of source control.
6. Public robots rules allow crawlers including Googlebot, Bingbot and OAI-SearchBot. Verify that hosting protections allow legitimate crawlers. Use accurate project names, source links, original explanations and consistent attribution. Search and AI citations remain editorial decisions of each service.

Before updates, 22 of 26 external destinations returned 200. LeetCode and Codeforces returned 403, and LinkedIn profile and certification links returned 999. Verify these four manually while signed out before changing them. No confirmed dead destination was found. Local links, fragments, images, preview dimensions, canonical uniqueness, JSON-LD presence, robots and sitemap coverage are checked during every production build.

## Measure search visibility

In Search Console Performance choose Web, last 28 complete days and the Queries tab. Export CSV in English, unzip locally and repeat for the preceding 28 days using the same country and device filters. Use individual periods. From portfolio-main run the following commands with your local file paths.

```sh
python scripts/search-console.py current/Queries.csv previous/Queries.csv
npm run build
npm run seo:check
```

The tracker covers the ten requested terms and three name variants. It reports exact query clicks, impressions, CTR and average position change. A positive gain means a smaller position number. Missing queries can reflect reporting limits. Check the Pages tab for each priority query to see which URL ranks. Save monthly snapshots privately. Compare India and worldwide separately, then split mobile and desktop if traffic supports it.

## Authority plan

- **Days 1–30** — Complete verification, sitemap submission and baseline exports. Check all 11 URLs. Use the same portrait and canonical URL on GitHub, LinkedIn, LeetCode and Codeforces where supported. Suggested headline “Sunil Patel | Full-stack developer and competitive programmer | GEC Modasa”. Suggested bio “I’m Sunil Naginbhai Patel, a computer engineering student in Gujarat. I build AI tools for the web and terminal, including Zevyq and Puls-CLI Agent.” Link each owned project README to its relevant case study.
- **Days 31–60** — Publish a reproducible note on recovering an interrupted Zevyq stream and a second on testing declined edits in Puls. Include real commands, results, source links and limitations. Add contextual links from their project pages. Update existing hackathon submissions where allowed. Offer a technical walkthrough to a GEC Modasa student club and let editors decide whether to link it. Track referral visits and indexed project URLs.
- **Days 61–90** — Compare equivalent 28-day periods. For high-impression, low-CTR pages test a clearer title on one page at a time. Expand a project with a real issue, fix and measured outcome when queries show technical interest. Review earned references, redirects, crawl errors and mobile field data. Keep terms with little data under observation. Avoid paid links, mass submissions, doorway pages and unsupported employment or award claims.

## References

[Verification](https://support.google.com/webmasters/answer/9008080) · [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [ProfilePage](https://developers.google.com/search/docs/appearance/structured-data/profile-page) · [Google AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) · [OpenAI crawlers](https://developers.openai.com/api/docs/bots) · [Bing](https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed) · [Vercel Analytics](https://vercel.com/docs/analytics/quickstart)
