#!/usr/bin/env bash
# Fill in developer name, email and AdMob publisher ID across the site (run once).
# Usage:  ./scripts/setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."

read -r -p "Tên nhà phát triển (hiện trên Google Play): " NAME
read -r -p "Email liên hệ: " EMAIL
read -r -p "AdMob Publisher ID (dạng pub-1234567890123456, bỏ trống nếu chưa có): " PUB

esc() { printf '%s' "$1" | sed -e 's/[\/&|]/\\&/g'; }
PAGES=(index.html privacy-policy/index.html terms/index.html)

for f in "${PAGES[@]}"; do
  sed -i '' -e "s|{{DEVELOPER_NAME}}|$(esc "$NAME")|g" -e "s|{{CONTACT_EMAIL}}|$(esc "$EMAIL")|g" "$f"
done
if [ -n "$PUB" ]; then
  sed -i '' -e "s|{{ADMOB_PUBLISHER_ID}}|$(esc "$PUB")|g" app-ads.txt
fi

echo "Xong. Còn sót chỗ nào chưa điền:"
grep -n "{{" "${PAGES[@]}" app-ads.txt || echo "  (không còn)"
