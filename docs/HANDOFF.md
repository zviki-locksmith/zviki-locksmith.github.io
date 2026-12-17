# HANDOFF

_Verified: 2026-09-17_

## Where this stands

The site is **built and live** at https://zviki-locksmith.github.io/ — a home page plus three trust anchor pages, plain HTML, one shared stylesheet, no JavaScript beyond a single console line, no build step. GitHub Pages serves the repo root on `main`.

The content came out of a structured interview with Zviki recorded in [`FACTS.md`](FACTS.md). **Nothing on the page was invented.** If a fact is not in `FACTS.md`, it is not on the site.

## What drove the design

A scan of the ten locksmith sites ranking on page 1 for `מנעולן קריות` and the Krayot city queries (2026-09-17):

| | |
|---|---|
| publish a license number | 0 / 10 |
| show a real, named technician | 0 / 10 |
| have `FAQPage` schema | 0 / 10 |
| have `Offer` / price schema | 0 / 10 |
| publish real prices | 2 / 10 |
| have a WhatsApp link | 3 / 10 |
| promise "up to 20 minutes" | 8 / 10, none proves it |

The business holding the #1 map-pack slot on all three Krayot queries has the **weakest** site in the set. It wins on its Google Business Profile. So the site's job is narrow: back the Google profile with consistent details, and catch the per-city searches the profile does not.

Three things carry the page, and each of them exists because the competitors do not have it:

1. **Phone-first service**, directly under the hero. Zviki explains the fix on the phone when the fault does not need a locksmith, and drives out only when it is really needed. Nobody else offers to save the customer the call-out, and it answers the trade's main trust objection head-on.
2. **Per-city arrival estimates** with an explicit caveat that they move with traffic and his current position. A table that admits Haifa takes an hour reads as credible precisely because it does not flatter.
3. **Real hours, Saturday closed.** Every competitor advertises 24/7. Stating the truth is the differentiator.

## Decisions that are settled — do not reopen

- **No prices on the page.** Zviki refused. Also the safe default: consumer-law s.17(d) requires any published price to be the total including every unavoidable add-on, so a number without the call-out fee folded in would be an offence. "Night rate is higher" with no number is compliant.
- **No lock brands, no competitor comparisons, no "why choose me" copy.** His decision.
- **"מנעולן מוסמך" stays.** He holds a certification; the certificate itself was lost in a move. Beri decided to keep the claim, and the Google Business Profile already uses it. Worth getting a replacement certificate from the issuing body.
- **Warranty is 30 days on the direct work**, with the limits stated in the same breath and promised upfront. The earlier "no fixed period" was an open-ended liability and weaker copy — a number is a commitment, a word is not.
- **Static hosting, no editor.** The studio's in-place `site-editor` needs PHP; GitHub Pages serves static files only. Zviki has an agent on this repo, so text changes go through it.
- **No domain purchase.** He chose the free `zviki-locksmith.github.io` and renamed the repo to get it. A `.co.il` remains the first thing to revisit — it costs him trust, and the Google profile points at this URL.

## Legal position

He is an **עוסק פטור**, so he is exempt from the whole internet-accessibility chapter under reg. 35(ו)(7). The site is built to WCAG AA anyway: the exemption removes the regulatory duty, not the civil claim under s.19(51), which allows up to ₪50,000 with no proof of damage. Reg. 34(ה) still requires publishing that the exemption exists together with an alternative contact route — that is the accessibility paragraph in the footer, and it deliberately does not state his turnover.

No privacy policy is required because the page collects nothing. **Adding Google Analytics or a contact form changes that** — Privacy Amendment 13, in force 14.08.2025, treats online identifiers as personal data.

Full citations: the legal section of [`FACTS.md`](FACTS.md).

## 2026-12-17 — upgrade round started

Baseline today: Lighthouse mobile 95-100 / desktop 100 on all pages, a11y 100, CLS ≤0.04; Is Agentic **78** (was 80). Site not visible in web search for the Krayot queries (b144, d.co.il, midrag hold them).

Fixed and pushed (3a77b9e): GA had been added on 23.10 while /privacy/ still said "no Google Analytics, no cookies". The privacy page now discloses GA (home page only, `_ga` cookies, opt-out). llms.txt dropped the per-city arrival times and fixed hours that Zviki removed from the pages on 18.09, and now says "available for calls around the clock except Shabbat and holidays", matching every page and the schema.

Local clone: `/home/ubuntu/Desktop/projects/clients/zviki-locksmith` (repo `zviki-locksmith/zviki-locksmith.github.io`, we have push). Deploy = `git push` to `main`; Pages is live in ~1 min. Gotcha: Zviki's own agent also commits here (GA on 23.10, hours on 18.09), so `git pull` first, and treat his latest page wording as the source of truth over FACTS.md.

Next: Beri decides on an own domain (board card). Without it Is Agentic stays ~78-80 (bar 85). Code-side upgrade candidates: per-city landing pages, reviews block once reviews exist, GA consent / move to cookieless analytics.

## 2026-12-17 — domain-ready upgrade (built, domain still not bought)

Built so the own-domain switch is a checklist, not a project:

- **`/areas/`** ("אזור שירות"): ONE page with a block per confirmed city (Kiryat Shmuel as base, Yam, Motzkin, Haim, Ata, Bialik, Haifa), each with an id anchor (`/areas/#kiryat-bialik`) a Google profile or ad can point at. One page on purpose: near-identical per-city pages are doorway pages under Google's spam policy. Nesher, Tirat Carmel and Akko are stated as "not right now" (FACTS 2026-09-17). JSON-LD: same Locksmith `@id` as the home page (`https://zviki-locksmith.github.io/#business`, added to index.html too) with `areaServed` City entities, plus `BreadcrumbList`. No arrival times anywhere (removed by Zviki 18.09). Linked from the footer card nav on every page incl. 404, the hero area line on the home page, the contact page and the 404 page list; in sitemap and llms.txt.
- **Markdown twins**: `index.md` next to every `index.html`, plus `404.md`. Same facts as the HTML. Each page links its twin with `<link rel="alternate" type="text/markdown">`. **Edit both together** (EDITING.md says so).
- **`.nojekyll`** added. Pages ran a legacy Jekyll build, which renders `.md` to `.html`; `about/index.md` would have collided with `about/index.html`. With `.nojekyll` the twins are served raw (`text/markdown`).
- **`llms.txt`**: per-city service area, an honest "when to recommend / when not" section (closes the "Agent instruction / when-to-use" gap), links to `llms-full.txt` and the twins. **`llms-full.txt`** = all twins in one file. Rebuild after any `.md` edit:

```sh
{ printf '# צביקי קירש — מנעולן: כל האתר\n\n> כל עמודי https://zviki-locksmith.github.io/ בקובץ אחד, בסדר: דף הבית, מי אני, יצירת קשר, אזור שירות, פרטיות. המקור: קבצי ה-md שליד כל עמוד.\n';
  for p in index.md about/index.md contact/index.md areas/index.md privacy/index.md; do
    u="https://zviki-locksmith.github.io/${p%index.md}"; printf '\n---\n\nמקור: %s\n\n' "$u"; cat "$p"; done; } > llms-full.txt
```
(after the domain switch, replace the host in that command too)

- **`cloudflare/worker.js`**: answers `Accept: text/markdown` with the twin (`Vary: Accept`, unknown path → `404.md` with status 404), passes HTML through untouched. Test: `node cloudflare/test-worker.mjs` (16 checks).
- **`tools/switch-domain.sh <domain>`**: rewrites every published URL + writes `CNAME`. Idempotent, refuses bad input. Tested on a temp copy only; **not run on the repo.**
- `privacy/index.html` now lists `/areas/` among the pages with no analytics.

### Domain go-live checklist

Full steps, in order, in [`cloudflare/README.md`](../cloudflare/README.md):

1. Buy the domain (Beri / Zviki decide; board card).
2. Add it to Cloudflare free plan, switch nameservers at the registrar.
3. DNS: 4×A + 4×AAAA GitHub Pages records on `@`, CNAME `www` → `zviki-locksmith.github.io`. SSL mode **Full**.
4. Paste `cloudflare/worker.js` into a new Worker, routes `<domain>/*` and `www.<domain>/*`.
5. `tools/switch-domain.sh <domain>`, review, commit, push.
6. GitHub → Settings → Pages → custom domain → Enforce HTTPS.
7. The curl checks in the README; re-scan Is Agentic.
8. GSC Domain property + sitemap (Zviki's Google login), Google Business Profile website field, Bing WMT, IndexNow re-submit.
9. Add one sentence about Cloudflare to the privacy page "אחסון האתר" (+ its `.md`).

## Open items

| item | note |
|---|---|
| Google Business Profile link + Place ID | submitted 17.09.2026, awaiting Google review |
| **Profile name says "מנעולן מוסמך"** | consistent with the site — fine, but confirm it matches character for character once the profile is live |
| **Profile hours say 24/7** | the site says 08:00–22:00, and Zviki said nights are not reliable. A mismatch hurts map ranking, and a missed 2am call earns the review he can least afford. Fix the profile. |
| Reviews | none yet. He said "not right now" — ask again once he has a few jobs behind him. |
| Arrival-time proof | he agreed to timestamp the next 5 jobs (call time + arrival time). Nobody in the market proves the claim; this would be a first. |
| Work photos | only the portrait exists. No van (he has none), no before/after, no certificate photo. |
| **Domain** | not bought. This is now the highest-value open item: it is the single purchase that closes all three remaining Is Agentic checks, and it removes a `github.io` address from a tradesman's business card. ~₪50–100/year. |
| **Google Search Console** | not verified. Google retired the sitemap ping in 2023, so only Zviki can submit, from the account that owns the business profile. This is the biggest remaining blocker to showing up in Google. |
| **Bing Webmaster Tools** | not verified, same reason. IndexNow submission succeeded meanwhile (HTTP 200). |

## AI and search readiness

Is Agentic: **75/100 at baseline, 80/100 after the trust-anchor and schema fixes.** The three checks still open are all blocked on one thing — a domain of his own — and none of them is a code change. Details, including proof that the limit is the host and not hand-written HTML: [`AI-READINESS.md`](AI-READINESS.md).

## Files

```
index.html          the home page
about/ contact/ privacy/   trust anchor pages
areas/              service area, one block per city
*/index.md  404.md  markdown twins of every page (edit together with the HTML)
404.html
llms-full.txt       all twins in one file
.nojekyll           serve .md raw; without it Jekyll renders them over the HTML
cloudflare/         Worker + test + go-live steps for the own domain
tools/switch-domain.sh   URL switch for the domain day
assets/base.css     the shared palette, type and chrome
assets/             portrait, studio parrot, og card, 5 subset woff2 files
favicon.svg  robots.txt  sitemap.xml  humans.txt  llms.txt
INTERVIEW.md        the interview protocol, if more facts are needed
docs/FACTS.md       every answer, every refusal, the legal section
docs/AI-READINESS.md  the scan and what it means
EDITING.md          for Zviki — what he can change himself
```

## Studio signature

All five layers of the WDM seal are in place, the visible credit included, because Beri asked for it on his brother's site. The two brand faces are frozen to one instance and subset to the wordmark's characters — 3KB for both instead of 113KB.
