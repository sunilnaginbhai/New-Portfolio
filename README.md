# Sunil Patel · Portfolio

My portfolio includes projects, hackathons, programming practice, education and certificates. The site uses Next.js, TypeScript, Tailwind CSS and Lenis.

[Portfolio](https://new-sunil-portfolio.vercel.app/) · [All projects](https://new-sunil-portfolio.vercel.app/projects/)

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
- The [GitHub calendar](portfolio-main/src/data/github.json) is a dated snapshot of daily contributions, beginning on a Sunday. Competitive programming figures in the [homepage](portfolio-main/src/app/page.tsx) are also snapshots.
- Place images and documents under [public](portfolio-main/public).

The command menu opens with Ctrl+K or Cmd+K. Reduced motion turns off smooth scrolling, card stacking and scroll effects.

## Credits

Adapted from [Paras’s portfolio](https://github.com/Paras-ydv/portfolio/tree/c463037), including its banner artwork, components and layout, under the [MIT license](portfolio-main/LICENSE). The project stack and scroll-linked typography take inspiration from [AW Media](https://awmedia.marketing/).
