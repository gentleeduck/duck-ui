export function absoluteUrl(path: string) {
  const baseUrl = import.meta.env.VITE_APP_URL || 'https://gentleduck.org'

  const normalizedBase = baseUrl.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  return `${normalizedBase}${normalizedPath}`
}
