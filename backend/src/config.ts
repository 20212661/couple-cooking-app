import path from 'path';

const isProduction = process.env.NODE_ENV === 'production';

const DEV_JWT_SECRET = 'dev-secret-change-in-production';

const dbPath = process.env.DB_PATH ?? path.join(__dirname, '..', 'data', 'app.db');

export const config = {
  isProduction,
  dbPath,
  /** 用户上传的图片，默认放在数据库旁边，备份时一起带走 */
  uploadDir: path.resolve(process.env.UPLOAD_DIR ?? path.join(path.dirname(dbPath), 'uploads')),
  jwtSecret: process.env.JWT_SECRET || DEV_JWT_SECRET,
  wxAppId: process.env.WX_APPID ?? '',
  wxSecret: process.env.WX_SECRET ?? '',
};

/** 是否配置了真实的微信小程序凭证；未配置时使用开发模式的模拟登录 */
export function hasWechatCredentials(): boolean {
  return Boolean(config.wxAppId && config.wxSecret);
}

/**
 * 生产环境启动前检查。
 * 缺少 JWT_SECRET 会使任何人都能伪造令牌；缺少微信凭证会退回模拟登录，任何人都能冒充他人。
 */
export function assertProductionConfig(): void {
  if (!config.isProduction) return;

  const missing: string[] = [];
  if (!process.env.JWT_SECRET) missing.push('JWT_SECRET');
  if (!config.wxAppId) missing.push('WX_APPID');
  if (!config.wxSecret) missing.push('WX_SECRET');
  if (missing.length > 0) {
    throw new Error(`生产环境缺少必需的环境变量: ${missing.join(', ')}`);
  }
}
