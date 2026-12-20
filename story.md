# The story of this site

A running diary of how the personal site changes, for blog and social posts. Newest first.

## December 2026 · Making the whole domain findable

The Felinquent page had just had its SEO pass (better words, a lighter page, Search Console and
Bing). The personal site got the same treatment, and it turned up a problem bigger than any tag.

**The problem nobody could see.** Twelve project pages live under `abozaralizadeh.github.io/…`:
Felinquent, ScrollTax, CronAI, CueSight, Demos, Hamdast, LivingCode, OpenMutual, Runvale,
CheapCart, CheatWall and Tactful. Search engines only read `robots.txt` at the root of a domain,
and the root sitemap listed one page: the home page. Felinquent's own sitemap was being ignored,
and the other eleven had none at all.

**The fix.** A small script now builds the root sitemap from the project links on the home page,
dates each page by its last deploy, and points `robots.txt` at every project sitemap it finds. The
daily GitHub Action that already refreshed the contributions chart runs it too, so a new project
shows up in search engines' list the day it's linked from the page. A network hiccup can't empty
the sitemap: a page it can't reach keeps its old entry.

**The page itself.** Lighthouse already gave SEO 100, so the work went into what it measures
around SEO:

| Lighthouse, mobile, live site | Before | After (two runs) |
|---|---|---|
| Performance | 80 | 94–98 |
| Accessibility | 97 | 100 |
| Best practices | 96 | 96* |
| SEO | 100 | 100 |
| First text on screen | 3.4 s | 1.1–1.6 s |
| Largest paint | 3.8 s | 2.2–2.3 s |

\* The test machine couldn't reach Google Analytics, and Lighthouse counts that as a console
error. On the local preview, where Analytics doesn't load at all, best practices went 96 → 100.

- Google Fonts stopped blocking the first paint.
- Google Analytics loads after the page, and only on the live site.
- The muted grey text got a touch lighter, enough to pass contrast on every background.
- Richer share cards (site name, image description) and structured data that tells Google the page
  is a profile: who Abozar is, the topics of the work and the other profiles online.

**Challenge.** The big scroll-driven story is also the heaviest part of the page: about 1,500
elements and scroll scenes that measure themselves. Most of the remaining main-thread time is
style and layout for those. Cutting it would mean changing the design, so it stays.

**Still to do:** add the domain to Google Search Console and Bing Webmaster Tools and submit the
sitemap. That needs Abozar's own browser and accounts.
