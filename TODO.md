# TODO · Rotta Digitale (versione usabile)

Anteprima: https://comunita-educante-digitale.github.io/pcto/rotta-digitale-usabile/
Versione di partenza: https://comunita-educante-digitale.github.io/pcto/rotta-digitale-semplice/
I fogli stampati da una versione si leggono anche nell’altra.

## Da fare

- [ ] **Rivedere i testi delle 45 missioni nuove** (livelli 1 e 2, missioni generate): sono bozze da far
  leggere alla scuola. Si trovano in `angular-app/src/app/rotta/missioni.ts`.
- [ ] **Provare il foglio con una famiglia vera**: stampa, penna, foto con il telefono.
- [ ] **Termini della ricerca**: le categorie dei risultati usano parole cliniche («dipendenza dai
  dispositivi»). Vengono dal database: da rivedere con la scuola.
- [ ] Se questa versione sostituisce la semplice, cambiare l’indirizzo stampato sui fogli in
  `angular-app/src/app/rotta/stampe.ts`.

## Fatto

- [x] Revisione di usabilità (10 euristiche di Nielsen): Indietro del telefono, pagina di aiuto senza
  perdite, avviso prima di chiudere, passi, guida «Come funziona», messaggi d’errore, «Tutti i giorni».
- [x] Medaglia 🏅 e invito a riprovare ☠️ sulle aree della schermata iniziale.
- [x] Missioni una tantum: un solo cerchio, con un responsabile («Lo faccio io»).
- [x] Missioni che ne generano altre (stazione di ricarica → controllo di ogni giorno).
- [x] Livelli per area (0-3): si sale con almeno il 70% delle missioni del livello.
- [x] Medaglia diversa per ogni area; la barca riceve un pezzo nuovo a ogni passaggio di livello.
- [x] Avatar dell'equipaggio: migliora con gli impegni rispettati, ha le occhiaie se si è dormito poco.
- [x] Spiegazione delle missioni non superate; decidono i ragazzi, non gli adulti.
