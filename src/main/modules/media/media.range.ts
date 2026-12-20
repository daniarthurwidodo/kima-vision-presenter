export interface ByteRange {
  start: number
  end: number
}

// Understands a single "bytes=start-end" range; anything else means "send the whole file".
export function parseRange(header: string | null, size: number): ByteRange | null {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/)
  if (!match || (!match[1] && !match[2])) return null

  const [, from, to] = match
  const start = from ? Number(from) : Math.max(size - Number(to), 0)
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1
  return start <= end && start < size ? { start, end } : null
}
