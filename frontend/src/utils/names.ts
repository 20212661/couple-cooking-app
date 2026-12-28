/** 注册时自动生成的昵称，例如「用户330742」 */
export function isDefaultNickname(nickname: string | undefined): boolean {
  return !nickname || /^用户\d+$/.test(nickname)
}

export function personName(nickname: string | undefined, fallback: string): string {
  return isDefaultNickname(nickname) ? fallback : nickname as string
}
