# word-timezone.com blog

One Markdown post a day in `posts/`. Pushing to `main` starts the GitHub Action, which sends the oldest waiting post to WordPress (live straight away, unless the `POST_STATUS` variable is `draft`). Nobody reviews a post before readers see it, so leave out anything you could not confirm.

## Daily steps
1. Take the first unchecked topic in `topics.md`. If none is left, add 10 new ones first.
2. Check it against `posts/` and the site's own articles (`/blog/...` in `data/site-links.json`). If an existing article already answers the same search, mark the topic `[skip]` and take the next one.
3. Research it on the web. Prefer governments, IANA, official product help and timeanddate.com.
4. Get every offset, difference and clock change from `npm run facts -- ...` (usage is in `scripts/facts.js`). Never do this from memory.
5. Write `posts/YYYY-MM-DD-slug.md` with today's date in Asia/Karachi.
6. Run `npm ci` and `npm run validate`, then `npm run preview` and look at the image and HTML.
7. Tick the topic, commit and push to `main`.
8. Watch the Action run to the end and read its log, including the `visitor view` lines. Report any failure or warning.

## Facts that are easy to get wrong
- The tz database printed by `npm run facts` must be 2026f or newer. An older one is wrong for the places below.
- British Columbia (UTC-7), Alberta and the Northwest Territories (UTC-6) and Manitoba (UTC-5) stopped changing clocks in 2026. Morocco has been on GMT all year since 20 September 2026.
- The difference between two cities can change during the year. Say when.
- News about daylight saving laws goes out of date fast: search again each time and date the statement.
- `/dst` on the site showed only 2026 dates on 1 January 2027. Don't link to it for 2027 dates until that is fixed.

## Writing
Read and follow `WRITING_BRIEF.md`, the owner's brief, for every post. How it maps to this repo:
- SEO metadata, search intent and the image prompt go in the front matter. The article goes in the body as Markdown; `src/posts.js` turns it into Gutenberg blocks. Don't paste HTML.
- The topic and target keyword come from `topics.md`. Only write topics in the approved list.
- The H1 is the title, which WordPress prints. Body order: introduction, main sections, common mistakes, `## Frequently asked questions` (5 to 7), a short useful ending, `## Sources`.
- Usually 1,200 to 1,800 words.
- Internal links go inside the article where they help. Allowed pages are in `data/site-links.json`; link earlier posts by the `url` in `data/published.json` once their `status` is `publish`.
- `## Sources` lists only pages actually read. Put anything you could not confirm in the article as unconfirmed, or leave it out.
- The brief's final checklist is the last step before pushing. Give the result in your summary.

## Front matter
Copy the fields from the newest post. `npm run validate` checks lengths and links.
