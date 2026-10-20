import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = path.join(root, 'dist');
if (path.dirname(destination) !== root.replace(/[\\/]$/, '')) throw new Error('Invalid output directory.');
const html = await readFile(path.join(root, 'site/index.html'), 'utf8');
if (!html.includes('src/app.js')) throw new Error('Missing application entry.');
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(path.join(root, 'site'), destination, { recursive: true });
console.log('Built SchoolNotes into dist/ (static files, no runtime dependencies).');
