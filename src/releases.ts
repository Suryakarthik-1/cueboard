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
