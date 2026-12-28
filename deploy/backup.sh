#!/usr/bin/env bash
# 备份数据库和图片到 deploy/backups/，服务不需要停止。默认保留最近 14 份。
set -euo pipefail
cd "$(dirname "$0")"
umask 077

keep=${BACKUP_KEEP:-14}
mkdir -p backups
file="backups/couple-cooking-$(date +%Y%m%d-%H%M%S).tar.gz"
trap 'rm -f "$file.partial"' EXIT

# 数据库运行中直接复制文件可能损坏，要用 SQLite 的在线备份
docker compose exec -T backend sh -ec '
  dir=$(mktemp -d)
  trap "rm -rf $dir" EXIT
  node -e "
    const db = require(\"better-sqlite3\")(process.env.DB_PATH, { readonly: true });
    db.backup(process.argv[1]).catch((err) => { console.error(err); process.exit(1); });
  " "$dir/app.db"
  mkdir -p /data/uploads
  tar -cz -C "$dir" app.db -C /data uploads
' > "$file.partial"

tar -tzf "$file.partial" app.db > /dev/null
mv "$file.partial" "$file"
echo "已备份到 deploy/$file"

ls -1t backups/couple-cooking-*.tar.gz | tail -n +"$((keep + 1))" | while read -r old; do
  rm -f "$old"
done
