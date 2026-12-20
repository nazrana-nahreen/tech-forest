import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { MIME_BY_EXT, UPLOAD_DIR } from '@/lib/uploads';

export async function GET(req: Request, { params }: RouteContext<'/uploads/[file]'>) {
  const { file } = await params;
  if (!/^[a-z0-9-]+\.(jpg|png|webp|mp4|webm)$/.test(file)) return new Response('Not found', { status: 404 });
  const full = path.join(UPLOAD_DIR, file);
  try {
    const st = await stat(full);
    const type = MIME_BY_EXT[file.split('.').pop()!];
    const headers: Record<string, string> = {
      'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes',
    };
    const range = req.headers.get('range');
    const buf = await readFile(full);
    if (range && type.startsWith('video/')) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      const start = Number(m?.[1] || 0);
      const end = Math.min(m?.[2] ? Number(m[2]) : st.size - 1, st.size - 1);
      if (start > end || start >= st.size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${st.size}` } });
      return new Response(new Uint8Array(buf.subarray(start, end + 1)), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': String(end - start + 1) } });
    }
    return new Response(new Uint8Array(buf), { headers: { ...headers, 'Content-Length': String(st.size) } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
