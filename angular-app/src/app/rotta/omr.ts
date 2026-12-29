import { etichetteCasa, leggiSemplice, rigaCasa, senzaRegistro } from './codici';
import { CENTRI_MARCATORI, LayoutDiario, QR } from './diario-layout';
import { unaTantum } from './missioni';

/**
 * Lettura della foto del diario, senza OpenCV: quattro quadrati agli angoli →
 * omografia (sistema lineare 8×8) → luminanza di ogni cerchio rispetto alla
 * carta intorno. La lettura aiuta, non decide: il risultato passa sempre dalla
 * schermata «Ho letto così», correggibile con un tocco. La foto non viene salvata.
 */

export interface LetturaDiario {
  pieni: Set<string>;
  caselle: Set<string>;
  qr: string | null;
  incerti: number;
}

export class ErroreLettura extends Error {}

type Punto = [number, number];

export function chiaveCerchio(rigaId: string, membro: number, giorno: number): string {
  return `${rigaId}|${membro}|${giorno}`;
}

/** Risolve A·x = b (eliminazione di Gauss con pivot parziale). */
function risolvi(a: number[][], b: number[]): number[] {
  const n = b.length;
  const m = a.map((riga, i) => [...riga, b[i]]);
  for (let c = 0; c < n; c++) {
    let pivot = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[pivot][c])) pivot = r;
    if (Math.abs(m[pivot][c]) < 1e-12) throw new ErroreLettura('Non riconosco gli angoli del foglio. Fotografatelo intero, dall’alto.');
    [m[c], m[pivot]] = [m[pivot], m[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k];
    }
  }
  return m.map((riga, i) => riga[n] / riga[i]);
}

/** Omografia che porta i punti `da` (mm sul foglio) nei punti `a` (pixel della foto). */
export function omografia(da: Punto[], a: Punto[]): (p: Punto) => Punto {
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = da[i];
    const [u, v] = a[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const [h0, h1, h2, h3, h4, h5, h6, h7] = risolvi(A, b);
  return ([x, y]) => {
    const w = h6 * x + h7 * y + 1;
    return [(h0 * x + h1 * y + h2) / w, (h3 * x + h4 * y + h5) / w];
  };
}

function soglia(grigi: Uint8Array): number {
  const istogramma = new Array(256).fill(0);
  for (const g of grigi) istogramma[g]++;
  const totale = grigi.length;
  let somma = 0;
  for (let i = 0; i < 256; i++) somma += i * istogramma[i];
  let sommaB = 0;
  let pesoB = 0;
  let migliore = 0;
  let valore = 128;
  for (let t = 0; t < 256; t++) {
    pesoB += istogramma[t];
    if (!pesoB) continue;
    const pesoF = totale - pesoB;
    if (!pesoF) break;
    sommaB += t * istogramma[t];
    const mB = sommaB / pesoB;
    const mF = (somma - sommaB) / pesoF;
    const varianza = pesoB * pesoF * (mB - mF) ** 2;
    if (varianza > migliore) {
      migliore = varianza;
      valore = t;
    }
  }
  return valore;
}

/** Trova i quattro quadrati pieni più grandi e li ordina: alto-sx, alto-dx, basso-dx, basso-sx. */
export function trovaMarcatori(grigi: Uint8Array, w: number, h: number): Punto[] {
  const t = soglia(grigi);
  const visto = new Uint8Array(w * h);
  const candidati: { cx: number; cy: number; area: number }[] = [];
  const coda = new Int32Array(w * h);
  for (let partenza = 0; partenza < w * h; partenza++) {
    if (visto[partenza] || grigi[partenza] > t) continue;
    let testa = 0;
    let fine = 0;
    coda[fine++] = partenza;
    visto[partenza] = 1;
    let minX = w, maxX = 0, minY = h, maxY = 0, area = 0, sx = 0, sy = 0;
    while (testa < fine) {
      const p = coda[testa++];
      const x = p % w;
      const y = (p - x) / w;
      area++;
      sx += x;
      sy += y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      const vicini = [p - 1, p + 1, p - w, p + w];
      for (let k = 0; k < 4; k++) {
        const q = vicini[k];
        if (q < 0 || q >= w * h || visto[q] || grigi[q] > t) continue;
        if ((k === 0 && x === 0) || (k === 1 && x === w - 1)) continue;
        visto[q] = 1;
        coda[fine++] = q;
      }
    }
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const rapporto = bw / bh;
    const riempimento = area / (bw * bh);
    if (bw >= 8 && bh >= 8 && rapporto > 0.6 && rapporto < 1.65 && riempimento > 0.82) {
      candidati.push({ cx: sx / area, cy: sy / area, area });
    }
  }
  if (candidati.length < 4) throw new ErroreLettura('Non vedo i quattro quadrati agli angoli. Mettete il foglio su un piano scuro e inquadratelo tutto.');
  candidati.sort((a, b) => b.area - a.area);
  const grandi = candidati.slice(0, 4);
  if (grandi[3].area < grandi[0].area * 0.35) throw new ErroreLettura('Manca almeno un angolo del foglio. Allontanatevi un po’ e inquadrate tutti e quattro i quadrati.');
  const per = (f: (c: { cx: number; cy: number }) => number, max: boolean) =>
    grandi.reduce((best, c) => ((max ? f(c) > f(best) : f(c) < f(best)) ? c : best));
  const tl = per(c => c.cx + c.cy, false);
  const br = per(c => c.cx + c.cy, true);
  const tr = per(c => c.cx - c.cy, true);
  const bl = per(c => c.cx - c.cy, false);
  if (new Set([tl, tr, br, bl]).size !== 4) throw new ErroreLettura('Il foglio è troppo inclinato. Fotografatelo intero, tenendo il telefono dritto sopra la pagina.');
  return [[tl.cx, tl.cy], [tr.cx, tr.cy], [br.cx, br.cy], [bl.cx, bl.cy]];
}

function mediaCerchio(grigi: Uint8Array, w: number, h: number, cx: number, cy: number, r0: number, r1: number): number {
  let somma = 0;
  let n = 0;
  const r = Math.ceil(r1);
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d = Math.hypot(dx, dy);
      if (d < r0 || d > r1) continue;
      const x = Math.round(cx + dx);
      const y = Math.round(cy + dy);
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      somma += grigi[y * w + x];
      n++;
    }
  }
  return n ? somma / n : 255;
}

async function caricaImmagine(file: Blob, latoMax: number): Promise<{ dati: ImageData; w: number; h: number }> {
  const bitmap = await createImageBitmap(file);
  const scala = Math.min(1, latoMax / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scala);
  const h = Math.round(bitmap.height * scala);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return { dati: ctx.getImageData(0, 0, w, h), w, h };
}

export async function leggiFotoDiario(file: Blob, modello: LayoutDiario | ((qr:string|null) => LayoutDiario), posizione = QR): Promise<LetturaDiario> {
  const { dati, w, h } = await caricaImmagine(file, 2300);
  const grigi = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < grigi.length; i++, p += 4) {
    grigi[i] = (dati.data[p] * 299 + dati.data[p + 1] * 587 + dati.data[p + 2] * 114) / 1000;
  }

  const marcatori = trovaMarcatori(grigi, w, h);
  const proietta = omografia(CENTRI_MARCATORI, marcatori);
  const pxPerMm = Math.hypot(marcatori[1][0] - marcatori[0][0], marcatori[1][1] - marcatori[0][1]) / (CENTRI_MARCATORI[1][0] - CENTRI_MARCATORI[0][0]);

  // QR: si raddrizza solo la sua zona con la stessa omografia (robusto alla prospettiva),
  // e solo se non basta si prova sulla foto intera.
  let qr: string | null = null;
  try {
    const { default: jsQR } = await import('jsqr');
    const margine = 4;
    const lato = 440;
    const raddrizzata = new Uint8ClampedArray(lato * lato * 4);
    const mm = (posizione.lato + margine * 2) / lato;
    for (let py = 0; py < lato; py++) {
      for (let px = 0; px < lato; px++) {
        const [x, y] = proietta([posizione.x - margine + px * mm, posizione.y - margine + py * mm]);
        const xi = Math.min(w - 1, Math.max(0, Math.round(x)));
        const yi = Math.min(h - 1, Math.max(0, Math.round(y)));
        const g = grigi[yi * w + xi];
        const o = (py * lato + px) * 4;
        raddrizzata[o] = raddrizzata[o + 1] = raddrizzata[o + 2] = g;
        raddrizzata[o + 3] = 255;
      }
    }
    qr = jsQR(raddrizzata, lato, lato)?.data ?? null;
    if (!qr) {
      // Una seconda scala evita che il ricampionamento nasconda i moduli del codice.
      const intera = jsQR(dati.data, w, h);
      if (intera) {
        const [x,y] = proietta([posizione.x+posizione.lato/2,posizione.y+posizione.lato/2]);
        const {topLeftCorner:a,bottomRightCorner:b} = intera.location;
        const distanza = Math.hypot((a.x+b.x)/2-x,(a.y+b.y)/2-y);
        if (posizione === QR || distanza < posizione.lato*pxPerMm/2) qr = intera.data;
      }
    }
    if (!qr) {
      for (let p=0; p<raddrizzata.length; p+=4) {
        const v = raddrizzata[p] < 145 ? 0 : 255;
        raddrizzata[p] = raddrizzata[p+1] = raddrizzata[p+2] = v;
      }
      qr = jsQR(raddrizzata,lato,lato)?.data ?? null;
    }
  } catch {
    qr = null;
  }
  const layout = typeof modello === 'function' ? modello(qr) : modello;
  const pieni = new Set<string>();
  let incerti = 0;
  for (const c of layout.cerchi) {
    const [x, y] = proietta([c.x, c.y]);
    const r = c.r * pxPerMm;
    const dentro = mediaCerchio(grigi, w, h, x, y, 0, r * 0.55);
    const fuori = mediaCerchio(grigi, w, h, x, y, r * 1.35, r * 1.8);
    const rapporto = dentro / Math.max(1, fuori);
    if (rapporto < 0.72) pieni.add(chiaveCerchio(c.rigaId, c.membro, c.giorno));
    else if (rapporto < 0.85) incerti++;
  }

  const caselle = new Set<string>();
  for (const k of layout.caselle) {
    const [x, y] = proietta([k.x + k.lato / 2, k.y + k.lato / 2]);
    const lato = k.lato * pxPerMm;
    const dentro = mediaCerchio(grigi, w, h, x, y, 0, lato * 0.3);
    const fuori = mediaCerchio(grigi, w, h, x, y, lato * 0.85, lato * 1.2);
    if (dentro / Math.max(1, fuori) < 0.8) caselle.add(k.controllo);
  }

  return { pieni, caselle, qr, incerti };
}

/** Lettura solo del testo del corpo Word. Nessuna risorsa esterna o macro viene eseguita. */
export async function leggiWord(file:File) {
  const {unzipSync,strFromU8} = await import('fflate');
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()),{
    filter: f => f.name === 'word/document.xml' && f.originalSize <= 3000000
  });
  const xml = strFromU8(files['word/document.xml']);
  if (/<!DOCTYPE/i.test(xml)) throw new Error();
  const doc = new DOMParser().parseFromString(xml,'application/xml');
  const ns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const nodes = (e:Element|Document, name:string) => Array.from(e.getElementsByTagNameNS(ns,name));
  const text = (e:Element) => nodes(e,'t').map(t => t.textContent).join('').trim();
  const codici = nodes(doc,'p').map(p => text(p).replace(/[\s\u200b\u00ad]/g,'')).filter(t => /^RS[1-9A]-/.test(t));
  const f = leggiSemplice(codici[0] ?? '');
  const tabelle = nodes(doc,'tbl');
  if (!f || codici.length!==1 || tabelle.length!==f.temi.length) throw new Error();
  const nomi = etichetteCasa(f.ruoli,f.equipaggio);
  const segni = senzaRegistro(nomi.length);
  const segnato = (valore:string) => {
    if (/^[xX×✓✔☑●1]$/.test(valore)) return true;
    if (!/^(0|–|-|○|☐)?$/.test(valore)) throw new Error();
    return false;
  };
  const lette = new Set<number>();
  for (const table of tabelle) {
    const rows = nodes(table,'tr').map(row => nodes(row,'tc').map(text));
    const [,numero,tipo] = /^M(\d+) · (Chi|Una tantum)$/.exec(rows[0]?.[0] ?? '') ?? [];
    const id = Number(numero)-1;
    if (!f.temi.includes(id) || lette.has(id)) throw new Error();
    lette.add(id);
    if (!f.vecchio && unaTantum.has(id)) {
      if (tipo === 'Chi' || rows.length !== 2 || rows.some(row => row.length !== 2)) throw new Error();
      nomi.forEach((_,p) => segni[rigaCasa(id,p)] = 0);
      segni[rigaCasa(id,0)] = Number(segnato(rows[1][1]));
      continue;
    }
    if (tipo !== 'Chi' || rows.length !== nomi.length+1 || rows.some(row => row.length !== 8)) throw new Error();
    nomi.forEach((nome,p) => {
      const [persona,...giorni] = rows[p+1];
      if (persona !== nome) throw new Error();
      segni[rigaCasa(id,p)] = giorni.reduce((maschera,valore,g) => segnato(valore) ? maschera | 1<<g : maschera,0);
    });
  }
  return {f,segni};
}

export async function* paginePdf(file:File) {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.mjs',document.baseURI).href;
  const task = pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),maxImageSize:24000000,
    useSystemFonts:true,enableXfa:false});
  task.onPassword = () => { void task.destroy(); };
  try {
    const pdf = await task.promise;
    if (pdf.numPages>6) throw new Error();
    for (let i=1; i<=pdf.numPages; i++) {
      const pg = await pdf.getPage(i);
      const size = pg.getViewport({scale:1});
      const viewport = pg.getViewport({scale:2300/Math.max(size.width,size.height)});
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await pg.render({canvas, viewport}).promise;
      const blob = await new Promise<Blob>((resolve,reject) => canvas.toBlob(b => b ? resolve(b) : reject()));
      pg.cleanup();
      canvas.width = 0;
      yield blob;
    }
  } finally {
    await task.destroy();
  }
}
