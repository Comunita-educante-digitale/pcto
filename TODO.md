# TODO · Rotta Digitale (versione usabile)

Anteprima: https://comunita-educante-digitale.github.io/pcto/rotta-digitale-usabile/
Versione di partenza: https://comunita-educante-digitale.github.io/pcto/rotta-digitale-semplice/
I fogli della versione semplice si leggono qui. Il contrario vale solo se non sono state segnate
abitudini in «Cosa fate già?» (codice RS7); con le abitudini il codice è RS8.

## Da fare

- [ ] **Età e social**: le schede danno riferimenti diversi (Tisseron 11-12 anni accompagnati, legge 14, SIP
  smartphone dai 13 e social il più tardi possibile). Nell’app ci sono legge e SIP: la scuola confermi.
- [ ] Decidere se chiedere anche dei ragazzi che partecipano alle offese online: oggi si chiede solo di chi le subisce.
- [ ] **Far validare le domande per gli adulti** a un pediatra o a uno psicologo: domande, sottodomande,
  regola del consiglio e messaggi sono in `angular-app/public/rotta-core.json` (`domande_segnale`, `segnali`,
  `approfondimenti_adulti`); l’abbinamento alle aree in `angular-app/src/app/rotta/abitudini.ts`.
  Sono ipotesi, non uno strumento clinico.
- [ ] Rileggere le 79 frasi di «Cosa fate già?» (`angular-app/src/app/rotta/abitudini.ts`).
- [ ] **Rivedere i testi delle 45 missioni nuove** (livelli 1 e 2, missioni generate): sono bozze da far
  leggere alla scuola. Si trovano in `angular-app/src/app/rotta/missioni.ts`.
- [ ] **Provare il foglio con una famiglia vera**: stampa, penna, foto con il telefono.
- [ ] **Termini della ricerca**: le categorie dei risultati usano parole cliniche («dipendenza dai
  dispositivi»). Vengono dal database: da rivedere con la scuola.
- [ ] Se questa versione sostituisce la semplice, cambiare l’indirizzo stampato sui fogli in
  `angular-app/src/app/rotta/stampe.ts`.

## Fatto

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
