#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "$0")/.." && pwd)"
dist_dir="$project_dir/dist"

test -f "$dist_dir/server/index.js"
test -f "$dist_dir/server/wrangler.json"
test -f "$dist_dir/client/index.html"
test -d "$dist_dir/client/assets"

node -e '
  const config = require(process.argv[1]);
  if (config.main !== "index.js") process.exit(1);
  if (config.assets?.directory !== "../client") process.exit(1);
' "$dist_dir/server/wrangler.json"

source_pages=$(find "$project_dir" -maxdepth 1 -name "*.html" | wc -l | tr -d " ")
deployed_pages=$(find "$dist_dir/client" -maxdepth 1 -name "*.html" | wc -l | tr -d " ")
test "$source_pages" = "$deployed_pages"

echo "Sites deployment layout is valid: $deployed_pages pages"
