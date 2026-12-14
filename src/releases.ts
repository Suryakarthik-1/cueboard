export const formats = ['Song', 'Short film'] as const
export const statuses = ['In production', 'In review', 'Scheduled', 'Released'] as const
export type Release = {
  id: string
  title: string
  date: string
  format: typeof formats[number]
  status: typeof statuses[number]
  next: string
}

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function dateLabel(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}

export function sampleReleases(): Release[] {
  const rows: [number, string, Release['format'], Release['status'], string][] = [
    [3, 'Glass Hours', 'Song', 'In review', 'Approve final cover'],
    [8, 'A Quiet Orbit', 'Short film', 'Scheduled', 'Check premiere link'],
    [14, 'Night Transit', 'Song', 'In production', 'Lock the final mix'],
    [22, 'The Shape of Static', 'Short film', 'In production', 'Cut the teaser'],
    [-3, 'Soft Signal', 'Song', 'In review', 'Confirm a new release date'],
    [-9, 'Violet Receiver', 'Short film', 'Released', ''],
    [-18, 'After the Weather', 'Song', 'Released', ''],
  ]
  return rows.map(([offset, title, format, status, next], index) => {
    const date = new Date()
    date.setDate(date.getDate() + offset)
    return { id: `sample-${index}`, title, date: localDate(date), format, status, next }
  })
}
const storageKey = 'cueboard.releases.v1'

function isRelease(value: unknown): value is Release {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<Release>
  return typeof row.id === 'string' && typeof row.title === 'string'
    && typeof row.next === 'string' && !!row.format && formats.includes(row.format)
    && !!row.status && statuses.includes(row.status)
    && typeof row.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.date)
    && Number.isFinite(Date.parse(row.date))
}

export function loadReleases() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === null) return { releases: sampleReleases(), storageWarning: false }
    const rows: unknown = JSON.parse(saved)
    if (Array.isArray(rows) && rows.every(isRelease)) return { releases: rows, storageWarning: false }
  } catch {
    // The sample board remains usable if storage is unavailable.
  }
  return { releases: sampleReleases(), storageWarning: true }
}

export function saveReleases(releases: Release[]) {
  localStorage.setItem(storageKey, JSON.stringify(releases))
}
