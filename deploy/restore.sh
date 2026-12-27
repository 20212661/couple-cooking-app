#!/usr/bin/env bash
# 用备份覆盖当前的数据库和图片。用法：./restore.sh backups/xxx.tar.gz
set -euo pipefail

if [ $# -ne 1 ] || [ ! -f "$1" ]; then
  echo "用法：$0 <备份文件>" >&2
  exit 1
fi
file=$(realpath "$1")
cd "$(dirname "$0")"
tar -tzf "$file" app.db > /dev/null

echo "将用 $(basename "$file") 覆盖当前的数据库和图片。"
read -r -p "输入 yes 继续：" answer
[ "$answer" = yes ] || { echo "已取消"; exit 1; }

docker compose stop backend
# 出错时也要把服务重新启动
trap 'docker compose up -d backend' EXIT

# 先完整解压再替换；被替换的数据留在数据卷的 before-restore 目录，直到下一次恢复
docker compose run --rm -T --no-deps backend sh -ec '
  cd /data
  rm -rf restoring
  mkdir restoring
  tar -xz -C restoring
  rm -rf before-restore
  mkdir before-restore
  for name in app.db app.db-wal app.db-shm uploads; do
    if [ -e "$name" ]; then mv "$name" before-restore/; fi
  done
  mv restoring/app.db restoring/uploads .
  rmdir restoring
' < "$file"
echo "恢复完成"
