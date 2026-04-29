import { defineStore } from 'pinia'
import { ref } from 'vue'

interface UserProfile {
  userId: string
  nickname: string
  avatarUrl: string
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>('')
  const profile = ref<UserProfile | null>(null)
  const coupleSpaceId = ref<string>('')

  function setToken(newToken: string) {
    token.value = newToken
    uni.setStorageSync('token', newToken)
  }

  function setProfile(newProfile: UserProfile) {
    profile.value = newProfile
  }

  function setCoupleSpaceId(id: string) {
    coupleSpaceId.value = id
  }

  function loadFromStorage() {
    const savedToken = uni.getStorageSync('token') as string
    if (savedToken) {
      token.value = savedToken
    }
  }

  function clear() {
    token.value = ''
    profile.value = null
    coupleSpaceId.value = ''
    uni.removeStorageSync('token')
  }

  return {
    token,
    profile,
    coupleSpaceId,
    setToken,
    setProfile,
    setCoupleSpaceId,
    loadFromStorage,
    clear,
  }
})
