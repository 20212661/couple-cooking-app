-- 登记上传过的图片，用于清理不再使用的文件。
-- 只清理登记过的图片：连错数据库时，不会把目录里的图片当成无用文件删掉。
CREATE TABLE IF NOT EXISTS uploads (
  url TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
