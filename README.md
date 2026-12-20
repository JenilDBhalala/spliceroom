# Spliceroom

Make Instagram posts from templates, or anything you like on the blank canvas (free text and photo layers): memes, tweet/X posts, quotes, comparisons, photo dialogues, movie posters, movie lists, lessons, timelines, news and a follow card. Pick a template and a size (4:5, 3:4, 1:1 or 9:16), add photos and text, tweak the text style (29 fonts), and save PNG or JPG files (carousels as a zip; on phones, Save offers the share sheet, to save to Photos or post straight to Instagram, or a file download). Works on phones, and your work is saved in the browser.

```bash
npm install
npm run dev   # http://localhost:3000
```

## Layout

- `app/page.tsx`: the home page (landing: templates, tools, guides, FAQ)
- `app/create/page.tsx`: the editor (client only). `/create?t=meme&size=story` opens it on a template and size; old `/?t=` links redirect there (`next.config.ts`)
- `app/[tool]/`, `lib/tools.ts`: one landing page per search (`/meme-generator`, `/movie-poster-maker`…); add an entry to `TOOLS` for a new one
- `app/guides/[guide]/`, `lib/guides.ts`: how-to articles (`/guides/instagram-post-size`…)
- `app/ideas/`, `lib/ideas.ts`, `lib/ideaPosts.ts`: example posts by kind of page (`/ideas/fitness-instagram-post-ideas`…). `ideas.ts` lists them (server-safe); `ideaPosts.ts` builds each over its template's sample. `/create?idea=<id>` opens one (`&top=…&bottom=…` fill a meme's text, as the home page's "try it" does), and the template picker has an Ideas tab. Until real photos are added, `lib/backdrops.ts` draws color backdrops
- `components/`: top bar, preview, slide strip, per-slide panels and form fields
- `lib/render/`: pure canvas renderers, one file per template (the original six ported from `docs/spliceroom-reference.html`)
- `lib/templates.ts`: the template picker's groups and the size options
- `lib/render/fonts.ts`: the font registry (canvas and picker); extra fonts load on first use
- `lib/site.ts`: site name, description and URL for SEO; set `NEXT_PUBLIC_SITE_URL` for a custom domain
- `app/fonts/`: self-hosted font files (SIL Open Font License), so builds don't fetch from Google
- `app/icon.svg`, `app/opengraph-image.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`: tab icon, share image and SEO files
- `lib/store.ts`: zustand store; work and page settings persist to IndexedDB
- `lib/backup.ts`: the backup file (work, page details and My posts in one .json), under My page
- `lib/caption.ts`, `components/panels/CaptionSection.tsx`: the Instagram caption kept with each post and copied when saving
- `components/SafeZones.tsx`, `lib/viewPrefs.ts`: the safe-zone overlay (where Instagram covers a story or reel, what the grid crops); on screen only
- `lib/bulk.ts`, `components/BulkDialog.tsx`: "Make many posts" from a pasted list (quote, meme, subtitle meme, tweet, headline)
- `lib/split.ts`, `components/Splitter.tsx`, `lib/splitTools.ts`: the panorama splitter and grid maker, at `/instagram-panorama-splitter` and `/instagram-grid-maker`
- `lib/export.ts`: PNG/JPG files, share sheet, copy to clipboard and zip download (jszip)
- `lib/og.tsx`: the share image design, used by the home, tool and guide pages
- Themes: light (default) and dark are color tokens in `app/globals.css` (`html[data-theme="dark"]` swaps them); `lib/theme.ts` saves the choice (light, dark or auto) and `lib/themeScript.ts` applies it before first paint

Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to verify the site in Google Search Console, then submit `/sitemap.xml` there.

`docs/SPLICEROOM_BRIEF.md` is the original build brief, and `docs/spliceroom-reference.html` the prototype it was ported from. Both are kept for history; the code is the source of truth now.

The AI news feature (find trending cinema news or paste a link, and Gemini writes the post) is parked on the `ai-news` branch; it is not on `main`.
