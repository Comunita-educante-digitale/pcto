import { Component, ElementRef, viewChild } from '@angular/core';

/** «Come funziona»: il giro della settimana in quattro passi e le domande più comuni. */
@Component({
  selector: 'rd-guida',
  template: `
    <dialog #finestra aria-labelledby="titolo-guida" (click)="chiudiFuori($event)">
      <div class="interno">
        <header>
          <h2 id="titolo-guida">Come funziona</h2>
          <button class="chiudi" (click)="finestra.close()" aria-label="Chiudi la guida">✕</button>
        </header>
        <ol>
          <li><strong>Scegliete</strong> chi partecipa e che classe fanno i ragazzi, dite cosa c’è già a casa vostra e scegliete da una a sei missioni: se volete, partite da quelle che vi consigliamo.</li>
          <li><strong>Stampate il foglio</strong>, oppure usatelo in Word o in Documenti Google.</li>
          <li><strong>Segnate i cerchi</strong> per sette giorni: ognuno ha la sua riga, adulti compresi.</li>
          <li><strong>Fotografate il foglio</strong> e guardate dove è arrivata la barca.</li>
        </ol>
        <h3>Domande comuni</h3>
        <details><summary>Dove restano i nostri dati?</summary>
          <p>Nel foglio. Il QR contiene missioni, abitudini che avevate già, assistente, giorni segnati, livelli, regali e avatar, con classi e i nomi che avete scritto voi (se volete, usate dei soprannomi). Le risposte alle domande per gli adulti non ci finiscono mai. Il sito non usa registrazione e non invia i vostri fogli a un server.</p></details>
        <details><summary>Abbiamo chiuso la pagina: è perso tutto?</summary>
          <p>No, se avete il foglio o il file scaricato: toccate «Scansiona il foglio» o «Carica Word o PDF» e riprendete da lì. Si perdono solo le modifiche fatte dopo l’ultimo documento scaricato.</p></details>
        <details><summary>Da dove vengono le domande iniziali?</summary>
          <p>Dalle Raccomandazioni di Milano per il benessere e la sicurezza digitale di bambini e pre-adolescenti (2024), scritte da Comune, Università di Milano-Bicocca, ATS, pediatri e scuola. Abbiamo scelto quattordici cose che si possono fare in casa.</p></details>
        <details><summary>In «Cominciamo noi adulti» chi segna?</summary>
          <p>Tutti, sulla propria riga. Decidono però i ragazzi, che fanno gli arbitri: segnano il cerchio se quel giorno gli adulti hanno messo via il telefono quando eravate insieme.</p></details>
        <details><summary>Abbiamo dimenticato un giorno</summary>
          <p>Lasciate il cerchio vuoto. Per superare una missione quotidiana non servono sette giorni su sette: ne bastano quattro.</p></details>
        <details><summary>Non abbiamo la stampante</summary>
          <p>Scaricate il Word e scrivete una X nelle celle. Oppure copiate la tabella su un quaderno e, a fine settimana, riaprite il file scaricato per riportare i cerchi.</p></details>
        <details><summary>La foto non viene letta</summary>
          <p>Mettete il foglio su un piano scuro, in buona luce, e inquadrate i quattro quadrati agli angoli. Se non basta, inserite il codice stampato in fondo alla pagina.</p></details>
        <details><summary>Da che età i social?</summary>
          <p>Dai 14 anni: è la nostra indicazione ed è anche l’età in cui la legge italiana permette di iscriversi da soli.</p></details>
        <details><summary>Che cosa sono i livelli?</summary>
          <p>Ogni area parte dal livello 0. Quando almeno il 70% delle sue missioni è a posto potete passare al livello successivo: arrivano una medaglia, un pezzo nuovo per la barca e altre missioni. Contano anche le cose che facevate già, che avete segnato nel questionario iniziale, ma per la medaglia serve almeno una missione fatta insieme.</p></details>
        <details><summary>Di chi sono le voci dell’assistente?</summary>
          <p>Di nessuno: sembrano bambini, ma sono voci artificiali, inventate con due programmi liberi (VoxCPM2 e Chatterbox). Nessun bambino è stato registrato. Gli audio stanno nel sito: ascoltarli non manda niente a nessun altro.</p></details>
        <button class="fine" (click)="finestra.close()">Ho capito</button>
      </div>
    </dialog>
  `,
  styles: `
    dialog { width: min(620px, 96vw); max-height: 92vh; padding: 0; border: 0; border-radius: 22px; color: #103e49; background: #fbf8ef; }
    dialog::backdrop { background: rgba(16, 62, 73, .55); }
    .interno { padding: 18px 20px 22px; font-size: 16px; line-height: 1.5; }
    header { display: flex; align-items: center; justify-content: space-between; }
    h2 { margin: 0; font: 700 26px 'Playfair Display', Georgia, serif; }
    h3 { margin: 20px 0 4px; font: 750 17px 'DM Sans', sans-serif; }
    ol { list-style: none; counter-reset: passo; padding: 0; margin: 16px 0 0; display: grid; gap: 12px; }
    li { counter-increment: passo; position: relative; padding-left: 44px; min-height: 32px; }
    li::before { content: counter(passo); position: absolute; left: 0; top: -2px; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: #086961; color: white; font-weight: 700; }
    details { border-top: 1px solid #dae7e1; }
    summary { padding: 11px 0; font-weight: 650; color: #086961; cursor: pointer; }
    details p { margin: 0 0 12px; }
    button { cursor: pointer; border: 0; font: 700 16px 'DM Sans', sans-serif; }
    .chiudi { background: #e5f5ef; color: inherit; border-radius: 50%; width: 44px; height: 44px; flex: none; }
    .fine { display: block; margin: 16px auto 0; background: #086961; color: white; border-radius: 24px; padding: 13px 26px; }
    button:focus-visible, summary:focus-visible { outline: 3px solid #9c5200; outline-offset: 2px; }
  `,
})
export class RdGuida {
  private readonly finestra = viewChild.required<ElementRef<HTMLDialogElement>>('finestra');

  apri(): void { this.finestra().nativeElement.showModal(); }

  chiudiFuori(e: MouseEvent): void {
    if (e.target === this.finestra().nativeElement) this.finestra().nativeElement.close();
  }
}
