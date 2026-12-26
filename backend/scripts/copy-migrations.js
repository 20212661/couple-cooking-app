// tsc 只输出 .js，迁移用的 .sql 需要单独复制到 dist，否则 `npm start` 找不到建表语句
const fs = require('fs');
const path = require('path');

const from = path.join(__dirname, '..', 'src', 'migrations');
const to = path.join(__dirname, '..', 'dist', 'migrations');

for (const file of fs.readdirSync(from)) {
  if (file.endsWith('.sql')) {
    fs.copyFileSync(path.join(from, file), path.join(to, file));
  }
}
