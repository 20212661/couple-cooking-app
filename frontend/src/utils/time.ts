/**
 * 解析服务端时间（UTC，格式 `YYYY-MM-DD HH:MM:SS`）。
 * iOS 的 JSCore 无法解析日期和时间之间用空格分隔的字符串，必须先转成标准 ISO 格式。
 */
function parseServerTime(value: string): Date {
  const iso = value.replace(' ', 'T')
  return new Date(iso.endsWith('Z') ? iso : `${iso}Z`)
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** 本地时间 HH:MM */
export function formatClock(value: string): string {
  const d = parseServerTime(value)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 本地时间 MM-DD HH:MM */
export function formatDateTime(value: string): string {
  const d = parseServerTime(value)
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${formatClock(value)}`
}
