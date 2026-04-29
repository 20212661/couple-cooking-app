import { request } from './request'

interface CoupleSpaceData {
  coupleSpaceId: number
  inviteCode?: string
  status?: string
  createdAt?: string
  partner: {
    userId: number
    nickname: string
    avatarUrl: string
  } | null
}

/** POST /api/couple/create — 创建情侣空间 */
export function createCoupleSpace() {
  return request<{ coupleSpaceId: number; inviteCode: string }>({
    url: '/couple/create',
    method: 'POST',
  })
}

/** POST /api/couple/bind — 通过邀请码绑定 */
export function bindCoupleSpace(inviteCode: string) {
  return request<{ coupleSpaceId: number }>({
    url: '/couple/bind',
    method: 'POST',
    data: { inviteCode },
  })
}

/** GET /api/couple/current — 查询当前情侣空间 */
export function getCurrentCoupleSpace() {
  return request<CoupleSpaceData | null>({
    url: '/couple/current',
  })
}
