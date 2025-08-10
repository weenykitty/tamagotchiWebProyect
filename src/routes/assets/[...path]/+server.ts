import fs from 'node:fs/promises';
import path from 'node:path';

const ASSETS_DIR = path.resolve(process.cwd(), 'src/lib/assets');

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp'
};

export async function GET({ params }: { params: { path: string[] | string } }) {
  const reqPath = Array.isArray(params.path) ? params.path.join('/') : params.path;
  const resolved = path.resolve(ASSETS_DIR, reqPath);

  // Seguridad: evitar escapar del directorio de assets
  if (!resolved.startsWith(ASSETS_DIR)) {
    return new Response('Forbidden', { status: 403 });
  }

  try {
    const data = await fs.readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    const type = MIME[ext] ?? 'application/octet-stream';
    const body = new Uint8Array(data);
    return new Response(body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return new Response('Not found', { status: 404 });
    }
    return new Response('Internal Server Error', { status: 500 });
  }
}
