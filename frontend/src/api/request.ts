/** 后端地址，通过 VITE_API_BASE_URL 配置（见 .env.example） */
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

const TIMEOUT_MS = 10000
const LOGIN_PAGE = 'pages/login/index'

interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
}

interface RequestOptions {
  url: string
  // 微信小程序的 wx.request 不支持 PATCH，更新接口统一用 PUT
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, unknown>
  header?: Record<string, string>
  needAuth?: boolean
}

/** 登录态失效。与网络错误区分开，避免断网时把用户登出 */
export class UnauthorizedError extends Error {}

function getToken(): string {
  return uni.getStorageSync('token') as string || ''
}

function redirectToLogin() {
  uni.removeStorageSync('token')
  // 多个请求同时 401 时只跳转一次
  const pages = getCurrentPages()
  if (pages[pages.length - 1]?.route !== LOGIN_PAGE) {
    uni.reLaunch({ url: `/${LOGIN_PAGE}` })
  }
}

export function request<T = unknown>(options: RequestOptions): Promise<ApiResponse<T>> {
  const { url, method = 'GET', data, header, needAuth = true } = options
  const token = needAuth ? getToken() : ''

  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      timeout: TIMEOUT_MS,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...header,
      },
      success: (res) => {
        if (res.statusCode === 401 && needAuth) {
          redirectToLogin()
          reject(new UnauthorizedError('未登录或登录已过期'))
          return
        }
        // 网关错误页等非 JSON 响应
        if (typeof res.data !== 'object' || res.data === null) {
          reject(new Error('服务器响应异常'))
          return
        }
        resolve(res.data as ApiResponse<T>)
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络请求失败'))
      },
    })
  })
}
