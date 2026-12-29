// Esegue src/app/rotta/rotta.spec.ts con Node, senza browser: `node scripts/test-rotta.mjs`
// Il motore della Rotta Digitale (segnali, codici, mare, omografia) è fatto di funzioni pure.
import { build } from 'esbuild';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const radice = fileURLToPath(new URL('..', import.meta.url));
const risultato = await build({
  entryPoints: [radice + 'src/app/rotta/rotta.spec.ts'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'error',
});

const test = [];
let gruppo = '';
globalThis.CORE = JSON.parse(readFileSync(radice + 'public/rotta-core.json', 'utf8'));
globalThis.ESISTE = file => existsSync(radice + 'public/' + file);
globalThis.describe = (nome, fn) => { gruppo = nome; fn(); };
globalThis.it = (nome, fn) => test.push({ nome: `${gruppo} › ${nome}`, fn });
const uguale = (a, b) => JSON.stringify(a) === JSON.stringify(b);
globalThis.expect = valore => ({
  toBe: atteso => { if (valore !== atteso) throw new Error(`atteso ${JSON.stringify(atteso)}, ottenuto ${JSON.stringify(valore)}`); },
  toEqual: atteso => { if (!uguale(valore, atteso)) throw new Error(`atteso ${JSON.stringify(atteso)}, ottenuto ${JSON.stringify(valore)}`); },
  toContain: atteso => { if (!valore.includes(atteso)) throw new Error(`${JSON.stringify(valore)} non contiene ${JSON.stringify(atteso)}`); },
  toBeNull: () => { if (valore !== null) throw new Error(`atteso null, ottenuto ${JSON.stringify(valore)}`); },
});

await import('data:text/javascript;base64,' + Buffer.from(risultato.outputFiles[0].text).toString('base64'));
let falliti = 0;
for (const t of test) {
  try {
    await t.fn();
    console.log('✓', t.nome);
  } catch (e) {
    falliti++;
    console.log('✗', t.nome, '-', e.message);
  }
}
console.log(`\n${test.length - falliti}/${test.length} test superati`);
process.exit(falliti ? 1 : 0);
