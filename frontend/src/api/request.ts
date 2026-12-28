/** 后端地址，通过 VITE_API_BASE_URL 配置（见 .env.example） */
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

const TIMEOUT_MS = 10000
const UPLOAD_TIMEOUT_MS = 60000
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

/** 服务端返回的图片是相对路径（/uploads/...），显示前拼上服务器地址 */
export function resolveImageUrl(path: string): string {
  return path.startsWith('/') ? BASE_URL.replace(/\/api\/?$/, '') + path : path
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

/** 以 multipart 方式上传单个文件，字段名为 file */
export function uploadFile<T = unknown>(url: string, filePath: string): Promise<ApiResponse<T>> {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${BASE_URL}${url}`,
      filePath,
      name: 'file',
      timeout: UPLOAD_TIMEOUT_MS,
      header: { Authorization: `Bearer ${getToken()}` },
      success: (res) => {
        if (res.statusCode === 401) {
          redirectToLogin()
          reject(new UnauthorizedError('未登录或登录已过期'))
          return
        }
        // 与 uni.request 不同，uploadFile 不会自动解析 JSON
        try {
          resolve(JSON.parse(res.data) as ApiResponse<T>)
        } catch {
          reject(new Error(res.statusCode === 413 ? '图片太大' : '服务器响应异常'))
        }
      },
      fail: () => reject(new Error('图片上传失败，请检查网络')),
    })
  })
}
