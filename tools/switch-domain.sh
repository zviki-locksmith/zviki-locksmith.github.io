#!/usr/bin/env bash
# switch-domain.sh <new-domain>
#
# Moves every published URL from https://zviki-locksmith.github.io to
# https://<new-domain> and writes the CNAME file GitHub Pages needs.
# Run it ONLY after DNS points at GitHub (cloudflare/README.md, step 6):
# a CNAME file on its own makes Pages redirect to a domain that may not work yet.
#
# Idempotent: a second run finds nothing left to replace and changes nothing.
# Touches only the files the site publishes. docs/ and the root README /
# EDITING / INTERVIEW / GO-LIVE files are history and instructions, not the site,
# so their old URLs stay as they were written (GO-LIVE.md names the github.io
# address on purpose, as the old address).
set -euo pipefail

OLD_HOST="zviki-locksmith.github.io"
OLD_RE="zviki-locksmith\\.github\\.io"   # dots escaped for sed
NEW="${1:-}"

# --- refuse anything that is not a bare, lowercase domain name -------------
if [[ -z "$NEW" ]]; then
  echo "usage: tools/switch-domain.sh <new-domain>   e.g. tools/switch-domain.sh example.co.il" >&2
  exit 2
fi
if [[ "$NEW" =~ ^https?:// || "$NEW" == */* ]]; then
  echo "error: give the bare domain, without https:// and without a path: '$NEW'" >&2
  exit 2
fi
if ! [[ "$NEW" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]]; then
  echo "error: '$NEW' does not look like a lowercase domain name (e.g. example.co.il)" >&2
  exit 2
fi
if [[ "$NEW" == *github.io ]]; then
  echo "error: '$NEW' is a github.io address; this script is for the own domain" >&2
  exit 2
fi

# Run from the repo root no matter where it was called from.
cd "$(dirname "$0")/.."
[[ -f index.html && -f sitemap.xml ]] || { echo "error: repo root not found" >&2; exit 1; }

# This script only knows how to move OFF the github.io address. A second,
# different domain would rewrite CNAME but leave every URL on the first one.
CURRENT=""; [[ -f CNAME ]] && CURRENT="$(tr -d '[:space:]' < CNAME)"
if [[ -n "$CURRENT" && "$CURRENT" != "$NEW" ]]; then
  echo "error: CNAME already holds '$CURRENT'. Changing to '$NEW' needs a manual replace of $CURRENT, not this script." >&2
  exit 1
fi

# --- the published files -----------------------------------------------------
mapfile -t FILES < <(
  {
    find . -path ./.git -prune -o -path ./docs -prune -o -path ./cloudflare -prune \
           -o -path ./tools -prune -o -type f \( -name '*.html' -o -name '*.md' \) -print
    printf '%s\n' ./llms.txt ./llms-full.txt ./robots.txt ./sitemap.xml ./humans.txt
  } | grep -v -E '^\./(README|EDITING|INTERVIEW|GO-LIVE)\.md$' | sort -u
)

changed=0
for f in "${FILES[@]}"; do
  [[ -f "$f" ]] || continue
  # "|| true": a file without the old host makes grep exit 1, which pipefail would turn into an abort.
  n=$( { grep -oF "$OLD_HOST" "$f" || true; } | wc -l)
  (( n > 0 )) || continue
  # Full URLs first, then the bare host left in link labels like [zviki-locksmith.github.io](...).
  sed -i -e "s#https://$OLD_RE#https://$NEW#g" -e "s#$OLD_RE#$NEW#g" "$f"
  printf '  %-28s %3d replaced\n' "${f#./}" "$n"
  changed=$((changed + n))
done

# --- CNAME: one line, the bare domain ---------------------------------------
if [[ "$(cat CNAME 2>/dev/null || true)" != "$NEW" ]]; then
  printf '%s\n' "$NEW" > CNAME
  echo "  CNAME                        written ($NEW)"
else
  echo "  CNAME                        already $NEW"
fi

echo
echo "switch-domain: $changed URL(s) replaced in ${#FILES[@]} published files."
if git rev-parse --git-dir >/dev/null 2>&1; then
  git --no-pager diff --stat
  git status --short | grep '^??' || true   # new files, e.g. CNAME
  echo "Review with 'git diff', then commit and push. Next: cloudflare/README.md step 7."
fi
