// Gera dist/ (index.html, app.js, app.css) para o build.py copiar para o APK.
import { writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { empacota } from './empacota.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
writeFileSync(join(dist, 'app.js'), await empacota());
copyFileSync(join(raiz, 'web', 'index.html'), join(dist, 'index.html'));
execFileSync(process.execPath, [join(raiz, 'node_modules', '@tailwindcss', 'cli', 'dist', 'index.mjs'),
  '-i', join(raiz, 'web', 'styles', 'app.css'), '-o', join(dist, 'app.css')], { stdio: 'inherit' });
console.log('dist/ pronto');
