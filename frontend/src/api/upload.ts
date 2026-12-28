import { uploadFile } from './request'

/** 让用户选一张图片并返回本地临时路径；用户取消时返回 null */
export function chooseImage(): Promise<string | null> {
  return new Promise((resolve) => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      success: (res) => resolve(res.tempFilePaths[0] ?? null),
      fail: () => resolve(null),
    })
  })
}

/** POST /api/uploads — 上传图片，返回可随菜品或个人资料提交的相对路径 */
export async function uploadImage(filePath: string): Promise<string> {
  const res = await uploadFile<{ url: string }>('/uploads', filePath)
  if (!res.success || !res.data) throw new Error(res.message || '图片上传失败')
  return res.data.url
}
