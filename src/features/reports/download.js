const types = {
  PDF: 'application/pdf',
  CSV: 'text/csv',
  XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

export function filename(disposition, format) {
  const raw = disposition?.match(/(?:^|;)\s*filename\s*=\s*"?([^";]+)/i)?.[1] ?? ''
  const stem = raw
    .split(/[\\/]/)
    .pop()
    .replace(/\.[^.]*$/, '')
    .replace(/[^a-z0-9_-]+/gi, '_')
    .slice(0, 100)
  const safe = !stem || /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(stem) ? 'ServiceDesk' : stem
  return safe + '.' + format.toLowerCase()
}

// Consume the binary here so only serialisable metadata reaches Redux.
export async function readDownload(response, format, signal) {
  if (!response.ok) return response.json().catch(() => null)
  const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (!types[format] || mime !== types[format]) return null
  const file = await response.blob()
  signal?.throwIfAborted()
  if (!file.size) return null
  const name = filename(response.headers.get('content-disposition'), format)
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  try {
    link.href = url
    link.download = name
    document.body.append(link)
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return { name, size: file.size }
}
