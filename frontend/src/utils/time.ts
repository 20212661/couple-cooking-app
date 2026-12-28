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

/** 本地时间，例如「12月28日」；不是今年的带上年份 */
export function formatDay(value: string): string {
  const d = parseServerTime(value)
  const day = `${d.getMonth() + 1}月${d.getDate()}日`
  return d.getFullYear() === new Date().getFullYear() ? day : `${d.getFullYear()}年${day}`
}

const DAY_MS = 24 * 60 * 60 * 1000

/** 今天是第几天，按本地日期计算；用来让推荐每天换一批 */
export function today(): number {
  const now = new Date()
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS
}

/** 距离服务端时间 value 过去了几个自然日 */
export function daysSince(value: string): number {
  const d = parseServerTime(value)
  return today() - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS
}

/** 在一起的第几天，当天算第 1 天；date 格式 YYYY-MM-DD */
export function daysTogether(date: string): number {
  const [year, month, day] = date.split('-').map(Number)
  return today() - Date.UTC(year, month - 1, day) / DAY_MS + 1
}

/** 今天的本地日期 YYYY-MM-DD */
export function localDate(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
