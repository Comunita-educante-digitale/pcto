import qrcode from 'qrcode-generator';

/** Matrice di un QR (livello di correzione M): true = modulo scuro. */
export function matriceQr(testo: string): boolean[][] {
  const qr = qrcode(0, 'M');
  // Le lettere maiuscole, le cifre e il trattino usano la modalità alfanumerica: QR più piccolo.
  qr.addData(testo, /^[0-9A-Z $%*+\-./:]*$/.test(testo) ? 'Alphanumeric' : 'Byte');
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
}

/** SVG del QR, come stringa sicura (generata da noi, nessun input HTML). */
export function svgQr(testo: string, lato = 160): string {
  const matrice = matriceQr(testo);
  const n = matrice.length + 8;
  const quadrati: string[] = [];
  matrice.forEach((riga, r) => riga.forEach((scuro, c) => {
    if (scuro) quadrati.push(`M${c + 4} ${r + 4}h1v1h-1z`);
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${lato}" height="${lato}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${quadrati.join('')}" fill="#000"/></svg>`;
}

/** Data URL dell'SVG, da usare in un <img>. */
export function dataUrlQr(testo: string, lato = 160): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgQr(testo, lato));
}
