# Own domain + Cloudflare in front of GitHub Pages

What this gives: the site keeps living on GitHub Pages (`git push` still deploys),
but the domain goes through Cloudflare's free plan. A small Worker answers AI
agents that send `Accept: text/markdown` with the `.md` twin of each page, and
leaves every browser request untouched. That closes the three Is Agentic checks
that GitHub Pages alone cannot pass (see `docs/AI-READINESS.md`).

Replace `example.co.il` below with the real domain. Do the steps in order:
the switch script (step 6) and the GitHub custom domain (step 7) come **after**
DNS points at GitHub, or Pages cannot verify the domain.

## 1. Add the domain to Cloudflare (free plan)

1. Log in at https://dash.cloudflare.com, **Add a domain**, type `example.co.il`.
2. Pick the **Free** plan.
3. Cloudflare scans existing DNS. Delete anything it imports that points
   somewhere else (parking pages); the records in step 3 replace them.

## 2. Change the nameservers at the registrar

Cloudflare shows two nameservers (like `xxx.ns.cloudflare.com`). At the
registrar where the domain was bought, replace the existing nameservers with
those two. For `.co.il` this is done in the registrar's panel (ISOC-IL
accredited registrar). It can take from minutes to 24 hours; Cloudflare emails
when the domain is **Active**.

## 3. DNS records (Cloudflare → DNS → Records)

| Type | Name | Content | Proxy |
|---|---|---|---|
| A | `@` | `185.199.108.153` | Proxied (orange) |
| A | `@` | `185.199.109.153` | Proxied |
| A | `@` | `185.199.110.153` | Proxied |
| A | `@` | `185.199.111.153` | Proxied |
| AAAA | `@` | `2606:50c0:8000::153` | Proxied |
| AAAA | `@` | `2606:50c0:8001::153` | Proxied |
| AAAA | `@` | `2606:50c0:8002::153` | Proxied |
| AAAA | `@` | `2606:50c0:8003::153` | Proxied |
| CNAME | `www` | `zviki-locksmith.github.io` | Proxied |

These are GitHub's published Pages addresses:
https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

Tip: if GitHub's certificate in step 7 hangs on "not yet available", set the
records to **DNS only** (grey cloud) until the certificate is issued, then turn
the proxy back on.

## 4. SSL mode

Cloudflare → SSL/TLS → Overview → **Full**. (Not Flexible: Flexible talks
plain HTTP to GitHub, and GitHub's HTTPS redirect then loops forever.)
Once GitHub has issued its certificate (step 7), **Full (strict)** also works.

## 5. Deploy the Worker (dashboard paste)

1. Cloudflare → **Workers & Pages** → **Create** → **Create Worker**, name it
   `zviki-markdown`, **Deploy** (the hello-world body is fine for now).
2. **Edit code**, delete everything, paste the whole of `cloudflare/worker.js`,
   **Deploy**.
3. Worker → **Settings** → **Domains & Routes** → **Add** → **Route**:
   - zone `example.co.il`, route `example.co.il/*`
   - add a second route `www.example.co.il/*`
   - request limit failure mode: **Fail open (proceed)**, so if the free plan's
     100,000 requests/day were ever used up, visitors still reach GitHub Pages.

No origin URL to set: the Worker's `fetch()` to its own hostname goes to the
DNS records in step 3, i.e. straight to GitHub Pages.

(Alternative: `npx wrangler deploy` from `cloudflare/` with `wrangler.toml`
after replacing the domain in it.)

## 6. Run the switch script

From the repo root, on an up-to-date `main`:

```sh
git pull
tools/switch-domain.sh example.co.il
git diff --stat          # check it
git add -A && git commit -m "Switch canonical URLs to example.co.il" && git push
```

It rewrites every `https://zviki-locksmith.github.io` in the pages, the `.md`
twins, JSON-LD, `llms.txt`, `llms-full.txt`, `robots.txt`, `sitemap.xml` and
`humans.txt`, and writes the `CNAME` file. Safe to run twice.

## 7. GitHub Pages custom domain

GitHub → repo `zviki-locksmith/zviki-locksmith.github.io` → **Settings** →
**Pages** → **Custom domain**: `example.co.il` → **Save**. Wait for the DNS
check to go green, then tick **Enforce HTTPS** (may take up to an hour to
become clickable). From now on `zviki-locksmith.github.io` redirects to the
domain by itself.

## 8. Check it

```sh
curl -sI https://example.co.il/ | grep -i -E '^HTTP|content-type|vary'
#  200 · text/html · Vary: Accept
curl -s -H 'Accept: text/markdown' -D - https://example.co.il/ -o /dev/null | grep -i -E '^HTTP|content-type|vary'
#  200 · text/markdown; charset=utf-8 · Vary: Accept
curl -s -H 'Accept: text/markdown' -D - https://example.co.il/__probe-xyz -o /dev/null | grep -i '^HTTP'
#  404
curl -sI https://zviki-locksmith.github.io/ | grep -i -E '^HTTP|location'
#  301 → https://example.co.il/
```

Then re-run https://is-agentic.com/scan/example.co.il from a normal browser window.

## 9. Search engines

1. **Google Search Console**: add a *Domain* property for `example.co.il`
   (verify with the TXT record Google gives; add it in Cloudflare DNS). Submit
   `https://example.co.il/sitemap.xml`. Has to be done from the Google account
   that owns the business profile, so this is Zviki's login.
2. **Google Business Profile**: change the website field to the new domain.
3. **Bing Webmaster Tools**: add the site (it can import from Search Console),
   submit the sitemap.
4. **IndexNow**: the key file `6fbbae25738454e3ca7afff08279fb5f.txt` is already
   in the repo root and moves with the domain. Submit all URLs once:

```sh
curl -s -X POST https://api.indexnow.org/indexnow -H 'Content-Type: application/json' -d '{
  "host":"example.co.il",
  "key":"6fbbae25738454e3ca7afff08279fb5f",
  "keyLocation":"https://example.co.il/6fbbae25738454e3ca7afff08279fb5f.txt",
  "urlList":["https://example.co.il/","https://example.co.il/about/","https://example.co.il/contact/","https://example.co.il/areas/","https://example.co.il/privacy/"]}'
```

## After go-live

- `privacy/index.html` "אחסון האתר" says GitHub Pages only. With Cloudflare in
  front, requests also pass through Cloudflare; add one sentence there (and in
  `privacy/index.md`).
- `docs/AI-READINESS.md` lists the checks this should close.

## Test the Worker locally

```sh
node cloudflare/test-worker.mjs
```

Mocks `fetch` with the repo's own files; needs Node 20+.
