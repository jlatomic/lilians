import { existsSync, createReadStream, statSync } from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { NextResponse } from 'next/server'
import { MEDIA_DIR } from '@/lib/paths'

const TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
}

export const GET = async (_request: Request, { params }: { params: Promise<{ path: string[] }> }) => {
  const { path: segments } = await params
  const safe = segments.filter((segment) => segment && segment !== '..' && !segment.includes('\\') && !segment.includes('\0'))
  const file = path.join(MEDIA_DIR, ...safe)
  if (!file.startsWith(`${MEDIA_DIR}${path.sep}`) || !existsSync(file) || !statSync(file).isFile()) {
    return new NextResponse('No encontrada', { status: 404 })
  }
  const body = Readable.toWeb(createReadStream(file)) as ReadableStream
  return new NextResponse(body, {
    headers: {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
