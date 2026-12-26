import { request } from './request'

interface LoginData {
  token: string
  user: {
    userId: number
    openid: string
    nickname: string
    avatarUrl: string
  }
}

interface ProfileData {
  userId: number
  openid: string
  nickname: string
  avatarUrl: string
  createdAt: string
}

/** POST /api/auth/wechat-login — 微信登录（dev 模式下 code 直接作为 openid） */
export function wechatLogin(code: string) {
  return request<LoginData>({
    url: '/auth/wechat-login',
    method: 'POST',
    data: { code },
    needAuth: false,
  })
}

/** GET /api/user/profile — 获取当前用户资料 */
export function getProfile() {
  return request<ProfileData>({
    url: '/user/profile',
  })
}

/** PUT /api/user/profile — 修改昵称和头像 */
export function updateProfile(data: { nickname: string; avatarUrl: string }) {
  return request<ProfileData>({
    url: '/user/profile',
    method: 'PUT',
    data,
  })
}
