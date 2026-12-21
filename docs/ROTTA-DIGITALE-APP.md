# Rotta Digitale · anteprima dell'app

Branch `rotta-digitale-app`, pubblicato in **/pcto/rotta-digitale-app/**. Parte da `esperimento-grafico` e implementa la
revisione «Rotta Digitale» del 28 ottobre 2026 (cartella `rotta-digitale/` del branch omonimo).

> **Anteprima, non produzione.** Soglie dei segnali, domande nuove e messaggi sono le ipotesi della revisione: vanno
> validati con pediatri e psicologi (e con il referente cyberbullismo) prima di usarli con le famiglie.

## Cosa c'è, milestone per milestone

| Milestone | Stato | Dove |
|---|---|---|
| M0 · correzioni al database | Verifica e correzioni applicate alla copia del foglio; originale invariato | `angular-app/scripts/verifica-foglio.mjs`, report in `docs/verifica-foglio.md`, `applicaCore()` in `data.service.ts` |
| M1 · dotazioni di bordo | Blocco viola con lucchetto nei risultati e pagina viola nel PDF; pagina dedicata con «Oltre le Raccomandazioni» | `/rotta/dotazioni`, `test-risultati` |
| M2 · pilota | Schermata «Serve un pilota» (arancione; fascia di emergenza rossa), check dei genitori con 8 domande-segnale, parole-segnale nella ricerca, link «Serve aiuto adesso?» in ogni pagina, contatti locali | `/rotta/pilota`, `/rotta/check`, `rotta/core.ts` |
| M3 · rotta dei ragazzi e confronto | Primaria e medie, «preferisco non rispondere», messaggio al ragazzo sui segnali immediati, mappa condivisa solo se lui sceglie (codice + QR) | `/rotta/ragazzi`, `/rotta/confronto` |
| M4 · stato di famiglia, carta nautica, diario | `localStorage` + QR con soli codici; rotte di 4 settimane, 3-4 regole, ognuno la propria riga; controllo di salpata; punto nave senza percentuali; consiglio di bordo con una sola cosa da cambiare, carta Barile, capitano della settimana dal livello 3; regola dei tre consigli | `/rotta/carta`, `/rotta/diario`, `/rotta/punto-nave` |
| M5 · lettura della foto | Senza OpenCV: quattro marcatori → omografia → luminanza dei cerchi; QR letto raddrizzando la sua zona (jsQR, caricato solo qui); sempre seguito da «Ho letto così» correggibile | `rotta/omr.ts`, `rotta/diario-layout.ts` |
| M6 · traversata | Canvas deterministico guidato dai dati della settimana; premio dell'equipaggio; barca del pilota e faro arancione; striscia viola sullo scafo | `/rotta/traversata` |
| M7 · scatola | Kit stampabile e fotocopiabile: Bussola di bordo, carte fronte/retro (Dotazione, Risorsa, competenza), plancia, diario da compilare a mano | `/rotta/stampe`, `rotta/stampe.ts` |

Terminologia: «regole digitali di famiglia» e «carta nautica di famiglia» nelle pagine nuove e nei risultati; i cinque
passi della home sono diventati i cinque porti (preoccupazioni, scogli, check, carta nautica, stampa e diario).

## Il foglio core

`angular-app/public/rotta-core.json` è il «secondo endpoint fisso» della revisione: viene pubblicato con il sito e
fuso con il foglio della comunità. Contiene ciò che una comunità non deve poter togliere: le otto Raccomandazioni con
i nomi dei PDF, dotazioni, segnali, contatti nazionali, domande nuove, rotta dei ragazzi. Contiene anche le
**proposte** da validare con i docenti:

- regola → raccomandazione per tutte le 36 regole (le 6 su «Monitoraggio nel tempo» incluse);
- correzioni test → regola per le domande 11, 12, 15 e 16;
- riformulazioni: «Accesso concordato agli account», «Report guardato insieme»; la geolocalizzazione esce dalle proposte;
- sei regole nuove per le dotazioni e quattro carte di competenza (Racc. 6).

## Catalogo separato dell’anteprima

Il progetto Apps Script in `apps-script/` legge la copia «database - Rotta Digitale» tramite la proprietà
`ID_DATABASE`. La configurazione personale di clasp non fa parte del repository. La web app espone solo
un GET pubblico con campi di catalogo predefiniti: non inserire nel foglio informazioni su singole famiglie.
Non sono previste scritture dall’app. Nessuna dipendenza dal precedente endpoint, neppure in caso di errore.

- Le sei schede iniziali alimentano il catalogo; la copia contiene le correzioni M0 alle raccomandazioni,
  agli abbinamenti e alle domande 11, 12, 15 e 16. I campi mancanti nelle attività sono da completare.
- `SEGNALI` e `test_ragazzi` sono copie di lavoro per la revisione. L’API le espone, ma la logica e le
  domande mostrate restano quelle del core versionato. Prima di recepire modifiche occorre validarle.
- `CONTATTI`: inserire soltanto recapiti di servizio. Un recapito locale compare nel pilota se il tipo è
  `pediatra`, `scuola` o `consultorio`, l’ambito è `locale` e la colonna H è `SI`. Le voci nazionali
  dell’interfaccia rimangono nel core. I contatti aggiunti da una famiglia non sono caricati sul foglio.

## Scelte da confermare

- La domanda 33 (accetta sconosciuti) è trattata come segnale **debole**: da sola non apre la chiamata immediata,
  mentre la richiesta di foto, segreti o soldi sì. Nella revisione la riga «Privacy / contatti» è tutta immediata.
- Dopo il pilota la famiglia può comunque vedere le regole, con la nota ben visibile (scelta clinica aperta).
- Il mare per riga: calmo da 3/4 dei cerchi pieni, mosso da poco meno della metà, agitato sotto. Le soglie non sono
  mai mostrate.
- Lo stato di famiglia tiene solo le aree (non le risposte) dei segnali cumulativi, per la regola dei tre consigli.
  «Cancella i dati di questo dispositivo» è nella pagina /rotta.

## Limiti noti

- GitHub Pages serve un solo `404.html` per tutto il sito: ricaricare una pagina interna di questa anteprima (per
  esempio `/pcto/rotta-digitale-app/rotta/diario`) apre il sito principale. La navigazione dall'interno funziona.
- La lettura della foto è stata provata su foto simulate (prospettiva, ombre, rumore, 1000-1700 px): da provare con
  foto vere, penne chiare e fogli piegati.
- Il gioco fisico (scatola, pedine, tessere) è fornito solo come kit stampabile.

## Comandi

```bash
cd angular-app
npm run test:rotta        # 13 test del motore: segnali, codici, mare, omografia, marcatori
npm run verifica-foglio   # report M0 sul foglio Google
npx ng build --base-href /pcto/rotta-digitale-app/
```
