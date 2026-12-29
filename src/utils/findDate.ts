const DAY_MS = 86_400_000
const INCLUDE_END_DATE = false // true: tính cả ngày cuối (+1 ngày)

export type DateMatch = { raw: string; iso: string } // iso: yyyy-mm-dd

export type DateAnalysis = {
  start: DateMatch
  end: DateMatch
  direction: 'past' | 'future' | 'today' // ngày bắt đầu so với ngày kết thúc
  totalDays: number
  totalMonths: number
  totalYears: number
  breakdown: { years: number; months: number; days: number }
}

// Tìm tất cả ngày hợp lệ dạng dd/mm/yyyy, theo thứ tự xuất hiện
export function findDates(text: string): DateMatch[] {
  const regex = /(?<!\d)(\d{1,2})[ \t]*\/[ \t]*(\d{1,2})[ \t]*\/[ \t]*(\d{4})(?!\d)/g
  const result: DateMatch[] = []

  for (const match of text.matchAll(regex)) {
    const [raw, d, m, y] = match
    const date = new Date(Date.UTC(+y, +m - 1, +d))
    if (date.getUTCDate() !== +d || date.getUTCMonth() !== +m - 1) continue // ngày không tồn tại
    result.push({ raw, iso: date.toISOString().slice(0, 10) })
  }
  return result
}

function todayMatch(): DateMatch {
  const now = new Date() // theo giờ máy người dùng
  const d = String(now.getDate()).padStart(2, '0')
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const y = now.getFullYear()
  return { raw: `${d}/${m}/${y}`, iso: `${y}-${m}-${d}` }
}

// Cộng tháng, tự lùi về cuối tháng nếu cần (31/01 + 1 tháng = 28/02)
function addMonths(time: number, months: number) {
  const date = new Date(time)
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + months
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  return Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay))
}

export function analyzeDates(matches: DateMatch[]): DateAnalysis | null {
  const start = matches[0]
  if (!start) return null
  const end = matches[1] ?? todayMatch()

  const a = Date.parse(start.iso)
  const b = Date.parse(end.iso)
  const direction = a < b ? 'past' : a > b ? 'future' : 'today'

  // luôn tính từ mốc sớm đến mốc muộn nên kết quả không âm
  const from = Math.min(a, b)
  const to = Math.max(a, b) + (INCLUDE_END_DATE ? DAY_MS : 0)

  const f = new Date(from)
  const t = new Date(to)
  let totalMonths =
    (t.getUTCFullYear() - f.getUTCFullYear()) * 12 + t.getUTCMonth() - f.getUTCMonth()
  if (addMonths(from, totalMonths) > to) totalMonths--

  const years = Math.floor(totalMonths / 12)

  return {
    start,
    end,
    direction,
    totalDays: (to - from) / DAY_MS,
    totalMonths,
    totalYears: years,
    breakdown: {
      years,
      months: totalMonths % 12,
      days: (to - addMonths(from, totalMonths)) / DAY_MS,
    },
  }
}