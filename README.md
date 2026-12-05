# Spliceroom

Make Instagram posts from templates, or anything you like on the blank canvas (free text and photo layers): memes, tweet/X posts, quotes, comparisons, movie posters, movie lists, lessons, timelines, news and a follow card. Pick a template and a size (4:5, 1:1 or 9:16), add photos and text, tweak the text style (21 fonts), and save PNG or JPG files (carousels as a zip; on phones, Save offers the share sheet, to save to Photos or post straight to Instagram, or a file download). Works on phones, and your work is saved in the browser.

```bash
npm install
npm run dev   # http://localhost:3000
```

## Layout

- `app/page.tsx`: the home page (landing: templates, tools, guides, FAQ)
- `app/create/page.tsx`: the editor (client only). `/create?t=meme&size=story` opens it on a template and size; old `/?t=` links redirect there (`next.config.ts`)
- `app/[tool]/`, `lib/tools.ts`: one landing page per search (`/meme-generator`, `/movie-poster-maker`…); add an entry to `TOOLS` for a new one
- `app/guides/[guide]/`, `lib/guides.ts`: how-to articles (`/guides/instagram-post-size`…)
- `components/`: top bar, preview, slide strip, per-slide panels and form fields
- `lib/render/`: pure canvas renderers, one file per template (the original six ported from `docs/spliceroom-reference.html`)
- `lib/templates.ts`: the template picker's groups and the size options
- `lib/render/fonts.ts`: the font registry (canvas and picker); extra fonts load on first use
- `lib/site.ts`: site name, description and URL for SEO; set `NEXT_PUBLIC_SITE_URL` for a custom domain
- `app/fonts/`: self-hosted font files (SIL Open Font License), so builds don't fetch from Google
- `app/icon.svg`, `app/opengraph-image.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`: tab icon, share image and SEO files
- `lib/store.ts`: zustand store; work and page settings persist to IndexedDB
- `lib/export.ts`: PNG/JPG files, share sheet, copy to clipboard and zip download (jszip)
- `lib/og.tsx`: the share image design, used by the home, tool and guide pages

Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to verify the site in Google Search Console, then submit `/sitemap.xml` there.

`docs/SPLICEROOM_BRIEF.md` is the original build brief, and `docs/spliceroom-reference.html` the prototype it was ported from. Both are kept for history; the code is the source of truth now.

The AI news feature (find trending cinema news or paste a link, and Gemini writes the post) is parked on the `ai-news` branch; it is not on `main`.
