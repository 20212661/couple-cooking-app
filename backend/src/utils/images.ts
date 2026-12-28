import { randomBytes } from 'crypto';
import fs from 'fs';
import path from 'path';
import { config } from '../config';
import { getDb } from '../db';
import { HttpError } from './http';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** 数据库里只存相对路径，更换域名时不需要改数据；前端负责拼上服务器地址 */
const IMAGE_URL_PATTERN = /^\/(?:uploads\/[0-9a-f]{32}\.(?:jpg|png|webp)|photos\/[a-z-]+\.jpg)$/;

/** 按文件头判断真实格式，不信任客户端给的文件名和 Content-Type */
function detectExtension(data: Buffer): string | null {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** 保存图片并返回相对路径，例如 /uploads/xxxx.jpg */
export async function saveImage(data: Buffer): Promise<string> {
  const extension = detectExtension(data);
  if (!extension) throw new HttpError(400, '只支持 JPG、PNG、WebP 格式的图片');

  const filename = `${randomBytes(16).toString('hex')}.${extension}`;
  await fs.promises.mkdir(config.uploadDir, { recursive: true });
  await fs.promises.writeFile(path.join(config.uploadDir, filename), data);

  const url = `/uploads/${filename}`;
  getDb().prepare('INSERT INTO uploads (url) VALUES (?)').run(url);
  return url;
}

/**
 * 删除不再使用的图片：被换掉或移除的，以及上传后没有保存的。返回删除的数量。
 * 上传未满 24 小时的不动，用户可能还在编辑页面没有提交。
 * 已删除的菜品仍会出现在历史订单里，它们的图片会保留。
 */
export function deleteUnusedImages(): number {
  const unused = getDb().prepare(
    `DELETE FROM uploads
     WHERE created_at < datetime('now', '-1 day')
       AND NOT EXISTS (SELECT 1 FROM dishes WHERE image_url = uploads.url)
       AND NOT EXISTS (SELECT 1 FROM dish_steps WHERE image_url = uploads.url)
       AND NOT EXISTS (SELECT 1 FROM users WHERE avatar_url = uploads.url)
       AND NOT EXISTS (SELECT 1 FROM order_reviews WHERE image_url = uploads.url)
     RETURNING url`
  ).all() as { url: string }[];

  for (const { url } of unused) {
    fs.rmSync(path.join(config.uploadDir, path.basename(url)), { force: true });
  }
  return unused.length;
}

/** 校验客户端提交的图片地址：只接受上传接口返回的路径和自带的菜品照片，空字符串表示没有图片 */
export function parseImageUrl(value: unknown, label: string): string {
  const url = value ?? '';
  if (typeof url !== 'string' || (url !== '' && !IMAGE_URL_PATTERN.test(url))) {
    throw new HttpError(400, `${label}地址无效，请重新上传`);
  }
  return url;
}
