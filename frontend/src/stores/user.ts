import { defineStore } from 'pinia'
import { ref } from 'vue'
import { wechatLogin, getProfile } from '../api/auth'
import { getCurrentCoupleSpace } from '../api/couple'

interface UserProfile {
  userId: number
  nickname: string
  avatarUrl: string
}

interface PartnerInfo {
  userId: number
  nickname: string
  avatarUrl: string
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>('')
  const profile = ref<UserProfile | null>(null)
  const coupleSpaceId = ref<number | null>(null)
  const inviteCode = ref<string>('')
  const partner = ref<PartnerInfo | null>(null)

  function setToken(newToken: string) {
    token.value = newToken
    uni.setStorageSync('token', newToken)
  }

  function setProfile(newProfile: UserProfile) {
    profile.value = newProfile
  }

  function setCoupleSpaceId(id: number | null) {
    coupleSpaceId.value = id
  }

  function clear() {
    token.value = ''
    profile.value = null
    coupleSpaceId.value = null
    inviteCode.value = ''
    partner.value = null
    uni.removeStorageSync('token')
  }

  /** Load token from storage (called on app launch) */
  function loadFromStorage() {
    const savedToken = uni.getStorageSync('token') as string
    if (savedToken) {
      token.value = savedToken
    }
  }

  /** Whether user is logged in */
  function isLoggedIn(): boolean {
    return !!token.value
  }

  /** Whether user is bound to a couple space */
  function isBound(): boolean {
    return coupleSpaceId.value !== null
  }

  /** Login with WeChat code (dev: any string works) */
  async function login(code: string) {
    const res = await wechatLogin(code)
    if (res.success && res.data) {
      setToken(res.data.token)
      setProfile({
        userId: res.data.user.userId,
        nickname: res.data.user.nickname,
        avatarUrl: res.data.user.avatarUrl,
      })
    } else {
      throw new Error(res.message || '登录失败')
    }
  }

  /** Fetch profile from server */
  async function fetchProfile() {
    const res = await getProfile()
    if (res.success && res.data) {
      setProfile({
        userId: res.data.userId,
        nickname: res.data.nickname,
        avatarUrl: res.data.avatarUrl,
      })
    }
  }

  /** Fetch couple space info from server */
  async function fetchCoupleSpace() {
    const res = await getCurrentCoupleSpace()
    if (res.success) {
      if (res.data) {
        coupleSpaceId.value = res.data.coupleSpaceId
        inviteCode.value = res.data.inviteCode ?? ''
        partner.value = res.data.partner
              ? {
                  userId: res.data.partner.userId,
                  nickname: res.data.partner.nickname,
                  avatarUrl: res.data.partner.avatarUrl,
                }
              : null
      } else {
        coupleSpaceId.value = null
        inviteCode.value = ''
        partner.value = null
      }
    }
  }

  /** Initialize user state — call on app launch after token loaded */
  async function initUser() {
    loadFromStorage()
    if (!isLoggedIn()) return false
    try {
      await fetchProfile()
      await fetchCoupleSpace()
      return true
    } catch {
      clear()
      return false
    }
  }

  /** Determine where to redirect based on auth state */
  function getRedirectPath(): string {
    if (!isLoggedIn()) return '/pages/login/index'
    if (!isBound()) return '/pages/couple/index'
    return '/pages/index/index'
  }

  return {
    token,
    profile,
    coupleSpaceId,
    inviteCode,
    partner,
    setToken,
    setProfile,
    setCoupleSpaceId,
    clear,
    loadFromStorage,
    isLoggedIn,
    isBound,
    login,
    fetchProfile,
    fetchCoupleSpace,
    initUser,
    getRedirectPath,
  }
})
