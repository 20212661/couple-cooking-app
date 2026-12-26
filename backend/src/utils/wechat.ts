import { config, hasWechatCredentials } from '../config';
import { HttpError } from './http';

interface Code2SessionResponse {
  openid?: string;
  errcode?: number;
  errmsg?: string;
}

/** 微信返回的「code 无效 / 已被使用」错误码 */
const INVALID_CODE_ERRORS = [40029, 40163];

/**
 * 用 wx.login 的 code 换取 openid。
 * 未配置 WX_APPID / WX_SECRET 时为开发模式：直接把 code 当作 openid（生产环境启动时会拒绝这种配置）。
 */
export async function code2OpenId(code: string): Promise<string> {
  if (!hasWechatCredentials()) {
    return `dev_${code}`;
  }

  const query = new URLSearchParams({
    appid: config.wxAppId,
    secret: config.wxSecret,
    js_code: code,
    grant_type: 'authorization_code',
  });

  let body: Code2SessionResponse;
  try {
    const response = await fetch(`https://api.weixin.qq.com/sns/jscode2session?${query}`, {
      signal: AbortSignal.timeout(5000),
    });
    body = (await response.json()) as Code2SessionResponse;
  } catch (err) {
    // 不输出完整 URL，其中包含 secret
    console.error('[WeChat] code2session 请求失败:', err instanceof Error ? err.message : err);
    throw new HttpError(502, '微信服务暂时不可用，请稍后重试');
  }

  if (body.openid) return body.openid;

  if (body.errcode !== undefined && INVALID_CODE_ERRORS.includes(body.errcode)) {
    throw new HttpError(400, '登录凭证无效或已过期，请重试');
  }
  console.error(`[WeChat] code2session 返回错误: ${body.errcode} ${body.errmsg}`);
  throw new HttpError(502, '微信登录失败，请稍后重试');
}
