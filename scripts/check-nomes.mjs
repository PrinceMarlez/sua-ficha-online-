// Checagem leve de todo o web/: falha só com nome, import ou exportação que não existe (o erro que aparece como
// "X is not defined" em tempo de execução). Os demais avisos de tipo do DOM, que ainda são muitos, são ignorados.
// Os arquivos com tipos estritos (model/plano, fichas, historico, fotos) já são checados pelo tsc normal.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const tsc = join(raiz, 'node_modules', 'typescript', 'lib', 'tsc.js');
const r = spawnSync(process.execPath, [tsc, '-p', join(raiz, 'tsconfig.leve.json'), '--noEmit'], { encoding: 'utf8' });
const CODIGOS = /error TS(2304|2552|2305|2307|2614|2724|2300|2451|2393|2395|2503):/;
const erros = (r.stdout || '').split('\n').filter(l => CODIGOS.test(l));
const total = (r.stdout.match(/error TS\d+:/g) || []).length;
if (erros.length) { console.error(erros.join('\n')); console.error(`\n${erros.length} nome(s) ou import(s) inexistente(s).`); process.exit(1); }
console.log(`Nomes e imports ok em todo o web/ (${total} avisos de tipo do DOM ignorados por enquanto).`);
