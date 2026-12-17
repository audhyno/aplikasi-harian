export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
export const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon']
const NEPTU_HARI = [5, 4, 3, 7, 8, 6, 9] // Minggu..Sabtu
const NEPTU_PASARAN = [5, 9, 7, 4, 8]

/** Parse yyyy-mm-dd into a UTC day number (days since epoch) */
export function dayNum(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000)
}
export function fromDayNum(n: number) {
  const d = new Date(n * 86400000)
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay() }
}
export function isoFromDayNum(n: number) {
  const x = fromDayNum(n)
  return `${x.y}-${String(x.m + 1).padStart(2, '0')}-${String(x.d).padStart(2, '0')}`
}
export function todayIso() {
  const t = new Date()
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
}
export function formatLong(n: number) {
  const x = fromDayNum(n)
  return `${HARI[x.wd]}, ${x.d} ${BULAN[x.m]} ${x.y}`
}

// Reference: Jumat Legi, 17 Agustus 1945
const REF = Math.floor(Date.UTC(1945, 7, 17) / 86400000)
export function weton(n: number) {
  const wd = fromDayNum(n).wd
  const p = (((n - REF) % 5) + 5) % 5
  return { hari: HARI[wd], pasaran: PASARAN[p], neptu: NEPTU_HARI[wd] + NEPTU_PASARAN[p] }
}

export function daysInMonth(y: number, m: number) {
  return new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
}

/** Calendar difference in years, months, days between a <= b */
export function ymd(a: number, b: number) {
  const A = fromDayNum(a)
  const B = fromDayNum(b)
  let years = B.y - A.y
  let months = B.m - A.m
  let days = B.d - A.d
  if (days < 0) {
    months--
    const pm = B.m === 0 ? 11 : B.m - 1
    const py = B.m === 0 ? B.y - 1 : B.y
    days += daysInMonth(py, pm)
  }
  if (months < 0) {
    years--
    months += 12
  }
  return { years, months, days }
}

export function addMonths(n: number, months: number) {
  const x = fromDayNum(n)
  const total = x.y * 12 + x.m + months
  const y = Math.floor(total / 12)
  const m = ((total % 12) + 12) % 12
  const d = Math.min(x.d, daysInMonth(y, m))
  return Math.floor(Date.UTC(y, m, d) / 86400000)
}

export function zodiak(m: number, d: number) {
  // sign that starts in month m on day `start`
  const z: [number, number, string, string][] = [
    [0, 20, 'Aquarius', '♒'],
    [1, 19, 'Pisces', '♓'],
    [2, 21, 'Aries', '♈'],
    [3, 20, 'Taurus', '♉'],
    [4, 21, 'Gemini', '♊'],
    [5, 21, 'Cancer', '♋'],
    [6, 23, 'Leo', '♌'],
    [7, 23, 'Virgo', '♍'],
    [8, 23, 'Libra', '♎'],
    [9, 23, 'Scorpio', '♏'],
    [10, 22, 'Sagitarius', '♐'],
    [11, 22, 'Capricorn', '♑'],
  ]
  // each entry: before day `d` of month m → previous sign
  const [, start, name, sym] = z[m]
  if (d < start) {
    const prev = z[(m + 11) % 12]
    return { name: prev[2], sym: prev[3] }
  }
  return { name, sym }
}

export const SHIO = ['Monyet', 'Ayam', 'Anjing', 'Babi', 'Tikus', 'Kerbau', 'Macan', 'Kelinci', 'Naga', 'Ular', 'Kuda', 'Kambing']
export function shio(y: number) {
  return SHIO[y % 12]
}

export function generasi(y: number) {
  if (y >= 2025) return 'Gen Beta'
  if (y >= 2013) return 'Gen Alpha'
  if (y >= 1997) return 'Gen Z'
  if (y >= 1981) return 'Milenial'
  if (y >= 1965) return 'Gen X'
  if (y >= 1946) return 'Baby Boomer'
  return 'Silent Generation'
}

export function workdays(a: number, b: number) {
  // count Mon–Fri in [a, b]
  let lo = Math.min(a, b)
  const hi = Math.max(a, b)
  let count = 0
  // full weeks fast path
  const total = hi - lo + 1
  const weeks = Math.floor(total / 7)
  count += weeks * 5
  lo += weeks * 7
  for (let n = lo; n <= hi; n++) {
    const wd = fromDayNum(n).wd
    if (wd !== 0 && wd !== 6) count++
  }
  return count
}

export function addWorkdays(n: number, k: number) {
  const step = k >= 0 ? 1 : -1
  let left = Math.abs(k)
  let cur = n
  while (left > 0) {
    cur += step
    const wd = fromDayNum(cur).wd
    if (wd !== 0 && wd !== 6) left--
  }
  return cur
}
