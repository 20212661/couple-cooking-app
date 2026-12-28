import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { UnauthorizedError } from '../api/request'
import { wechatLogin, getProfile, updateProfile } from '../api/auth'
import { getCurrentCoupleSpace } from '../api/couple'
import { personName } from '../utils/names'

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
  /** 在一起的日期 YYYY-MM-DD，还没填时为空字符串 */
  const togetherSince = ref<string>('')
  /** 界面上显示的称呼，没改过默认昵称时用「我」和「TA」 */
  const myName = computed(() => personName(profile.value?.nickname, '我'))
  const partnerName = computed(() => personName(partner.value?.nickname, 'TA'))
  /** 从邀请卡片带来的邀请码，登录后仍然保留，直到加入或放弃 */
  const invitedCode = ref<string>('')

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
    togetherSince.value = ''
    uni.removeStorageSync('token')
  }

  /** 记下打开小程序时链接里的邀请码 */
  function rememberInvite(query?: Record<string, unknown>) {
    const code = String(query?.invite ?? '').toUpperCase()
    if (/^[A-Z0-9]{6}$/.test(code)) invitedCode.value = code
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
    if (!res.success || !res.data) {
      throw new Error(res.message || '登录失败')
    }
    setToken(res.data.token)
    setProfile({
      userId: res.data.user.userId,
      nickname: res.data.user.nickname,
      avatarUrl: res.data.user.avatarUrl,
    })
    // 登录后的跳转取决于是否已绑定，必须先取到情侣空间
    await fetchCoupleSpace()
  }

  /** Fetch profile from server */
  async function fetchProfile() {
    const res = await getProfile()
    if (!res.success || !res.data) {
      throw new Error(res.message || '获取用户信息失败')
    }
    setProfile({
      userId: res.data.userId,
      nickname: res.data.nickname,
      avatarUrl: res.data.avatarUrl,
    })
  }

  /** 保存昵称和头像 */
  async function saveProfile(nickname: string, avatarUrl: string) {
    const res = await updateProfile({ nickname, avatarUrl })
    if (!res.success || !res.data) {
      throw new Error(res.message || '保存失败')
    }
    setProfile({
      userId: res.data.userId,
      nickname: res.data.nickname,
      avatarUrl: res.data.avatarUrl,
    })
  }

  /** Fetch couple space info from server */
  async function fetchCoupleSpace() {
    const res = await getCurrentCoupleSpace()
    if (!res.success) {
      throw new Error(res.message || '获取情侣空间失败')
    }
    coupleSpaceId.value = res.data?.coupleSpaceId ?? null
    inviteCode.value = res.data?.inviteCode ?? ''
    partner.value = res.data?.partner ?? null
    togetherSince.value = res.data?.togetherSince ?? ''
  }

  let pendingLoad: Promise<unknown> | null = null

  /**
   * 补齐缺失的用户信息：启动时请求失败，或另一半在此期间刚刚加入。
   * 信息齐全时不发请求，可以在页面 onShow 中放心调用。
   */
  async function ensureLoaded() {
    if (!isLoggedIn() || (profile.value && partner.value)) return
    pendingLoad ??= Promise.all([fetchProfile(), fetchCoupleSpace()]).finally(() => {
      pendingLoad = null
    })
    await pendingLoad
  }

  /** 重新获取另一半的昵称和头像，对方可能刚刚改过 */
  async function refreshPartner() {
    if (profile.value && partner.value) await fetchCoupleSpace()
    else await ensureLoaded()
  }

  /**
   * Initialize user state — call on app launch.
   * 网络错误时返回 offline 并保留 token，只有登录态真正失效才清除。
   */
  async function initUser(): Promise<'ready' | 'guest' | 'offline'> {
    loadFromStorage()
    if (!isLoggedIn()) return 'guest'
    try {
      await ensureLoaded()
      return 'ready'
    } catch (err) {
      if (!(err instanceof UnauthorizedError)) return 'offline'
      clear()
      return 'guest'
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
    togetherSince,
    myName,
    partnerName,
    invitedCode,
    rememberInvite,
    setToken,
    setProfile,
    setCoupleSpaceId,
    clear,
    loadFromStorage,
    isLoggedIn,
    isBound,
    login,
    fetchProfile,
    saveProfile,
    fetchCoupleSpace,
    ensureLoaded,
    refreshPartner,
    initUser,
    getRedirectPath,
  }
})
