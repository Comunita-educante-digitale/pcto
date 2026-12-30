import { jsPDF } from 'jspdf';
import { RottaCore } from './core';
import { GIORNI, NOMI_MARE, Rotta, Settimana, StatoFamiglia } from './stato';
import { CENTRI_MARCATORI, MARCATORE, PAGINA, QR, X_GIORNI, Y_SALPATA, layoutDiario } from './diario-layout';
import { codificaDiario } from './codici';
import { matriceQr } from './qr';
import { Regola } from '../services/data.service';

type RGB = [number, number, number];
const BLU: RGB = [31, 95, 214];
const VIOLA: RGB = [109, 63, 209];
const ARANCIO: RGB = [228, 109, 15];
const ROSSO: RGB = [214, 69, 61];
const NERO: RGB = [23, 35, 58];
const GRIGIO: RGB = [91, 101, 120];
const COLORI_MARE: RGB[] = [[31, 157, 106], [224, 161, 0], [214, 69, 61]];

/** jsPDF con i font standard non ha emoji né frecce: le togliamo dal testo stampato. */
function pulito(testo: string): string {
  return testo
    .replace(/→/g, '-')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function testo(doc: jsPDF, t: string, x: number, y: number, opz: { size?: number; bold?: boolean; italic?: boolean; color?: RGB; align?: 'left' | 'center' | 'right'; maxW?: number } = {}): number {
  doc.setFont('helvetica', opz.bold ? 'bold' : opz.italic ? 'italic' : 'normal');
  doc.setFontSize(opz.size ?? 10);
  doc.setTextColor(...(opz.color ?? NERO));
  const righe: string[] = opz.maxW ? doc.splitTextToSize(pulito(t), opz.maxW) : [pulito(t)];
  doc.text(righe, x, y, { align: opz.align ?? 'left' });
  return righe.length * (opz.size ?? 10) * 0.42;
}

function disegnaQr(doc: jsPDF, contenuto: string, x: number, y: number, lato: number): void {
  const m = matriceQr(contenuto);
  const modulo = lato / (m.length + 4);
  doc.setFillColor(255, 255, 255);
  doc.rect(x, y, lato, lato, 'F');
  doc.setFillColor(0, 0, 0);
  m.forEach((riga, r) => riga.forEach((scuro, c) => {
    if (scuro) doc.rect(x + (c + 2) * modulo, y + (r + 2) * modulo, modulo + 0.02, modulo + 0.02, 'F');
  }));
}

/** Nota a piè di pagina: resta tra i due quadrati in basso, senza toccarli (servono alla lettura della foto). */
function piede(doc: jsPDF, nota: string): void {
  testo(doc, nota, PAGINA.w / 2, PAGINA.h - 16, { size: 6.5, color: GRIGIO, align: 'center', maxW: 160 });
}

/** Diario di bordo A4 della settimana: QR con codici, quattro marcatori, cerchi per riga e controllo di salpata. */
export function paginaDiario(doc: jsPDF, stato: StatoFamiglia, rotta: Rotta, settimana: Settimana, core: RottaCore): void {
  const controlli = Object.keys(settimana.salpata);
  const layout = layoutDiario(rotta.righe, stato.equipaggio, controlli);
  const precedente = rotta.settimane.find(s => s.numero === settimana.numero - 1);
  const codice = codificaDiario({
    famiglia: stato.id, rotta: rotta.numero, settimana: settimana.numero, righe: rotta.righe.length,
    membri: stato.equipaggio.length, marePrecedente: rotta.righe.map(r => precedente?.mare?.[r.id] ?? 1),
  });

  doc.setFillColor(0, 0, 0);
  for (const [cx, cy] of CENTRI_MARCATORI) doc.rect(cx - MARCATORE / 2, cy - MARCATORE / 2, MARCATORE, MARCATORE, 'F');

  testo(doc, 'Diario di bordo della famiglia', 24, 22, { size: 17, bold: true });
  testo(doc, `Rotta ${rotta.numero} verso «${rotta.destinazione}» · settimana ${settimana.numero} di 4`, 24, 29, { size: 10, color: GRIGIO });
  testo(doc, 'Ognuno segna la propria riga: riempite il cerchio nei giorni in cui la regola ha retto.', 24, 35, { size: 8.5, color: GRIGIO, maxW: 130 });
  if (precedente?.mare) {
    const sintesi = rotta.righe.map((r, i) => `${i + 1}: ${NOMI_MARE[precedente.mare![r.id] ?? 1]}`).join('  ');
    testo(doc, 'Mare della settimana scorsa · ' + sintesi, 24, 44, { size: 7.5, color: GRIGIO, maxW: 135 });
  }
  disegnaQr(doc, codice, QR.x, QR.y, QR.lato);

  X_GIORNI.forEach((x, i) => testo(doc, GIORNI[i], x, 53, { size: 8, bold: true, color: GRIGIO, align: 'center' }));

  layout.righe.forEach(({ riga, yTitolo, linee }, indice) => {
    const dotazione = riga.id.startsWith('dot-');
    const colore = dotazione ? VIOLA : BLU;
    doc.setFillColor(...colore);
    doc.rect(18, yTitolo - 3.6, 1.6, 4.6, 'F');
    testo(doc, `${dotazione ? 'DOTAZIONE' : indice + (rotta.righe[0]?.id.startsWith('dot-') ? 0 : 1) + '.'} ${riga.regola}`, 22, yTitolo, { size: 9, bold: true, color: colore, maxW: 72 });
    const valePer = riga.vale_per === 'tutti' ? 'tutti' : riga.vale_per === 'figli' ? 'figli' : 'genitori';
    testo(doc, valePer, 22, yTitolo + 3.2, { size: 6.5, color: GRIGIO });
    for (const linea of linee) {
      testo(doc, stato.equipaggio[linea.membro]?.nome || '', 64, linea.y + 1.2, { size: 8.5 });
    }
  });
  doc.setDrawColor(...NERO);
  doc.setLineWidth(0.35);
  for (const c of layout.cerchi) doc.circle(c.x, c.y, c.r, 'S');

  doc.setFillColor(241, 235, 253);
  doc.setDrawColor(...VIOLA);
  doc.roundedRect(15, Y_SALPATA, 180, 28, 2, 2, 'FD');
  testo(doc, 'Controllo di salpata (una volta a settimana): c\'è tutto a bordo?', 18, Y_SALPATA + 5, { size: 8.5, bold: true, color: VIOLA });
  doc.setDrawColor(...NERO);
  for (const k of layout.caselle) {
    doc.rect(k.x, k.y, k.lato, k.lato, 'S');
    testo(doc, k.controllo, k.x + k.lato + 2, k.y + 2.9, { size: 8, maxW: 80 });
  }
  piede(doc, `Codice ${codice} · Fotografate il foglio intero, dall'alto, con i quattro quadrati visibili. Dotazioni: ${core.dotazioni.map(d => d.nome).join(' · ')}.`);
}

/** Carta nautica di famiglia: dotazioni (viola) + le regole della rotta + destinazione. */
export function paginaCarta(doc: jsPDF, stato: StatoFamiglia, rotta: Rotta, core: RottaCore): void {
  doc.setFillColor(...BLU);
  doc.rect(0, 0, PAGINA.w, 4, 'F');
  testo(doc, 'Carta nautica di famiglia', 18, 20, { size: 20, bold: true });
  testo(doc, `Rotta ${rotta.numero} · destinazione: ${rotta.destinazione} · dal ${rotta.inizio}`, 18, 28, { size: 10, color: GRIGIO });
  testo(doc, 'Equipaggio: ' + stato.equipaggio.map(m => m.nome).join(', '), 18, 34, { size: 10, color: GRIGIO });

  let y = 44;
  doc.setFillColor(241, 235, 253);
  doc.setDrawColor(...VIOLA);
  const altezzaDot = 10 + core.dotazioni.length * 11;
  doc.roundedRect(15, y, 180, altezzaDot, 3, 3, 'FD');
  testo(doc, 'DOTAZIONI DI BORDO · valgono per tutte le barche', 20, y + 7, { size: 10, bold: true, color: VIOLA });
  y += 13;
  for (const d of core.dotazioni) {
    testo(doc, d.nome, 20, y, { size: 9.5, bold: true });
    testo(doc, stato.fascia === 'medie' ? d.medie : d.primaria, 70, y, { size: 8, color: GRIGIO, maxW: 120 });
    y += 11;
  }
  y += 8;
  testo(doc, 'LE NOSTRE REGOLE DI QUESTA ROTTA', 18, y, { size: 11, bold: true, color: BLU });
  y += 6;
  for (const riga of rotta.righe.filter(r => !r.id.startsWith('dot-'))) {
    doc.setDrawColor(221, 227, 238);
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(15, y, 180, 20, 3, 3, 'FD');
    doc.setFillColor(...BLU);
    doc.rect(15, y, 2, 20, 'F');
    testo(doc, riga.regola, 21, y + 7, { size: 11, bold: true });
    testo(doc, riga.descrizione, 21, y + 13, { size: 8.5, color: GRIGIO, maxW: 145 });
    testo(doc, 'vale per: ' + riga.vale_per, 192, y + 7, { size: 7.5, color: GRIGIO, align: 'right' });
    y += 24;
  }
  y += 4;
  testo(doc, 'Ogni settimana: diario, controllo di salpata, punto nave e consiglio di bordo (15 minuti, una sola cosa da cambiare).', 18, y, { size: 8.5, italic: true, color: GRIGIO, maxW: 175 });
  piede(doc, 'Regole digitali di famiglia · Comunità Educante Digitale · Raccomandazioni di Milano (2024)');
}

/** Bussola di bordo: «Se il mare resta agitato». Segnali per area, regola dei tre consigli, contatti. */
export function paginaBussola(doc: jsPDF, stato: StatoFamiglia | null, core: RottaCore): void {
  doc.setFillColor(255, 241, 228);
  doc.rect(0, 0, PAGINA.w, 30, 'F');
  testo(doc, 'Bussola di bordo · Se il mare resta agitato', 18, 16, { size: 17, bold: true, color: ARANCIO });
  testo(doc, 'Nessun foglio dice se c\'è un problema: aiuta a capire quando parlarne con qualcuno. Bozza da validare con i clinici.', 18, 23, { size: 8.5, color: GRIGIO, maxW: 175 });

  let y = 40;
  testo(doc, 'Segnali da osservare', 18, y, { size: 11, bold: true });
  y += 6;
  for (const area of core.segnali) {
    doc.setDrawColor(...NERO);
    doc.rect(18, y - 3, 3.5, 3.5, 'S');
    const hNome = testo(doc, area.area, 24, y, { size: 9, bold: true, maxW: 50 });
    const regola = area.tipo === 'immediato' ? 'basta un segnale' : `${area.soglia} o più segnali`;
    const h = testo(doc, `${area.messaggio_famiglia} (${regola})`, 78, y, { size: 7.5, color: GRIGIO, maxW: 114 });
    y += Math.max(7, h + 2.5, hNome + 2.5);
  }
  y += 3;
  testo(doc, 'La regola dei tre consigli', 18, y, { size: 11, bold: true });
  y += 5;
  y += testo(doc, 'Se per tre consigli di bordo di fila il mare resta agitato nella stessa area, e lì avete già notato segnali, è il momento di prendere a bordo un pilota: il capitano resta al timone.', 18, y, { size: 8.5, maxW: 175 }) + 4;

  testo(doc, 'I nostri piloti (compilato dalla scuola o dalla famiglia)', 18, y, { size: 11, bold: true });
  y += 6;
  const locali = stato?.contattiLocali || [];
  for (const tipo of core.contatti_locali_tipi) {
    const salvati = locali.filter(c => c.tipo === tipo.id);
    const hTipo = testo(doc, tipo.nome, 18, y, { size: 9, bold: true, maxW: 63 });
    if (salvati.length) {
      testo(doc, salvati.map(c => `${c.nome} ${c.telefono} ${c.note}`).join(' · '), 85, y, { size: 8.5, maxW: 108 });
    } else {
      doc.setDrawColor(180, 186, 198);
      doc.line(85, y + 0.5, 192, y + 0.5);
    }
    y += Math.max(8, hTipo + 4);
  }

  const yEm = PAGINA.h - 52;
  doc.setFillColor(253, 236, 234);
  doc.setDrawColor(...ROSSO);
  doc.roundedRect(15, yEm, 180, 30, 3, 3, 'FD');
  testo(doc, 'Se c\'è un pericolo immediato', 20, yEm + 7, { size: 10, bold: true, color: ROSSO });
  core.contatti_nazionali.forEach((c, i) => {
    const x = 20 + i * 45;
    testo(doc, c.telefono || 'commissariatodips.it', x, yEm + 16, { size: c.telefono ? 15 : 9, bold: true, color: ROSSO });
    testo(doc, c.nome, x, yEm + 22, { size: 7.5, maxW: 42 });
  });
  piede(doc, 'Nessuno riceve segnalazioni dall\'app: è la famiglia a chiamare. Nel gruppo divulgativo nessuno promette segreti.');
}

interface Carta { titolo: string; sopra: string; testo: string; retro: string; colore: RGB; }

/** Carte fronte/retro, 8 per foglio: si stampa il fronte, si gira il foglio sul lato lungo e si stampa il retro. */
export function pagineCarte(doc: jsPDF, carte: Carta[], primaPagina: boolean): boolean {
  const w = 90, h = 62, mx = 12, my = 18, gap = 6;
  for (let inizio = 0; inizio < carte.length; inizio += 8) {
    const gruppo = carte.slice(inizio, inizio + 8);
    for (const retro of [false, true]) {
      if (!primaPagina) doc.addPage();
      primaPagina = false;
      testo(doc, retro ? 'RETRO · stampare sul lato opposto (girare sul lato lungo)' : 'FRONTE · carte Risorsa e Dotazione', PAGINA.w / 2, 11, { size: 8, color: GRIGIO, align: 'center' });
      gruppo.forEach((c, i) => {
        const col = i % 2;
        const riga = Math.floor(i / 2);
        const x = retro ? mx + (1 - col) * (w + gap) : mx + col * (w + gap);
        const y = my + riga * (h + gap);
        doc.setDrawColor(...c.colore);
        doc.setLineWidth(0.6);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(x, y, w, h, 4, 4, 'FD');
        if (!retro) {
          doc.setFillColor(...c.colore);
          doc.roundedRect(x, y, w, 12, 4, 4, 'F');
          doc.rect(x, y + 6, w, 6, 'F');
          testo(doc, c.sopra, x + 5, y + 8, { size: 8, bold: true, color: [255, 255, 255] });
          testo(doc, c.titolo, x + w / 2, y + 26, { size: 12, bold: true, align: 'center', maxW: w - 10 });
          testo(doc, c.testo, x + w / 2, y + 41, { size: 8, color: GRIGIO, align: 'center', maxW: w - 12 });
        } else {
          testo(doc, 'Perché', x + 5, y + 9, { size: 8, bold: true, color: c.colore });
          testo(doc, c.retro, x + 5, y + 15, { size: 7.8, maxW: w - 10 });
        }
      });
    }
  }
  return primaPagina;
}

export function carteDelKit(core: RottaCore, regole: Regola[], fascia: 'primaria' | 'medie'): Carta[] {
  const dotazioni: Carta[] = core.dotazioni.map(d => ({
    titolo: d.nome, sopra: 'DOTAZIONE · per tutte le barche', testo: fascia === 'medie' ? d.medie : d.primaria,
    retro: `${d.perche_genitori} Per i ragazzi: ${d.perche_ragazzi} Raccomandazioni ${d.fonti.join(' e ')}.`, colore: VIOLA,
  }));
  const risorse: Carta[] = regole.map(r => ({
    titolo: r.nome, sopra: 'RISORSA · ' + (core.risorse_categoria[r.categorie[0]] || 'Vento a favore'), testo: r.descrizione,
    retro: `Raccomandazione: ${r.raccomandazione || 'da indicare'}. Questa regola si sceglie: entra nel diario per una rotta di quattro settimane e ne esce quando è diventata un'abitudine.`, colore: BLU,
  }));
  const competenze: Carta[] = core.carte_competenza.map(c => ({
    titolo: c.nome, sopra: 'RISORSA · Vento a favore (competenza)', testo: c.descrizione,
    retro: 'Raccomandazione 6: sviluppare le competenze digitali. Non si limita: si crea, si confronta, si insegna.', colore: [31, 157, 106],
  }));
  return [...dotazioni, ...risorse, ...competenze];
}

/** Plancia di gioco (A4 orizzontale): rotta a tappe dal porto al faro, dotazioni stampate sulla plancia. */
export function paginaPlancia(doc: jsPDF, core: RottaCore, rotta: Rotta | null): void {
  doc.addPage('a4', 'landscape');
  const W = 297, H = 210;
  doc.setFillColor(223, 241, 255);
  doc.rect(0, 0, W, H, 'F');
  testo(doc, 'Carta nautica della famiglia · plancia', 14, 14, { size: 15, bold: true });
  testo(doc, rotta ? `Destinazione: ${rotta.destinazione}` : 'Destinazione: ______________________', 14, 21, { size: 10, color: GRIGIO });
  const tappe = 12;
  const punti: [number, number][] = Array.from({ length: tappe + 1 }, (_, i) => {
    const t = i / tappe;
    return [24 + t * 240, 160 - t * 110 + Math.sin(t * Math.PI * 3) * 14];
  });
  doc.setDrawColor(...BLU);
  doc.setLineWidth(0.8);
  doc.setLineDashPattern([2, 2], 0);
  for (let i = 0; i < tappe; i++) doc.line(punti[i][0], punti[i][1], punti[i + 1][0], punti[i + 1][1]);
  doc.setLineDashPattern([], 0);
  punti.forEach(([x, y], i) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...NERO);
    doc.circle(x, y, 4.2, 'FD');
    testo(doc, i === 0 ? 'P' : String(i), x, y + 1.3, { size: 7, bold: true, align: 'center' });
    if (i > 0 && i % 3 === 0) testo(doc, `consiglio ${i / 3}`, x, y + 9, { size: 6.5, color: GRIGIO, align: 'center' });
  });
  testo(doc, 'Porto di partenza', punti[0][0], punti[0][1] + 10, { size: 8, bold: true, align: 'center' });
  doc.setFillColor(255, 255, 255);
  doc.rect(270, 30, 7, 24, 'F');
  doc.setFillColor(...ROSSO);
  doc.rect(270, 36, 7, 4, 'F');
  doc.rect(270, 46, 7, 4, 'F');
  testo(doc, 'Faro', 273.5, 60, { size: 8, bold: true, align: 'center' });
  doc.setFillColor(255, 241, 228);
  doc.setDrawColor(...ARANCIO);
  doc.roundedRect(205, 150, 78, 30, 3, 3, 'FD');
  testo(doc, 'Porto del pilota', 210, 158, { size: 10, bold: true, color: ARANCIO });
  testo(doc, 'Se il mare resta agitato per tre consigli: Bussola di bordo e contatti della scuola.', 210, 164, { size: 7.5, maxW: 70 });
  doc.setFillColor(...VIOLA);
  doc.rect(0, H - 14, W, 14, 'F');
  testo(doc, 'DOTAZIONI DI BORDO · ' + core.dotazioni.map(d => d.nome).join(' · '), 14, H - 5.5, { size: 9, bold: true, color: [255, 255, 255] });
  [0, 1, 2].forEach(m => {
    doc.setFillColor(...COLORI_MARE[m]);
    doc.circle(20 + m * 30, 40, 3, 'F');
    testo(doc, 'mare ' + NOMI_MARE[m], 25 + m * 30, 41.2, { size: 7.5 });
  });
}

import { FoglioSemplice, codiceSemplice, etichetteCasa, rigaCasa, comprimiStorico, spazioStorico } from './codici';
import { cerchioSingolo, giorniMissioni, quotaMissione, qrMissioni, colonneCasa, geometriaCasa } from './diario-layout';
import { aree, unaTantum } from './missioni';

/** Una missione sul foglio: cosa si fa e quando si segna il cerchio. */
export interface MissioneStampata { titolo: string; gesto: string; cerchio: string }

/** Titolo, cosa si fa e quando si segna: se lo spazio è poco il testo si rimpicciolisce, i cerchi non si spostano mai. */
function spiegaMissione(doc:jsPDF, m:MissioneStampata, una:boolean, x:number, y:number, larga:number, alta:number, colori:{titolo:RGB; segno:RGB}): void {
  const quando = `${una ? 'È fatta quando' : 'Segno il cerchio se'} ${m.cerchio}.`;
  const righe = (t:string, size:number, bold:boolean) => {
    doc.setFont('helvetica',bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    return (doc.splitTextToSize(pulito(t),larga) as string[]).length*size*0.42;
  };
  let size = 8.5;
  while (size > 6 && righe(m.titolo,size+1.5,true)+righe(m.gesto,size,false)+righe(quando,size,true)+1.5 > alta) size -= 0.25;
  y += (size+1.5)*0.35;
  y += testo(doc,m.titolo,x,y,{bold:true,color:colori.titolo,size:size+1.5,maxW:larga})+0.5;
  y += testo(doc,m.gesto,x,y,{size,maxW:larga})+0.6;
  testo(doc,quando,x,y,{size,bold:true,color:colori.segno,maxW:larga});
}

/** Il PDF e il lettore condividono coordinate e ordine delle righe. */
export function stampaMissioni(foglio: FoglioSemplice, missioni: MissioneStampata[], segni?:number[]): void {
  const doc = new jsPDF({unit:'mm',format:'a4',compress:true});
  if (foglio.ruoli) {
    stampaCasa(doc,foglio,missioni,segni);
    return;
  }
  const codice = codiceSemplice(foglio);
  const petrolio: RGB = [16,62,73];
  const acqua: RGB = [8,105,97];
  const giorni = giorniMissioni.map((_,i) => {
    const data = new Date(foglio.inizio);
    data.setDate(data.getDate()+i);
    return data;
  });
  const dataBreve = (d:Date) => d.toLocaleDateString('it-IT',{day:'numeric',month:'short'});
  doc.setProperties({title:'Rotta Digitale | Le missioni di famiglia'});
  doc.setFillColor(0,0,0);
  for (const [x,y] of CENTRI_MARCATORI) doc.rect(x-4,y-4,8,8,'F');
  testo(doc,`ROTTA DIGITALE    /    SETTIMANA ${foglio.tappe+1}`,21,20,{bold:true,color:acqua,size:9});
  testo(doc,'Le missioni di famiglia',20,31,{bold:true,color:petrolio,size:22});
  testo(doc,`${dataBreve(giorni[0])} - ${dataBreve(giorni[6])}   |   Un foglio per tutti`,21,39,{bold:true,color:acqua,size:11});
  testo(doc,'Ogni giorno riempite con una penna scura i cerchi delle missioni provate insieme. Lasciate vuoti gli altri. Non è una gara!',21,47,{size:10,maxW:121});
  disegnaQr(doc,codice,qrMissioni.x,qrMissioni.y,qrMissioni.lato);
  doc.setFillColor(223,241,235);
  doc.roundedRect(16,59,178,14,2,2,'F');
  testo(doc,'COSA PROVIAMO',21,67.5,{size:9,bold:true,color:acqua});
  giorni.forEach((d,i) => {
    const x = giorniMissioni[i];
    testo(doc,d.toLocaleDateString('it-IT',{weekday:'short'}).toUpperCase(),x,65,{color:acqua,size:8,bold:true,align:'center'});
    testo(doc,String(d.getDate()),x,70,{size:9,align:'center'});
  });
  for (const [i,m] of missioni.entries()) {
    const y = quotaMissione(i);
    testo(doc,m.titolo,20,y,{bold:true,color:petrolio,size:10,maxW:72});
    testo(doc,m.gesto,20,y+5,{size:8.5,maxW:71});
    doc.setDrawColor(...petrolio);
    doc.setLineWidth(0.4);
    doc.setFillColor(...petrolio);
    giorniMissioni.forEach((x,g) => doc.circle(x,y+4,3.55,((segni?.[foglio.temi[i]] ?? 0) & (1<<g)) ? 'FD':'S'));
    doc.setDrawColor(205,220,218);
    doc.line(18,y+22,192,y+22);
  }
  if (missioni.length < 6) {
    const y = quotaMissione(missioni.length)+2;
    testo(doc,'Di cosa ci siamo accorti questa settimana?',20,y,{size:12,bold:true,color:acqua});
    testo(doc,'Una cosa da tenere, una da cambiare. Scrivete solo se vi va.',20,y+6,{size:10});
    doc.setDrawColor(195,209,206);
    for (let r = y+19; r < 251; r += 10) doc.line(20,r,190,r);
  }
  testo(doc,'A fine settimana: aprite la versione semplice e scegliete «Scansiona il foglio».',19,261,{size:10,bold:true,color:acqua});
  testo(doc,'Fotografate tutta la pagina con i quattro quadrati visibili. Il codice non contiene nomi.',19,267,{size:9});
  const url = 'https://comunita-educante-digitale.github.io/pcto/rotta-digitale-usabile/';
  testo(doc,url,19,273,{size:9,color:acqua});
  doc.link(19,269,145,5,{url});
  testo(doc,'Codice per inserimento manuale: '+codice,105,284,{size:9,bold:true,align:'center'});
  doc.save(`Rotta-Digitale-settimana-${foglio.tappe+1}.pdf`);
}

/** Riepilogo leggibile di ciò che è registrato nel QR: livelli, una tantum e giorni di ogni settimana. */
function righeViaggio(f:FoglioSemplice): string[] {
  const nomi = etichetteCasa(f.ruoli,f.equipaggio);
  const n = nomi.length;
  const {storico,totale} = comprimiStorico(f.storico ?? [],f.totale,n,spazioStorico(f.equipaggio));
  const righe: string[] = [];
  const livelli = aree.flatMap((a,i) => f.livelli?.[i] ? [`${a.titolo} ${f.livelli[i]}`] : []);
  if (livelli.length) righe.push('Livelli raggiunti: '+livelli.join(' · '));
  if (totale) righe.push(`Settimane 1-${totale.settimane}: `+nomi.map((x,p) => `${x} ${totale.giorni[p]}/${totale.possibili}`).join(' · '));
  storico.forEach((s,k) => {
    const numero = f.tappe-storico.length+k+1;
    const giorni = nomi.map((_,p) => s.temi.reduce((t,id,i) => unaTantum.has(id) ? t : t+s.conteggi[i*n+p],0));
    const possibili = 7*s.temi.filter(id => !unaTantum.has(id)).length;
    righe.push(`Settimana ${numero}: `+(possibili ? nomi.map((x,p) => `${x} ${giorni[p]}/${possibili}`).join(' · ') : 'solo missioni una tantum'));
  });
  return righe;
}

/** Chi ha detto «Lo faccio io» per una missione una tantum; vuoto se non è stato deciso. */
function responsabile(f:FoglioSemplice, id:number): string {
  return etichetteCasa(f.ruoli,f.equipaggio)[f.responsabili?.[id] ?? -1] ?? '';
}

function stampaCasa(doc:jsPDF, f:FoglioSemplice, missioni:MissioneStampata[],segni?:number[]) {
  const scuro:RGB = [16,62,73];
  const mare:RGB = [8,105,97];
  const persone = etichetteCasa(f.ruoli,f.equipaggio);
  const giorni = colonneCasa.map((_,i) => {
    const d = new Date(f.inizio);
    d.setDate(d.getDate()+i);
    return d;
  });
  const data = (d:Date) => d.toLocaleDateString('it-IT',{day:'numeric',month:'short'});
  const totale = geometriaCasa(f).pagine;
  doc.setProperties({title:'Rotta Digitale | Una riga per ciascuno'});
  for (let pagina=0; pagina<totale; pagina++) {
    if (pagina) doc.addPage();
    const foglio = {...f,pagina};
    const geo = geometriaCasa(foglio);
    doc.setFillColor(0,0,0);
    for (const [x,y] of CENTRI_MARCATORI) doc.rect(x-4,y-4,8,8,'F');
    testo(doc,`ROTTA DIGITALE    /    SETTIMANA ${f.tappe+1}    /    PAGINA ${pagina+1} DI ${totale}`,21,20,{bold:true,color:mare,size:9});
    testo(doc,'Le missioni di famiglia',20,31,{bold:true,color:scuro,size:22});
    testo(doc,`${data(giorni[0])} - ${data(giorni[6])}   |   Una riga per ciascuno`,21,39,{bold:true,color:mare,size:11});
    testo(doc,'Anche gli adulti partecipano. Ogni giorno, sulla vostra riga, riempite il cerchio con una penna scura se la frase in verde è vera.',21,47,{size:10,maxW:122});
    disegnaQr(doc,codiceSemplice(foglio),qrMissioni.x,qrMissioni.y,qrMissioni.lato);
    doc.setFillColor(223,241,235);
    doc.roundedRect(16,59,178,14,2,2,'F');
    testo(doc,'MISSIONE',20,67.5,{size:9,bold:true,color:mare});
    testo(doc,'CHI',83,67.5,{size:9,bold:true,color:mare});
    giorni.forEach((d,i) => {
      const x = colonneCasa[i];
      testo(doc,d.toLocaleDateString('it-IT',{weekday:'short'}).toUpperCase(),x,65,{color:mare,size:8,bold:true,align:'center'});
      testo(doc,String(d.getDate()),x,70,{size:9,align:'center'});
    });
    for (const riga of geo.righe) {
      const m = missioni[f.temi.indexOf(riga.id)];
      const y = riga.cima;
      doc.setDrawColor(...scuro);
      doc.setLineWidth(0.32);
      if (riga.una) {
        const centro = riga.quota(0);
        doc.setFillColor(255,248,228);
        doc.rect(17,y+0.4,176,riga.altezza-0.8,'F');
        testo(doc,'UNA TANTUM',20,y+5,{size:7.5,bold:true,color:mare});
        spiegaMissione(doc,m,true,20,y+6.5,83,riga.altezza-7.5,{titolo:scuro,segno:mare});
        const fatta = (segni?.[rigaCasa(riga.id,0)] ?? 0) & 1;
        doc.setFillColor(...(fatta ? scuro : [255,255,255] as RGB));
        doc.circle(cerchioSingolo.x,centro,riga.raggio,'FD');
        testo(doc,'FATTO, TUTTI INSIEME',119.5,centro-1.4,{size:9,bold:true,color:scuro});
        testo(doc,'Se ne occupa: '+(responsabile(f,riga.id) || '____________________'),119.5,centro+4,{size:9,maxW:72});
      } else {
        spiegaMissione(doc,m,false,20,y+2.5,60,riga.altezza-4,{titolo:scuro,segno:mare});
        persone.forEach((nome,p) => {
          const centro = riga.quota(p);
          if (p%2) {
            doc.setFillColor(242,248,246);
            doc.rect(81,centro-riga.passo/2,112,riga.passo,'F');
          }
          // Un nome largo si rimpicciolisce: non deve mai toccare il primo cerchio, che la foto deve leggere.
          doc.setFont('helvetica','bold');
          doc.setFontSize(9);
          const spazio = colonneCasa[0]-riga.raggio-83-2;
          testo(doc,nome,83,centro+1.1,{size:9*Math.min(1,spazio/doc.getTextWidth(nome)),bold:true,color:scuro});
          const giorniPieni = segni?.[rigaCasa(riga.id,p)] ?? 0;
          doc.setFillColor(...scuro);
          colonneCasa.forEach((x,g) => doc.circle(x,centro,riga.raggio,(giorniPieni & (1<<g)) ? 'FD':'S'));
        });
      }
      doc.setDrawColor(187,207,201);
      doc.line(17,y+riga.altezza,193,y+riga.altezza);
    }
    let note = geo.fine+11;
    const viaggio = righeViaggio(f);
    if (viaggio.length && note+10+viaggio.length*5 < 250) {
      testo(doc,'Il nostro viaggio finora (giorni segnati)',20,note,{size:11,bold:true,color:mare});
      viaggio.forEach((r,i) => testo(doc,r,20,note+6+i*5,{size:viaggio[i].length > 110 ? 7 : 8.5}));
      note += 16+viaggio.length*5;
    }
    if (note < 235) {
      testo(doc,'Cosa ci ha aiutato? Cosa possiamo fare noi adulti?',20,note,{size:11,bold:true,color:mare});
      doc.setDrawColor(195,209,206);
      for (let r=note+11; r<253; r+=10) doc.line(20,r,190,r);
    }
    testo(doc,'A fine settimana scegliete «Scansiona il foglio». Fotografate una pagina alla volta.',19,261,{size:10,bold:true,color:mare});
    testo(doc,'Inquadrate i quattro quadrati e il QR in alto a destra. Controllate i cerchi insieme prima di confermare.',19,267,{size:9});
    const url = 'https://comunita-educante-digitale.github.io/pcto/rotta-digitale-usabile/';
    testo(doc,url,19,273,{size:9,color:mare});
    doc.link(19,269,145,5,{url});
    const breve = codiceSemplice({...foglio,storico:[],totale:undefined});
    testo(doc,'Inserimento manuale (senza storico): '+breve,105,281.5,{size:7.5,bold:true,align:'center',maxW:165});
  }
  doc.save(`Rotta-Digitale-settimana-${f.tappe+1}${segni ? '-compilata' : ''}.pdf`);
}

/** Documento modificabile: il codice rimane testo normale anche dopo il passaggio da Docs.
 * Le etichette delle righe permettono di rifiutare tabelle spostate o incomplete. */
export async function salvaWord(f:FoglioSemplice, missioni:MissioneStampata[], segni?:number[]) {
  const {Document,Packer,Paragraph,TextRun,Table,TableCell,TableRow,WidthType,AlignmentType,
    BorderStyle,TableLayoutType,ImageRun} = await import('docx');
  const codice = codiceSemplice({...f,pagina:0});
  const matrice = matriceQr(codice);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = (matrice.length+8)*6;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#000000';
  matrice.forEach((linea,r) => linea.forEach((nero,c) => {
    if (nero) ctx.fillRect((c+4)*6,(r+4)*6,6,6);
  }));
  const png = Uint8Array.from(atob(canvas.toDataURL().split(',')[1]), s => s.charCodeAt(0));
  const qr = new ImageRun({type:'png',data:png,transformation:{width:132,height:132}});
  const scuro = '103E49', verde = '086961';
  const riga = (text:string,size=21,bold=false,color=scuro,before=60,keepNext=false) => new Paragraph({
    spacing:{before,after:70},keepNext,children:[new TextRun({text,font:'Calibri',size,bold,color})]
  });
  const date = Array.from({length:7},(_,g) => {
    const d = new Date(f.inizio);
    d.setDate(d.getDate()+g);
    return d;
  });
  const intestazioni = date.map(d => d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric'}));
  const nomi = etichetteCasa(f.ruoli,f.equipaggio);
  const parti:(InstanceType<typeof Paragraph>|InstanceType<typeof Table>)[] = [
    riga('ROTTA DIGITALE    /    SETTIMANA '+(f.tappe+1),19,true,verde),
    riga('Le missioni di famiglia',40,true),
    riga(date[0].toLocaleDateString('it-IT')+'  –  '+date[6].toLocaleDateString('it-IT'),23,true,verde),
    riga('Scrivete una X nelle celle dei giorni in cui la frase in verde è vera. Lasciate vuote le altre. Non cambiate titoli, righe e codice.'),
    riga('Ricaricate il file Word in Rotta Digitale. Da Documenti Google: File → Scarica → Microsoft Word (.docx).',19,false,verde)
  ];
  const bordo = {style:BorderStyle.SINGLE,size:5,color:'A6C4BE'};
  const tabella = (valori:string[][], larghezze:number[]) => new Table({
    rows:valori.map((celle,i) => new TableRow({
      cantSplit:true,tableHeader:i===0,children:celle.map((text,j) => new TableCell({
        width:{size:larghezze[j],type:WidthType.DXA},shading:{fill:!i ? verde : i%2 ? 'FFFFFF':'EAF5F2'},
        children:[new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:65,after:65},
          children:[new TextRun({text,size:19,bold:!j||!i,color:i?scuro:'FFFFFF',font:'Calibri'})]})]
      }))
    })),columnWidths:larghezze,layout:TableLayoutType.FIXED,width:{size:9620,type:WidthType.DXA},
    borders:{top:bordo,bottom:bordo,left:bordo,right:bordo,insideHorizontal:bordo,insideVertical:bordo}
  });
  // Prima le missioni di ogni giorno, poi le una tantum: il lettore riconosce ogni tabella dal suo numero.
  const ordine = [...f.temi.filter(id => !unaTantum.has(id)),...f.temi.filter(id => unaTantum.has(id))];
  for (const id of ordine) {
    const m = missioni[f.temi.indexOf(id)];
    parti.push(riga(m.titolo,26,true,scuro,235,true),riga(m.gesto,20,false,scuro,0,true),
      riga(`${unaTantum.has(id) ? 'È fatta quando' : 'Segno la X se'} ${m.cerchio}.`,20,true,verde,0,true));
    if (unaTantum.has(id)) {
      const fatta = (segni?.[rigaCasa(id,0)] ?? 0) & 1;
      parti.push(tabella([[`M${id+1} · Una tantum`,'Fatto (X)'],
        ['Se ne occupa: '+(responsabile(f,id) || 'tutta la famiglia'),fatta ? 'X' : '']],[6620,3000]));
      continue;
    }
    parti.push(tabella([[`M${id+1} · Chi`,...intestazioni],...nomi.map((nome,p) => {
      const mask = segni?.[rigaCasa(id,p)] ?? 0;
      return [nome,...date.map((_,g) => mask & (1<<g) ? 'X':'')];
    })],[2200,...date.map(() => 1060)]));
  }
  const viaggio = righeViaggio(f);
  if (viaggio.length) {
    parti.push(riga('Il nostro viaggio finora (giorni segnati)',22,true,verde,220,true));
    viaggio.forEach(r => parti.push(riga(r,19)));
  }
  parti.push(riga('Codice per riprendere la settimana · non modificare',18,true,verde,210,true),
    new Paragraph({children:[qr],keepNext:true}),riga(codice,15,false,scuro));
  const doc = new Document({creator:'Rotta Digitale',title:'Le missioni di famiglia',sections:[{
    properties:{page:{size:{width:11906,height:16838},margin:{top:900,bottom:900,left:1100,right:1100}}},children:parti
  }]});
  const url = URL.createObjectURL(await Packer.toBlob(doc));
  const a = document.createElement('a');
  a.href = url;
  a.download = `Rotta-Digitale-settimana-${f.tappe+1}${segni ? '-compilata' : ''}.docx`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),30000);
}
