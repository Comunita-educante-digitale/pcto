// Stampa in JSON le frasi dell'assistente con il nome del file audio: `node scripts/voci/frasi.mjs > frasi.json`
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const radice = fileURLToPath(new URL('../..', import.meta.url)).replaceAll('\\', '/');
const r = await build({
  stdin: { contents: `export { tutteLeFrasi } from './frasi'; export { fileVoce } from './consigliere';`, resolveDir: radice + 'src/app/rotta', loader: 'ts' },
  bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error',
});
const { tutteLeFrasi, fileVoce } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
console.log(JSON.stringify(tutteLeFrasi().map(testo => ({ testo, file: fileVoce('ANIMALE', testo) })), null, 1));
