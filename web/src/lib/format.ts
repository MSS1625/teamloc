const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']

export function faNum(value: number | string): string {
  const str = String(value)
  let out = ''
  for (const ch of str) {
    const code = ch.charCodeAt(0)
    if (code >= 48 && code <= 57) out += FA_DIGITS[code - 48]
    else out += ch
  }
  return out
}

export function faNumFixed(value: number, digits = 0): string {
  return faNum(value.toFixed(digits).replace(/\.0+$/, ''))
}

const G_D_M = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]

function toJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  const gy2 = gm > 2 ? gy + 1 : gy
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    G_D_M[gm - 1]
  let jy = -1595 + 33 * Math.floor(days / 12053)
  days = days % 12053
  jy += 4 * Math.floor(days / 1461)
  days = days % 1461
  if (days > 365) {
    jy += Math.floor((days - 1) / 365)
    days = (days - 1) % 365
  }
  let jm: number
  let jd: number
  if (days < 186) {
    jm = 1 + Math.floor(days / 31)
    jd = 1 + (days % 31)
  } else {
    jm = 7 + Math.floor((days - 186) / 30)
    jd = 1 + ((days - 186) % 30)
  }
  return { jy, jm, jd }
}

const pad = (n: number) => (n < 10 ? '0' + n : String(n))

export function faDate(iso: string, withTime = true): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const { jy, jm, jd } = toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate())
  const base = `${faNum(jy)}/${faNum(pad(jm))}/${faNum(pad(jd))}`
  return withTime ? `${base} ${faNum(pad(d.getHours()))}:${faNum(pad(d.getMinutes()))}` : base
}

export function faTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return `${faNum(pad(d.getHours()))}:${faNum(pad(d.getMinutes()))}`
}

export function faClock(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return `${faNum(pad(d.getHours()))}:${faNum(pad(d.getMinutes()))}:${faNum(pad(d.getSeconds()))}`
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  if (Number.isNaN(diff)) return '—'
  const sec = Math.round(diff / 1000)
  if (sec < 45) return 'همین حالا'
  const min = Math.round(sec / 60)
  if (min < 60) return `${faNum(min)} دقیقه پیش`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${faNum(hr)} ساعت پیش`
  const day = Math.round(hr / 24)
  if (day < 30) return `${faNum(day)} روز پیش`
  return faDate(iso, false)
}

export function duration(minutes: number): string {
  if (minutes < 60) return `${faNum(minutes)} دقیقه`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${faNum(h)} ساعت` : `${faNum(h)} ساعت و ${faNum(m)} دقیقه`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
}
