---
title: "Rotta Digitale – revisione del progetto"
subtitle: "Comunità Educante Digitale · app «Educazione Digitale Familiare»"
author: "Revisione preparata con Claude (Anthropic) per Fabio Malizia, IIS Galvani · Milano"
date: "28 ottobre 2026 · bozza di lavoro"
lang: it-IT
---

# Come leggere questo documento

Questo documento contiene la **parte A** della revisione (giudizio d'insieme, undici punti, prossimi passi). La **parte B** (mockup e schemi) è nel file *rotta-digitale-mockup.pdf* (21 pagine A4) e nella pagina *rotta-digitale-mockup.html*, contenuti nella stessa cartella. Le soglie dei segnali e i messaggi di aiuto sono ipotesi da validare con pediatri e psicologi prima dello sviluppo.

Cosa è stato esaminato: le slide «Educazione Digitale Familiare», il PDF «Rotta Digitale – proposta v2», il database (foglio per foglio), il codice dei rami `main` ed `esperimento-grafico` del repository pubblico, gli otto PDF delle Raccomandazioni di Milano linkati dal foglio RACCOMANDAZIONI, la scheda «Dipendenza v4» e un documento di approccio teorico. Non è stato possibile elencare il contenuto delle cartelle Drive (riassunti riunioni, presentazione, versioni precedenti, struttura delle schede, modelli v2): sono state usate solo attraverso i file linkati dal database.

# Giudizio d'insieme

La Rotta Digitale è una buona metafora e un'ottima scusa per far tornare le famiglie sull'app, ma oggi poggia su un database che va corretto prima di costruirci sopra: i nomi delle Raccomandazioni nel foglio non sono quelli del documento del Comune, alcune regole si giustificano con una raccomandazione che non esiste, e l'età delle attività manca in 93 righe su 108. I due estremi non sono un dettaglio da aggiungere alla fine: cambiano il modello dati, la schermata dei risultati, il PDF e il gioco, e sono le uniche cose che il CREMIT chiederà di vedere. La proposta di Nicola regge se si tolgono tre cose: la «segnalazione» come punto d'arrivo, il diario che traccia tutte le regole per sempre, e il lessico del patto. Il resto (due rotte, diario di carta, carte, barchetta, scatola) è fattibile con studenti di 4ª/5ª, a patto di mettere la lettura della foto in fondo alla lista e non in cima.

# Parte A – Revisione

## 1. I due estremi nella metafora e nel gioco

**Dotazioni di sicurezza: l'idea funziona, ed è migliore di quanto sembri.** In Italia «dotazioni di sicurezza obbligatorie» è il termine di legge per le barche, e sono graduate per distanza dalla costa: entro 300 m, entro 6 miglia, oltre. È esattamente la gradazione che serve per età (primaria / medie / superiori). Nessuno le «gioca»: si controllano prima di salpare. Tre accorgimenti: non chiamarle mai «obbligatorie» nei testi per le famiglie (il nome è già la spiegazione: «valgono per tutte le barche»); ogni dotazione porta sul retro il **perché** con il link alla Raccomandazione, altrimenti sembra un divieto dell'app; nel gioco compaiono solo come **controllo di salpata** al punto nave (c'è tutto a bordo?), mai come punteggio.

**Guardia costiera: funziona solo per l'emergenza.** Per il caso tipico (segnali che si accumulano, mare agitato per settimane) evoca naufragio e autorità, e molte famiglie temono proprio «la segnalazione ai servizi». Proposta: **il pilota del porto**. Quando l'ingresso è difficile, anche il capitano più esperto prende a bordo un pilota che conosce quelle acque; il capitano resta al timone, nessuno viene salvato, è quello che fanno tutte le navi. Due livelli, quindi: **«Serve un pilota»** (pediatra, psicologo, scuola) e **«Chiamata immediata»** (112, 114, Polizia Postale) riservata ai segnali di pericolo. Nel gioco: il faro lampeggia arancione e una barca del pilota si affianca; la traversata non si interrompe, ma l'app smette di proporre regole.

**Un punto in cui la revisione si discosta dalla slide.** «L'app non propone le regole standard» è giusto come principio, ma lasciare una famiglia in difficoltà senza niente di concreto è un'esperienza di abbandono. Proposta: la schermata del pilota viene **prima** e spiega che le regole da sole non bastano; poi la famiglia può comunque arrivare alle regole, con la nota ben visibile. Va deciso con i clinici: è una scelta clinica, non di interfaccia.

## 2. Le regole obbligatorie

**Verifica sulle Raccomandazioni.** Le quattro regole della slide sono corrette ma vengono da tre punti, non quattro: il punto 8 (Collaborazione tra mondo educativo, sanitario e sociale) non è una regola per le famiglie, è il fondamento dell'estremo 2 (parla di «precoce riconoscimento di eventuali disturbi» da parte di pediatri e medici di medicina generale). Manca invece il **punto 2** (Autonomia digitale crescente): «sconsigliato concedere completa autonomia nella navigazione sia durante l'infanzia che durante la pre-adolescenza», con filtri e limiti di tempo. È la versione comportamentale del «niente smartphone» e va nelle dotazioni.

Il problema più grosso non è la slide: è il foglio RACCOMANDAZIONI. Le otto righe hanno nomi che non coincidono con i PDF a cui puntano:

| Nel foglio | Il PDF linkato dice |
|---|---|
| Consapevolezza degli adulti | 1. Consapevolezza degli adulti (corretto) |
| Gradualità e proporzionalità | 2. Autonomia digitale crescente e fase specifica |
| Prevenzione e salute psico-fisica | 3. Osservanza delle indicazioni delle fonti istituzionali già esistenti |
| Ruolo educativo della scuola | 4. Smartphone e altri dispositivi personali connessi |
| Coinvolgimento dei minori | 5. Il mondo fisico è irrinunciabile |
| Etica e responsabilità delle aziende | 6. Sviluppare le competenze digitali |
| Alleanza educativa (Patto) | 7. Compiti a casa su Internet |
| Monitoraggio nel tempo | 8. Collaborazione tra mondo educativo, sanitario e sociale |

Conseguenze: l'app mostra alle famiglie «Raccomandazione: Ruolo educativo della scuola» con un link che apre il testo sullo smartphone; le regole PASSWORD CONDIVISE, REPORT SETTIMANALE, NO APP SENZA APPROVAZIONE, GEOLOCALIZZAZIONE ATTIVA, NO APPLICAZIONI SBLOCCATE e PULIZIA MENSILE sono giustificate con «Monitoraggio nel tempo», una raccomandazione che non esiste (l'ottava parla di reti tra professionisti, non di controllo dei figli). Va corretto prima dell'incontro col CREMIT.

**Le dotazioni declinate per età e rese verificabili nel diario.** Due tipi: le dotazioni-azione (si segnano ogni giorno) e le dotazioni-stato (si verificano una volta a settimana nel controllo di salpata).

| Dotazione (fonte) | 4ª-5ª primaria | 1ª-3ª media | Nel diario | Regole e attività già nel DB |
|---|---|---|---|---|
| Internet accompagnato, niente smartphone con internet libero (Racc. 4, 2) | Internet solo in spazi comuni e con un adulto vicino; nessun telefono personale | Per essere raggiungibili un telefono senza navigazione libera; filtri attivi; contratto intestato al minore (filtro AGCOM); computer in spazi comuni | Stato, settimanale: «filtri attivi», «internet in spazi comuni» | FILTRI TECNICI ATTIVI, NIENTE DEVICE IN CAMERA, NO APPLICAZIONI SBLOCCATE; attività Parental control, Mappa degli spazi digitali, Stazione di ricarica comune. Mancano: «telefono senza navigazione libera», «contratto intestato al minore» |
| Età minime rispettate (Racc. 3) | Nessun account social; giochi e video per età (PEGI) | Social non prima dei 14 anni (D.Lgs. 101/2018); PEGI; acquisti autorizzati | Stato, settimanale: «nessun nuovo social o gioco fuori età» | SOLO CONTENUTI ADATTI ALL'ETÀ, ACQUISTI IN-APP, NO PROFILI PUBBLICI. Manca «niente social prima dei 14 anni» |
| Sonno e tempo-schermo secondo i pediatri (Racc. 3, 5) | Schermi spenti un'ora prima di dormire, mai in camera di notte, visione condivisa; 9-11 ore di sonno | Idem; tempo ricreativo entro il limite concordato (le linee guida internazionali indicano al massimo 2 ore al giorno per i 5-17 anni: numero da confermare con i pediatri) | Azione, giornaliera: «schermi spenti un'ora prima», «nessun dispositivo in camera» | SPEGNIMENTO SERALE, SVEGLIA TRADIZIONALE, NIENTE DEVICE IN CAMERA, LIMITI ORARI, PAUSA OCCHI, TEMPO PER I PASSATEMPI, CO-VIEWING |
| Gli adulti rispettano la privacy dei figli (Racc. 1 vi, 3) | Niente foto o informazioni del figlio online senza chiedergli; il controllo si dichiara | Idem; nessuna lettura di messaggi di nascosto; accesso agli account concordato e noto al figlio | Stato, settimanale, riga dei genitori: «nessuna sua foto pubblicata senza chiedere» | NIENTE SCREENSHOT SENZA PERMESSO (da estendere ai genitori), ESEMPIO GENITORIALE. Mancano del tutto le regole sul comportamento online degli adulti |

Le dotazioni valgono anche per i genitori dove ha senso (sonno e camera sì, età minime no).

**La posizione sullo smartphone alle superiori.** Va tenuta fuori dalle dotazioni, per tre ragioni: le Raccomandazioni si fermano esplicitamente alla secondaria di I grado; dai 14 anni la legge permette gli account e il principio dell'autonomia crescente (Racc. 2, e il timone della proposta) va nella direzione opposta a una regola che tratta un quindicenne come un decenne; l'app è pensata per la 4ª primaria-3ª media, quindi è fuori perimetro. Il modo pulito di presentarla: un riquadro separato «Oltre le Raccomandazioni: una proposta della comunità», riformulata da «proprietà» a «comodato» (il telefono resta della famiglia e le regole di famiglia valgono finché si vive insieme). Attenzione a una tensione pratica: la Racc. 3 chiede di intestare il contratto telefonico al minore per attivare il filtro AGCOM, quindi «il telefono è dei genitori» va detto del dispositivo, non della SIM. Nel gioco può diventare una carta di conversazione del livello Capitano: «Di chi è il telefono?».

## 3. I casi problematici (bozza da validare con i clinici)

Due famiglie di segnali, mai un punteggio di rischio:

- **Segnale immediato**: una sola risposta apre la schermata del pilota. Sono eventi, non pattern, e su questi c'è consenso clinico e normativo.
- **Segnale cumulativo**: più risposte nella stessa area sopra una soglia. Qui le soglie sono ipotesi.
- Nel diario conta la **persistenza**, e solo se nell'area c'è già almeno un segnale cumulativo: il mare agitato da solo è un problema di regole, non un caso clinico.

Oggi il test non ha quasi niente di tutto questo: nessuna domanda chiede se il figlio **subisce** cyberbullismo (la 12 chiede se sa cosa fare se vi assiste), niente su adescamento, contenuti traumatici, autolesionismo, sonno. Le uniche risposte-segnale esistenti sono la 23 (rabbia e stress quando deve spegnere), la 31 (preferisce giocare online da solo) e la 33 (accetta sconosciuti). Servono otto domande nuove, da segnare con una colonna `segnale` nel foglio.

| Area | Segnali (genitori / ragazzi / diario) | Soglia proposta | Evidenze |
|---|---|---|---|
| Dipendenza / uso problematico | Rabbia forte quando deve smettere (Q23); tentativi falliti di ridurre; ha smesso di fare cose che gli piacevano; uso notturno con perdita di sonno; mente o nasconde l'uso; calo scolastico collegato. Ragazzi: «hai provato a usarlo meno senza riuscirci?» | 3 o più su 6 → pilota | I sei segnali sono quelli della scheda «Dipendenza v4» e ricalcano i criteri ICD-11 del gaming disorder; per smartphone e social si parla di «uso problematico», non di dipendenza. Esiste uno strumento parent-report validato, il PMUM di Domoff (2019): valutare se adottarne gli item (da verificare se esiste una validazione italiana). La soglia 3/6 è ipotesi |
| Cyberbullismo | Insulti ripetuti, minacce, esclusione, foto diffuse senza permesso (subite); ragazzi: «qualcuno ti ha fatto stare male online più volte?» | Immediato | La vittimizzazione è associata a depressione e ideazione suicidaria (meta-analisi John et al., 2018); la L. 71/2017 dà procedure a scuola e famiglia |
| Isolamento | Da oltre un mese evita amici e uscite anche se invitato; inverte giorno e notte; Q31 | 2 o più segnali per oltre un mese → pilota | Ritiro più durata è il criterio clinico (per lo hikikomori la letteratura usa 6 mesi; un mese è una soglia prudenziale, ipotesi) |
| Privacy / contatti | Qualcuno conosciuto online chiede foto, segreti, soldi; ricatto (sextortion); Q33 | Immediato (livello chiamata: Polizia Postale, 114) | Consenso di polizia e tutela minori; non è una soglia, è un reato |
| Contenuti | Esposizione ripetuta a contenuti che turbano (violenza estrema, pornografia, autolesionismo) senza riuscire a parlarne; figli sotto i 10 anni con accesso libero | Immediato se turbamento; altrimenti dotazione mancante | Evidenze di associazione, non causali; i contenuti pro-autolesionismo e pro-DCA sono trattati come rischio grave da tutte le linee guida |
| Salute mentale | Dice o scrive di volersi fare del male o di non valere niente; cambi d'umore improvvisi e forti con sonno e ritiro | Immediato | L'app non deve fare screening della depressione (niente questionari clinici): deve indirizzare. Ai bambini di primaria non si fanno domande dirette su questo; alle medie una sola, con «preferisco non rispondere» |
| Salute fisica | Meno di 8 ore di sonno per settimane a causa degli schermi; mal di testa e occhi frequenti | 2 o più → pediatra | Schermi in camera e uso serale riducono il sonno in modo robusto (meta-analisi Carter et al., 2016); 9-11 ore raccomandate per i 6-13 anni |
| Impatto cognitivo / scuola | La scuola segnala un crollo; non studia senza telefono | 2 o più → scuola, non clinico | Evidenze deboli e contestate (effetti piccoli in Orben e Przybylski, 2019, citati nella scheda Dipendenza): va trattato come conversazione con i docenti |

Un terzo punto d'ingresso che oggi non viene usato: la **preoccupazione scritta**. Il motore di ricerca ha già i sinonimi per autolesionismo, sexting, sconosciuti e adulti, ricatto; basta una lista di parole-segnale che, se compaiono nella frase del genitore, apre il pilota prima del test (parte B, tavola 1.2).

Messaggi: devono dire cosa succede (serve un aiuto in più), cosa non è (un giudizio), cosa l'app ha notato (con le parole della famiglia, mai «punteggio di rischio»), cosa non succede ai dati (niente esce). I testi sono nelle tavole 1.3.3 e 1.3.10 della parte B.

## 4. Il percorso di richiesta di aiuto

**Dove si attiva**: alla preoccupazione scritta, al check dei genitori, nella rotta dei ragazzi, al consiglio di bordo; e sempre da un link «Serve aiuto adesso?» in ogni schermata, perché chi ha bisogno di aiuto non deve prima fare un test. **Cosa vede**: una schermata arancione, non rossa, con tre blocchi: i segnali notati; con chi parlarne (pediatra di famiglia come primo passo, scuola con sportello d'ascolto e referente cyberbullismo, consultorio / psicologo / neuropsichiatria infantile tramite pediatra); a parte, la fascia di emergenza (112; 114 Emergenza Infanzia, 24 ore e gratuito; 19696 Telefono Azzurro per i ragazzi; Polizia Postale, commissariatodips.it). I contatti locali vengono da un foglio CONTATTI che ogni scuola compila; le linee nazionali sono fisse.

**Dati**: oggi l'app non ha backend, non ha account e tiene tutto in `localStorage` e nei parametri dell'URL. Va tenuta così: è l'argomento più forte del progetto. Un segnale su un minore è un dato che rivela lo stato di salute (art. 9 GDPR): se mai venisse mandato a un server o alla scuola, servirebbero base giuridica, informativa, DPIA (monitoraggio sistematico di soggetti vulnerabili) e un titolare. Quindi: **nessuna segnalazione automatica a nessuno**, nemmeno alla scuola; è la famiglia a chiamare. Il «chi riceve le segnalazioni» del PDF va riscritto così: nessuno riceve niente dall'app; la scuola mette a disposizione contatti e persone. La foto del diario resta nel browser e non viene salvata. Se un giorno si vorranno statistiche di comunità: aggregate, anonime, opt-in, mai testo libero, e con la scuola come titolare.

**Tutela dei minori nella rotta dei ragazzi**: le risposte sono del ragazzo e lo si dice prima; un segnale immediato apre a lui un messaggio («non è colpa tua, parlane con un adulto di cui ti fidi, 19696») e non lo «denuncia» ai genitori; il segnale arriva alla famiglia solo se il ragazzo mostra la sua mappa. Una funzione piccola e preziosa: «ti aiutiamo a trovare le parole per dirlo».

**Versione offline**: nessuno vede i dati, quindi la rete di protezione è umana e di carta: il foglio Bussola di bordo con i segnali e i contatti della scuola già scritti; la regola dei tre consigli di bordo; l'incontro a scuola come momento in cui qualcuno può accorgersi. Il gruppo divulgativo è fatto di minorenni: serve un protocollo scritto (se un ragazzo o un genitore racconta qualcosa di grave in aula, non si gestisce lì: si avvisa il docente presente, che attiva referente e dirigente; nessuno promette segreti).

## 5. Coerenza pedagogica

La metafora regge dai 9 ai 12 anni senza sforzo; a 13-14 «la barchetta» rischia di suonare infantile. La soluzione non è cambiare metafora ma registro: per le medie meno barchetta e più carta nautica, rotta, punto nave (lessico che l'esperimento grafico usa già con i «porti»). Scogli fissi e mare che cambia è una scelta pedagogicamente giusta: il rischio non si demonizza, si impara a passarci accanto.

**I genitori nel diario**: punto di forza se, e solo se, ognuno segna la propria riga. La Racc. 1 chiede esplicitamente agli adulti di guardare il proprio tempo-schermo; un figlio che vede i genitori tenere la stessa regola è il miglior argomento del progetto. Diventa un rischio di rifiuto se il figlio compila la riga dei genitori, o se compaiono percentuali e confronti. Quindi: auto-compilazione, nessun punteggio individuale, solo il mare della famiglia.

**Controllo o educazione**: la proposta in sé è media-educativa (parla di competenza, dialogo, esperienza condivisa, pratica senza schermi); a scivolare verso la sorveglianza sono alcune regole **già nel database**: PASSWORD CONDIVISE, REPORT SETTIMANALE, GEOLOCALIZZAZIONE ATTIVA, «Controllo degli accessi». Le Raccomandazioni chiedono supervisione (Racc. 2) e insieme rispetto della privacy dei minori (Racc. 1, 3): la quadra è «il controllo si dichiara, non si nasconde» e si allenta con l'età. Riformulare le password come accesso concordato e noto al figlio, togliere la geolocalizzazione dalle regole proposte (al massimo opzione dichiarata e temporanea), fare del report settimanale un'attività da fare insieme. Un'assenza che il CREMIT noterà: la Racc. 6 (competenze digitali: creare, confrontare fonti, produrre) è quasi assente dalle 36 regole, tutte sul limitare; VERIFICA DELLE NOTIZIE e CONDIVISIONE DELLE PASSIONI sono le uniche due. Vanno aggiunte carte Risorsa «di competenza» (produrre, creare, insegnare qualcosa ai genitori). La rotta dei ragazzi, se privata di default, è partecipazione nel senso dell'art. 12 della Convenzione ONU sui diritti dell'infanzia e del Commento generale n. 25 sull'ambiente digitale: da usare come argomento.

## 6. Continuità con l'esistente

Quanto si costruisce sopra: molto. I cinque passi diventano i cinque porti della rotta dei genitori senza toccare la logica; le otto categorie sono gli scogli; il motore delle parole chiave resta l'ingresso; le regole sono le carte; le attività il retro; il generatore PDF (jsPDF) si estende. Il codice è pulito e già tollerante ai nomi di colonna (gestisce persino il refuso `categotia` del foglio).

Cosa va rifatto o aggiunto: uno **stato di famiglia** (oggi le regole viaggiano nei parametri dell'URL: senza uno stato non esistono settimane, punto nave, timone); i moduli nuovi (rotta ragazzi, confronto mappe, diario stampabile, inserimento manuale, lettura foto, traversata); la schermata risultati con i due blocchi; il PDF a tre fogli. Proposta per lo stato: `localStorage` più il QR sul diario, che contiene codici (id famiglia casuale, settimana, regole per riga, stato precedente): la carta è la memoria, e il dispositivo non conta.

**Modifiche al database, per priorità**:

1. **P0, correzioni**: nomi e descrizioni delle otto Raccomandazioni; rimappare la colonna raccomandazione di tutte le regole; errori test→regola (la 15, «profilo privato», attiva REVISIONE PRIVACY invece di NO PROFILI PUBBLICI; la 16, «controlli con chi interagisce», attiva NO PROFILI PUBBLICI; la 11 e la 12 attivano regole poco pertinenti); età, durata e frequenza mancanti in 93 attività; le colonne attività1-3 di `regole` sono vuote (il legame vive in ATTIVITA.regola: va bene, ma va dichiarato).
2. **P1, `regole`**: colonne `id` stabile, `livello` (dotazione / scelta), `fonte` (numero della Raccomandazione), `fascia` (primaria / media / entrambe), `vale_per` (figlio / genitori / tutti), `verifica` (giornaliera / settimanale / stato), `risorsa` (nome nautico), `icona`; più le 5-6 regole mancanti elencate al punto 2.
3. **P1, nuovo foglio `SEGNALI`**: id, area, fonte (preoccupazione / test_genitori / test_ragazzi / diario), condizione, tipo (immediato / cumulativo / persistenza), soglia, livello (pilota / chiamata), messaggio_famiglia, messaggio_ragazzo, validato_da, versione. E `CONTATTI`: tipo, nome, telefono, link, orari, note, compilato da ogni comunità.
4. **P1, `test_iniziale`**: colonne `segnale_id` e `area_segnale`; otto domande nuove. Nuovo foglio `test_ragazzi` con `fascia`, `opzioni`, `scoglio`, `segnale_id`.
5. **P2**: `RISORSE_PREMI` (carte, premi, livelli del timone) e un campo `scoglio` in CATEGORIE.

**Cosa resta modificabile localmente**: chi copia il foglio modifica KEYWORDS, le regole di scelta, ATTIVITA e CONTATTI. Dotazioni, SEGNALI e RACCOMANDAZIONI vanno in un **foglio core** del progetto, caricato dall'app da un secondo endpoint fisso e fuso con quello della comunità: così una comunità può aggiungere, non togliere. Google Sheets non protegge una copia; l'unico modo di proteggere gli estremi è non metterli nel foglio che si copia.

## 7. Fattibilità tecnica per studenti di 4ª/5ª

- **Lettura della foto (OMR)**: fattibile, ma senza OpenCV.js (8-10 MB di WASM, pessimo sul telefono). Con jsQR (40 KB) per il QR, i quattro quadrati per l'omografia (8 parametri, un sistema lineare: cento righe di codice) e la luminanza media di ogni cerchio rispetto alla carta intorno, è un progetto di maturità, non una ricerca. Rischi: ombre, penne chiare, pagine curve, stampa scalata (l'omografia risolve la scala). Mitigazione decisiva: la schermata «Ho letto così», correggibile con un tocco; la lettura aiuta, non decide, e l'asticella di precisione scende. Alternativa semplice che deve arrivare **prima**: l'inserimento a mano del diario nell'app (si toccano i cerchi). La foto è un miglioramento.
- **Gioco su canvas**: fattibile se è una traversata animata deterministica guidata dai dati della settimana, con pochi tocchi; non un videogioco in tempo reale. Il rischio è lo scope creep (fisica, livelli, effetti): fissare una pagina di specifica e non toccarla per un semestre.
- **Stampe con QR**: jsPDF c'è già; va aggiunta una libreria QR piccola e i marcatori sono rettangoli. Rischio: QR troppo denso se contiene nomi; usare codici.
- **Regole bloccate e soglie**: banali come codice (sono dati); la difficoltà è tutta nel modello dati e nei testi.
- **Rotta dei ragazzi**: un modulo domande con ramificazione per fascia d'età, semplice.

Milestone, con i due estremi davanti: M0 correzioni al database; M1 dotazioni (colonne, blocco nei risultati e nel PDF); M2 pilota (SEGNALI, CONTATTI, parole-segnale, domande nuove, schermata); M3 rotta dei ragazzi e confronto; M4 stato di famiglia, carta nautica, diario con QR, inserimento manuale, punto nave; M5 foto; M6 traversata; M7 scatola. Dettaglio nella tavola 4.3 della parte B.

## 8. Game design

Il ciclo così com'è stanca in tre o quattro settimane: è il destino di ogni habit tracker, e le famiglie non sono più motivate degli adulti con le app per la palestra. Tre difetti precisi: traccia tutte le regole per sempre, misura l'aderenza (82% di rotta rispettata è una pagella), e i premi arrivano per la prestazione.

Meccaniche proposte, già disegnate nella parte B:

- **Rotte di quattro settimane** con una destinazione e **3-4 righe al massimo**; alla fine si cambia rotta e carte, e le regole che hanno retto escono dal diario perché sono diventate abitudini.
- **Niente percentuali, niente serie, niente classifiche**: al punto nave si vede solo il passaggio (com'era, com'è).
- **Una sola cosa da cambiare** per consiglio di bordo, e «abbiamo cambiato una regola» è una vittoria, non un fallimento: l'adattamento è il risultato che si cerca.
- **Premi per l'equipaggio**, cosmetici (pezzi della barca), mai individuali e mai togliibili.
- **Controllo di salpata** per le dotazioni: una checklist, un punto esclamativo e una conversazione, mai una penalità. Così entrano nel gioco senza sembrare una punizione.
- **Capitano della settimana** dal livello 3: il figlio conduce il consiglio; è il timone reso concreto.
- La carta **Barile** (attività a sorpresa) è la variabile di novità: tenerla, farla pescare al consiglio.

## 9. Terminologia

Da uniformare: il PDF chiama il faro «Patti di Milano» (sono le Raccomandazioni di Milano; «Patto Educativo Digitale» è il percorso che le ha prodotte); il PDF usa «patto di famiglia» e «alleanza» in sei punti, il sito «Accordi e regole digitali di famiglia» (commit del 21 ottobre), il codice `patto`, il brief «regole digitali familiari». Scegliere una forma e usarla ovunque: consigliata **«regole digitali di famiglia»**, con «carta nautica di famiglia» come nome del documento stampato. «Patto» implica un contratto con sanzioni; «alleanza educativa» è lessico tra adulti e istituzioni (va bene nei documenti per il CREMIT, non per le famiglie). Nomi proposti: **Dotazioni di bordo** per le regole obbligatorie (sottotitolo: valgono per tutte le barche); **Serve un pilota** per la schermata e **Pilota a bordo** per lo stato; **Chiamata immediata** per il livello di emergenza. Nei documenti interni dire «segnali», non «casi problematici»: nessuna famiglia vuole essere un caso. Da togliere anche la frase della pagina risultati «Complimenti, non riusciamo a trovare nessuna attività utile... rivolgiti al pediatra»: oggi compare quando il test non produce regole, cioè nel caso opposto a quello in cui serve.

## 10. Versione offline

Ha senso, ed è la porta d'ingresso, non un prodotto a parte: stesso diario, stesse carte, stessa Bussola, così chi fotografa il diario entra nella versione ibrida senza cambiare niente. Vale per le primarie (nessun telefono da introdurre, inclusiva per le famiglie meno digitali, e il mezzo è coerente col messaggio) e per gli incontri a scuola. I due estremi: le dotazioni sono stampate sulla plancia e sullo scafo della pedina, quindi fisicamente non rimovibili, con quattro carte Dotazione che si leggono all'inizio; i segnali stanno nella Bussola di bordo, con la regola dei tre consigli e i contatti della scuola scritti prima della consegna. Costi e tiratura sono il vero rischio: partire con un kit fotocopiabile.

## 11. Presentazione al CREMIT

Punti forti: (1) l'architettura a due estremi, cioè un'app che dichiara cosa non può fare; (2) ancoraggio esplicito alle Raccomandazioni, regola per regola; (3) nessun account e nessun dato che esce, con lo stato nella carta; (4) la rotta dei ragazzi come partecipazione, privata di default; (5) carta e consiglio di bordo: la pratica è senza schermi, l'app serve solo a leggere e a rilanciare; (6) dati aperti e copiabili, codice aperto, co-progettazione con studenti.

Domande probabili: «Che evidenza avete che un approccio per regole cambi i comportamenti? Non è normativo più che educativo?» (risposta: le regole sono il primo passo, non la fine; mostrare le carte di competenza, il dialogo, il consiglio di bordo). «Password, geolocalizzazione, report: non è sorveglianza?» (rispondere con le riformulazioni del punto 5, già fatte). «Chi ha validato domande e soglie? Avete dati pilota?» (dire la verità: bozza, validazione con clinici in M2, pilota con cinque famiglie in M4). «Se ogni comunità copia il foglio, chi garantisce la qualità?» (foglio core più foglio di comunità). «I ragazzi hanno partecipato al design della loro rotta?» (farlo prima dell'incontro: una sessione con una 5ª primaria e una 2ª media). «Gamification e premi: motivazione estrinseca?» (premi cosmetici per l'equipaggio, niente classifiche, rotte brevi). E, se non si corregge il foglio: «Perché le vostre Raccomandazioni non sono le nostre?».

# Parte B – Il documento illustrato (in allegato)

Il file *rotta-digitale-mockup.pdf* (21 pagine A4) e la pagina *rotta-digitale-mockup.html* contengono 27 tavole nell'ordine richiesto: i due estremi; schema generale, diagramma delle decisioni, dieci schermate su smartphone, procedura dal diario alla traversata, home del sito; diario A4, foglio delle carte fronte/retro, quattro momenti del gioco, settimana tipo; scatola, plancia, consiglio di bordo, carte per bambini, Bussola di bordo; mappa database→gioco, confronto tra versioni, roadmap. Sotto ogni tavola c'è cosa vede l'utente, cosa succede dopo e cosa è cambiato rispetto al PDF «Rotta Digitale». Lo stile parte dall'esperimento grafico (pochi colori con significato): blu interfaccia, verde/giallo/rosso per il mare, **viola** per le dotazioni, **arancione** per il pilota.

# Prossimi passi, per priorità

## Docenti ed esperti

1. Correggere il foglio RACCOMANDAZIONI e rimappare le regole (mezza giornata, prima del CREMIT).
2. Decidere le dotazioni per fascia d'età con le Raccomandazioni alla mano, e la posizione sul «comodato» alle superiori come riquadro separato.
3. Far validare SEGNALI, soglie e messaggi a un pediatra e uno psicologo (serve anche il referente cyberbullismo della scuola); decidere se dopo il pilota si arriva comunque alle regole.
4. Uniformare la terminologia nel PDF, nel sito e nel codice.
5. Scrivere il protocollo per i segnali emersi negli incontri a scuola (cosa fa uno studente del gruppo divulgativo, chi avvisa).
6. Chiedere al referente privacy della scuola un parere sul «nessun dato esce» e sul foglio CONTATTI.

## Gruppo tecnico

1. M0: script che controlla la coerenza del foglio (test→regola, regola→raccomandazione, attività senza età).
2. M1: colonne `livello`, `fascia`, `vale_per`; lucchetto al posto del cestino; blocco viola nel PDF.
3. M2: foglio SEGNALI e CONTATTI, parole-segnale nella ricerca, otto domande nuove, schermata del pilota, link «Serve aiuto adesso?» in ogni pagina; endpoint core separato.
4. M3-M4: rotta dei ragazzi, stato di famiglia, carta nautica, diario con QR, inserimento manuale, punto nave.
5. Solo dopo: foto del diario, traversata, scatola.

## Gruppo divulgativo

1. Leggere le otto Raccomandazioni originali e scrivere il «perché» di ogni dotazione in tre righe per i genitori e una per i ragazzi.
2. Raccogliere i contatti di scuola e territorio per il foglio CONTATTI.
3. Provare le domande della rotta dei ragazzi con una 5ª primaria e una 2ª media prima del CREMIT; annotare le parole che non capiscono.
4. Test di carta: cinque famiglie, due settimane di diario stampato, senza app; riportare cosa non regge.

## Da decidere o validare con esperti prima di sviluppare

Soglie e messaggi (clinici); se il pilota esclude o precede le regole (clinici e Nicola Iannaccone); dotazioni per età e numero di ore ricreative (pediatri); riformulazione delle regole di controllo (CREMIT); durata delle rotte, livelli del timone e criteri per salire (Nicola Iannaccone); se adottare item del PMUM (clinici); protocollo per le rivelazioni in aula (dirigente).

# Fonti consultate

- Raccomandazioni di Milano per il benessere e la sicurezza digitale di bambini/e e pre-adolescenti (Comune di Milano, 2024): https://comune.milano.it/documents/20126/497184820/Raccomandazioni_di_Milano.pdf e gli otto PDF linkati dal foglio RACCOMANDAZIONI del progetto.
- Società Italiana di Pediatria (2025): smartphone personale non prima dei 13 anni, social idealmente dai 18 (come citato nella scheda «Dipendenza v4» del progetto).
- Domoff S.E. et al. (2019), Development and validation of the Problematic Media Use Measure, *Psychology of Popular Media Culture*.
- John A. et al. (2018), Self-harm, suicidal behaviours, and cyberbullying in children and young people: systematic review, *Journal of Medical Internet Research*.
- Carter B. et al. (2016), Association between portable screen-based media device access or use and sleep outcomes, *JAMA Pediatrics*.
- Orben A., Przybylski A.K. (2019), The association between adolescent well-being and digital technology use, *Nature Human Behaviour*.
- D.Lgs. 101/2018 (età del consenso digitale: 14 anni); L. 71/2017 (cyberbullismo); Convenzione ONU sui diritti dell'infanzia, art. 12, e Commento generale n. 25 (2021).
- Linee di aiuto: 114 Emergenza Infanzia e 19696 (Telefono Azzurro), 112, Polizia Postale (commissariatodips.it).
