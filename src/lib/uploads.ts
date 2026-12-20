import 'server-only';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), '.data', 'uploads');

const TYPES: Record<string, { ext: string; kind: 'image' | 'video'; max: number }> = {
  'image/jpeg': { ext: 'jpg', kind: 'image', max: 5 << 20 },
  'image/png': { ext: 'png', kind: 'image', max: 5 << 20 },
  'image/webp': { ext: 'webp', kind: 'image', max: 5 << 20 },
  'video/mp4': { ext: 'mp4', kind: 'video', max: 40 << 20 },
  'video/webm': { ext: 'webm', kind: 'video', max: 40 << 20 },
};

function sniff(buf: Buffer): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buf.toString('ascii', 4, 8) === 'ftyp') return 'video/mp4';
  if (buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'video/webm';
  return null;
}

/** Saves an uploaded file after checking its real type by magic bytes. Returns its public URL. */
export async function saveUpload(file: File, allow: ('image' | 'video')[] = ['image']) {
  if (!file || file.size === 0) return null;
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buf);
  const t = mime ? TYPES[mime] : undefined;
  if (!t || !allow.includes(t.kind)) throw new Error(`Only ${allow.join(' or ')} files are allowed`);
  if (buf.length > t.max) throw new Error(`File too large (max ${t.max >> 20} MB)`);
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${t.ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return { url: `/uploads/${name}`, kind: t.kind };
}

export const MIME_BY_EXT: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' };
