# TODO · Rotta Digitale (versione usabile)

Anteprima: https://comunita-educante-digitale.github.io/pcto/rotta-digitale-usabile/
Versione di partenza: https://comunita-educante-digitale.github.io/pcto/rotta-digitale-semplice/
I fogli della versione semplice si leggono qui. Il contrario di solito no: dal codice RS9 il foglio
contiene anche la classe dei ragazzi, che la versione semplice non conosce.

## Da fare

- [ ] **Assistente (bozza)**: farlo provare a un paio di famiglie e rivedere i testi in
  `angular-app/src/app/rotta/consigliere.ts` (disegni in `mascotte.ts`).
- [ ] Se si cambia una frase dell’assistente va registrata di nuovo (`angular-app/scripts/voci`): finché manca, «Ascolta» non compare.
- [ ] **Primaria e medie**: rivedere con la scuola la prima proposta di regole diverse (`perClasse` in
  `angular-app/src/app/rotta/missioni.ts`, 10 missioni; dotazioni D1-D4 in `rotta-core.json`) e decidere se
  alcune missioni vanno tolte alla primaria e se cambiare i giorni richiesti.
- [ ] **Far validare le domande per gli adulti** a un pediatra o a uno psicologo: domande, sottodomande,
  regola del consiglio e messaggi sono in `angular-app/public/rotta-core.json` (`domande_segnale`, `segnali`,
  `approfondimenti_adulti`); l’abbinamento alle aree in `angular-app/src/app/rotta/abitudini.ts`.
  Sono ipotesi, non uno strumento clinico.
- [ ] **Questionario iniziale**: far rivedere alla scuola e al pediatra le quattordici voci e l’ordine dei consigli
  (`essenziali`, `primaDaSistemare`, `primaOgniGiorno` in `angular-app/src/app/rotta/abitudini.ts`). Resta fuori il
  punto 8 (collaborazione tra scuola e pediatri), che non dipende dalla famiglia.
- [ ] **Testi delle 89 missioni**: cosa si fa e quando si segna il cerchio (`angular-app/src/app/rotta/spiegazioni.ts`).
- [ ] Rileggere le 84 frasi di «Cosa fate già?» (`angular-app/src/app/rotta/abitudini.ts`).
- [ ] **Provare il foglio con una famiglia vera**: stampa, penna, foto con il telefono.
- [ ] **Termini della ricerca**: le categorie dei risultati usano parole cliniche («dipendenza dai
  dispositivi»). Vengono dal database: da rivedere con la scuola.
- [ ] Se questa versione sostituisce la semplice, cambiare l’indirizzo stampato sui fogli in
  `angular-app/src/app/rotta/stampe.ts`.

## Fatto

- [x] Quello che la famiglia fa già ha un riquadro a parte con il pollice e «Prova comunque questa missione»; la spunta
  verde indica solo le missioni scelte. Se una di queste non riesce, torna tra le proposte.
- [x] Dopo il questionario si va subito alle aree, con il consiglio in alto; la spiegazione si apre con «Vedi perché».
- [x] Questionario di quattordici voci (aggiunte compiti e creatività) e testi corretti dove due missioni si ripetevano.
- [x] Il questionario iniziale fa avanzare le aree: quello che la famiglia fa già conta per il livello (parte chiara della
  barra), non si propone e non si richiede. Per la medaglia serve almeno una missione fatta insieme.
- [x] Questionario iniziale dopo gli avatar: quattordici cose importanti dalle Raccomandazioni di Milano, e un consiglio su
  una o due missioni con cui cominciare. Le domande per gli adulti restano dopo la scelta delle aree.
- [x] Ogni missione dice cosa si fa e quando si segna il cerchio, sullo schermo e sul foglio. Se non riesce, si rilegge
  cosa voleva dire e come riprovarci. Le missioni settimanali ora si possono fare ogni giorno.
- [x] «Cominciamo noi adulti»: i ragazzi fanno gli arbitri e il loro avatar non ci rimette se gli adulti non ce la fanno.
- [x] Si parte con un genitore e un figlio; ognuno si può rinominare, aggiungere o togliere. I nomi stanno solo sul foglio e nel QR (formato RSA).
- [x] Assistente acceso all’apertura; animale e acceso/spento restano nel QR (parte alta del campo dei regali).
- [x] Pulsante «Ascolta»: 43 frasi per animale, tutte voci di bambini inventate, scelte dai provini (Coco, Tina e Nino con VoxCPM2, Otto con Chatterbox; licenze libere); niente voce del browser.
- [x] Bozza dell’assistente: pappagallo, tartaruga, scimmietta o polpo indicano una cosa alla volta. Si accende e si
  spegne dall’intestazione; tace nella pagina del consiglio (pediatra, scuola, Polizia Postale).
- [x] Classe scelta per ogni ragazzo insieme all’equipaggio e salvata nel QR (RS9); tolta la schermata «Classe».
- [x] Regole di partenza e testi di 10 missioni diversi per primaria e medie; con figli in entrambe si vedono tutti e due.
- [x] Deciso: social dai 14 anni («Da sapere» e guida «Come funziona»).
- [x] Domanda su chi partecipa alle offese online: un like da solo si affronta in casa, il resto anche con la scuola.
- [x] Verifica con le tre cartelle Drive della Comunità (8 categorie, 3 modelli, 25 attività): segnali e tempi
  allineati alle schede, «Da sapere» nelle missioni, link «Perché funziona», attività filtrate per età.
- [x] Sottodomande per gli adulti (altri segnali, da quanto, quanto spesso, conseguenze) da cui nasce il
  consiglio di parlarne con il pediatra, con un promemoria senza nomi da stampare a parte.
- [x] «Cosa fate già?» dopo la scelta delle aree: le abitudini segnate non si propongono e restano nel QR.
- [x] Una o due domande sentinella per area, solo per gli adulti: le risposte non vanno sul foglio né nel QR.
- [x] Revisione di usabilità (10 euristiche di Nielsen): Indietro del telefono, pagina di aiuto senza
  perdite, avviso prima di chiudere, passi, guida «Come funziona», messaggi d’errore, «Tutti i giorni».
- [x] Medaglia 🏅 e invito a riprovare ☠️ sulle aree della schermata iniziale.
- [x] Missioni una tantum: un solo cerchio, con un responsabile («Lo faccio io»).
- [x] Missioni che ne generano altre (stazione di ricarica → controllo di ogni giorno).
- [x] Livelli per area (0-3): si sale con almeno il 70% delle missioni del livello.
- [x] Medaglia diversa per ogni area; la barca riceve un pezzo nuovo a ogni passaggio di livello.
- [x] Avatar dell'equipaggio: migliora con gli impegni rispettati, ha le occhiaie se si è dormito poco.
- [x] Spiegazione delle missioni non superate; decidono i ragazzi, non gli adulti.
