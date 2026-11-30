#!/usr/bin/env bash
set -uo pipefail

OUT_DIR="test-results/security"
mkdir -p "$OUT_DIR"
REPORT="$OUT_DIR/domain-and-headers.txt"
: > "$REPORT"

check_url() {
  local label="$1"
  local url="$2"
  local headers="$OUT_DIR/$label.headers"
  local result
  {
    echo "## $label"
    echo "URL: $url"
  } >> "$REPORT"

  if result=$(curl --silent --show-error --location --max-time 45 \
      --dump-header "$headers" --output /dev/null \
      --write-out '%{http_code}\t%{url_effective}' "$url" 2>>"$REPORT"); then
    local status
    local final_url
    status=$(printf '%s' "$result" | cut -f1)
    final_url=$(printf '%s' "$result" | cut -f2-)
    {
      echo "HTTP status: $status"
      echo "Final URL: $final_url"
    } >> "$REPORT"
  else
    echo "Request failed; see runner log." >> "$REPORT"
  fi
  echo >> "$REPORT"
}

check_url "apex-https" "https://veterouf.com/"
check_url "apex-http" "http://veterouf.com/"
check_url "www-https" "https://www.veterouf.com/"
check_url "github-pages-fallback" "https://rnbp2zhfn6-stack.github.io/vetero-uf-site/"

{
  echo "## Response header inventory for https://veterouf.com/"
  for header in strict-transport-security content-security-policy x-frame-options x-content-type-options referrer-policy permissions-policy; do
    if grep -qiE "^$header:" "$OUT_DIR/apex-https.headers" 2>/dev/null; then
      grep -iE "^$header:" "$OUT_DIR/apex-https.headers" | tail -n 1
    else
      echo "$header: MISSING"
    fi
  done
  echo
  echo "This is one CI runner's view of the public domain, not a guarantee for every Wi-Fi network."
} >> "$REPORT"

cat "$REPORT"
