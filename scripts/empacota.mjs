// Empacota web/main.ts (TypeScript, via esbuild) num único script clássico, que roda em file:// no WebView.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
export async function empacota() {
  const modelo = await build({ entryPoints: [join(raiz, 'web', 'main.ts')], bundle: true, format: 'iife', target: 'es2020', write: false, logLevel: 'warning' });
  return modelo.outputFiles[0].text;
}
