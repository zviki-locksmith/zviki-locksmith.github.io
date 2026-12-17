# Upgrade 2026-12-17 progress (agent log)

- [x] git pull, read docs (up to date at aa1fa61)
- Finding: Pages build_type=legacy (Jekyll). Jekyll renders .md -> .html, so about/index.md would collide with about/index.html. Adding .nojekyll (required for raw .md twins).
- Finding: index.html Locksmith JSON-LD has no @id; adding "@id": ".../#business" so /areas/ can reference the same entity.
- [ ] 1 areas page
- [ ] 2 md twins
- [ ] 3 worker + test
- [ ] 4 switch script
- [ ] 5 llms / robots / alternate links
- [ ] 6 docs
- [ ] 7 verify
- [ ] 8 commit/push/live
- robots.txt already 'User-agent: * Allow: /' + Sitemap line; left unchanged (no edit needed).
- [x] 1 areas/index.html built; footer nav card on 6 pages; hero kick + contact + 404 list link to /areas/; sitemap entry; @id on home Locksmith
- [x] 2 md twins: index.md about/ contact/ privacy/ areas/ index.md, 404.md; privacy html lists /areas/ as a page without GA
- [x] 3 cloudflare/worker.js + test-worker.mjs (16/16 pass) + wrangler.toml + README.md; .nojekyll added
- [x] 4 tools/switch-domain.sh tested on /tmp copy: bad args refused (6/6), run1 82 URLs in 17 files + CNAME, run2 0 changes, JSON-LD 5 blocks parse, worker test passes on switched copy; copy deleted. Bug found+fixed in test: pipefail abort on files without the host.
- [x] 6 docs: HANDOFF, AI-READINESS, EDITING updated
- [x] 7 verify done; reviewer (sonnet) found switch-script second-domain bug -> guard added, retested; 3 pre-existing JSON-LD issues + FACTS drift reported only
