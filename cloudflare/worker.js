// Markdown content negotiation in front of GitHub Pages.
//
// WHY: AI agents ask for `Accept: text/markdown`. GitHub Pages runs no code
// per request, so it can only ever return the HTML file. This Worker sits on
// the own domain (Cloudflare proxy) and makes that one decision: an agent
// that prefers markdown gets the .md twin that lives next to each page in the
// repo; everyone else gets the HTML exactly as GitHub Pages sent it.
//
// Origin: fetch() to the same hostname goes to the origin set in Cloudflare
// DNS (the GitHub Pages A/AAAA records), not back into this Worker. So there
// is no origin URL to configure, and no redirect loop once GitHub Pages
// redirects zviki-locksmith.github.io to the custom domain.

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const pageLike = isPagePath(url.pathname);

    // Only GET/HEAD on page paths are negotiated. Assets, POSTs, .txt/.xml/.md
    // files go straight through untouched.
    if (!pageLike || (request.method !== 'GET' && request.method !== 'HEAD')) {
      return fetch(request);
    }

    if (prefersMarkdown(request.headers.get('Accept') || '')) {
      let res = await fetchMarkdown(url, mdPathFor(url.pathname), request);
      if (res.ok) return markdownResponse(res, 200);
      // Unknown page: the agent still gets a readable markdown body, with the
      // real 404 status so it does not index the miss as content.
      res = await fetchMarkdown(url, '/404.md', request);
      return markdownResponse(res, 404);
    }

    // Browsers and crawlers that want HTML: same body, same status. Only Vary
    // is added, so a cache never hands the markdown copy to a browser.
    return withVary(await fetch(request));
  },
};

// A page path ends in "/", ends in ".html", or has no file extension at all.
// Everything else (css, webp, woff2, txt, xml, md) is a file, not a page.
function isPagePath(path) {
  const last = path.split('/').pop();
  return last === '' || last.endsWith('.html') || !last.includes('.');
}

// "/" -> "/index.md", "/about/" and "/about" -> "/about/index.md",
// "/404.html" -> "/404.md", "/about/index.html" -> "/about/index.md".
function mdPathFor(path) {
  if (path.endsWith('/')) return path + 'index.md';
  if (path.endsWith('.html')) return path.slice(0, -5) + '.md';
  return path + '/index.md';
}

// True when text/markdown is listed with q > 0 and at least the q of
// text/html. Browsers never list text/markdown, so they always get HTML.
function prefersMarkdown(accept) {
  const q = {};
  for (const part of accept.toLowerCase().split(',')) {
    const [type, ...params] = part.trim().split(';');
    let weight = 1;
    for (const p of params) {
      const [k, v] = p.trim().split('=');
      if (k === 'q') weight = parseFloat(v);
    }
    if (!Number.isNaN(weight)) q[type.trim()] = weight;
  }
  const md = q['text/markdown'] ?? 0;
  const html = q['text/html'] ?? 0;
  return md > 0 && md >= html;
}

function fetchMarkdown(url, mdPath, request) {
  return fetch(new URL(mdPath, url.origin), { method: request.method });
}

function markdownResponse(res, status) {
  const headers = new Headers(res.headers);
  headers.set('Content-Type', 'text/markdown; charset=utf-8');
  headers.set('Vary', 'Accept');
  return new Response(res.body, { status, headers });
}

function withVary(res) {
  const headers = new Headers(res.headers);
  const vary = headers.get('Vary');
  // Exact token match: a regex on "accept" would also hit "Accept-Encoding".
  const listed = (vary || '').split(',').some((v) => v.trim().toLowerCase() === 'accept');
  if (!listed) {
    headers.set('Vary', vary ? vary + ', Accept' : 'Accept');
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}
