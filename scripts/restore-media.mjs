import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const manifest = JSON.parse(await readFile(new URL('./site-media.json', import.meta.url)));
const root = resolve('public');
const origin = 'https://jenny-hernandez.vercel.app';

async function restore([name, digest]) {
  const file = resolve(root, name);
  if (!file.startsWith(root + sep)) throw new Error('Invalid media path');
  try {
    // Local media takes precedence. Never replace a local edit.
    await readFile(file);
    return;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const url = origin + '/' + name.split('/').map(encodeURIComponent).join('/');
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${name}`);
      const data = Buffer.from(await response.arrayBuffer());
      if (createHash('sha256').update(data).digest('hex') !== digest) {
        throw new Error(`Unexpected contents for ${name}`);
      }
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, data, { flag: 'wx' });
      return;
    } catch (error) {
      if (attempt === 3) throw error;
      await wait(500 * attempt);
    }
  }
}

const files = Object.entries(manifest);
for (let i = 0; i < files.length; i += 6) {
  await Promise.all(files.slice(i, i + 6).map(restore));
}
console.log(`Site media ready (${files.length} files)`);
