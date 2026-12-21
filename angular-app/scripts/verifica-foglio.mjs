// M0 · Verifica di coerenza del foglio Google (via Apps Script) rispetto al foglio core.
// Uso: node scripts/verifica-foglio.mjs [percorso-report.md]
// Non modifica niente: legge il foglio della comunità e stampa un report in Markdown.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ENDPOINT = 'https://script.google.com/macros/s/AKfycby8sbnSgjsMjMordElsny_cHxe9ZcO_8h4WNGFAJlLMuwWpU-nb-9LaaB9HBfJ138AA/exec';
const radice = fileURLToPath(new URL('..', import.meta.url));
const core = JSON.parse(readFileSync(radice + 'public/rotta-core.json', 'utf8'));

const risposta = await fetch(ENDPOINT, { headers: { Accept: 'application/json' } });
if (!risposta.ok) throw new Error(`Foglio non raggiungibile: HTTP ${risposta.status}`);
const foglio = await risposta.json();
if (!foglio.regole || !foglio.test_iniziale) throw new Error('Catalogo incompleto');

const norma = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const regole = foglio.regole || {};
const nomiRegole = new Map(Object.keys(regole).map(n => [norma(n), n]));
const attivita = Object.entries(foglio.attivita || {});
const domande = foglio.test_iniziale || [];
const racc = Object.keys(foglio.raccomandazioni || {});
const ufficiali = core.raccomandazioni.map(r => r.nome);

const righe = [];
const sezione = (titolo, voci, vuoto = 'Nessun problema.') => {
  righe.push(`\n## ${titolo}\n`);
  righe.push(...(voci.length ? voci.map(v => `- ${v}`) : [vuoto]));
};

sezione('Foglio RACCOMANDAZIONI: nomi rispetto ai PDF ufficiali', racc.map((nome, i) =>
  norma(nome) === norma(ufficiali[i]) ? `${i + 1}. «${nome}»: corretto` : `${i + 1}. «${nome}» → deve essere «${ufficiali[i]}»`));

sezione('Regole giustificate con una raccomandazione che non esiste', Object.entries(regole)
  .filter(([, r]) => !ufficiali.some(u => norma(u) === norma(r.raccomandazione)))
  .map(([nome, r]) => `${nome}: «${r.raccomandazione || '(vuota)'}» → proposta core: ${core.regole_raccomandazione[nome] ? `Racc. ${core.regole_raccomandazione[nome]} «${ufficiali[core.regole_raccomandazione[nome] - 1]}»` : 'da assegnare'}`));

sezione('Test → regola: regole citate ma assenti dal foglio regole', domande.flatMap(d => ['se_si', 'se_no']
  .filter(k => d[k] && !nomiRegole.has(norma(d[k])))
  .map(k => `Domanda ${d.id} (${k}): «${d[k]}»`)));

sezione('Test → regola: correzioni proposte dal core', core.correzioni_test.map(c => {
  const d = domande.find(x => Number(x.id) === c.domanda_id);
  const attuale = d ? d.se_no : '(domanda non trovata)';
  if (norma(attuale) === norma(c.regola)) return `Domanda ${c.domanda_id}: «${attuale}» (corretta)`;
  return `Domanda ${c.domanda_id}: oggi «${attuale}» → «${c.regola}». ${c.motivo}`;
}));

const senza = campo => attivita.filter(([, a]) => !String(a[campo] ?? '').trim()).length;
sezione('ATTIVITA: campi mancanti', [
  `Età mancante in ${senza('eta')} attività su ${attivita.length}`,
  `Durata mancante in ${senza('durata')} attività su ${attivita.length}`,
  `Frequenza mancante in ${senza('frequenza')} attività su ${attivita.length}`,
  ...attivita.filter(([, a]) => !nomiRegole.has(norma(a.regola))).map(([n, a]) => `«${n}» collegata a una regola inesistente: «${a.regola}»`),
]);

sezione('Regole senza attività collegate', Object.keys(regole).filter(n => !attivita.some(([, a]) => norma(a.regola) === norma(n))));

sezione('Colonne attività1-3 del foglio regole', [Object.values(regole).every(r => !r.attivita?.length)
  ? 'Vuote in tutte le regole: il legame vive in ATTIVITA.regola (va bene, ma va dichiarato).'
  : 'Usate in almeno una regola.']);

sezione('Fogli nuovi previsti (P1-P2)', ['segnali', 'contatti', 'test_ragazzi', 'risorse_premi'].map(f =>
  foglio[f] || foglio[f.toUpperCase()] ? `${f}: presente` : `${f}: assente (per ora nel foglio core \`public/rotta-core.json\`)`));

const report = `# Verifica del foglio · ${new Date().toISOString().slice(0, 10)}\n\nGenerato da \`scripts/verifica-foglio.mjs\` (M0). Foglio core versione ${core.versione}.\n${righe.join('\n')}\n`;
const uscita = process.argv[2];
if (uscita) writeFileSync(uscita, report);
console.log(report);
