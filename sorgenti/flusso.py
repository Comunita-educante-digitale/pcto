"""Contenuto della vista «Flusso»: fasi, nodi e frecce. Le posizioni sono in colonne e righe, non in pixel.

Forme: S = schermata o passaggio, D = decisione, O = inizio o fine. `aiuto=True` = percorso di aiuto (arancione).
Nei dettagli [[14]] diventa il collegamento alla missione M14.
"""

FASI = {
    "F1": "1. Equipaggio",
    "F2": "2. Questionario iniziale",
    "F3": "3. Scelta delle aree",
    "F4": "4. Abitudini e domande per gli adulti",
    "F5": "5. Scelta delle missioni",
    "F6": "6. Foglio e settimana",
    "F7": "7. Lettura del foglio",
    "F8": "8. Com’è andata e arrivo",
    "F9": "9. Livelli",
    "F10": "Da ogni schermata",
    "SEP": "Percorsi separati (qui non sviluppati)",
}
# Fascia orizzontale di ogni fase: la mappa si legge da sinistra a destra, una fascia dopo l'altra.
FASCE = [["F1", "F2", "F3", "F4"], ["F5", "F6", "F7", "F8"], ["SEP", "F10", "F9"]]

NODI = []


def n(id, fase, forma, col, riga, testo, dettagli="", aiuto=False, apre=None, alto=None):
    NODI.append(dict(id=id, fase=fase, forma=forma, col=col, riga=riga, testo=testo, dettagli=dettagli, aiuto=aiuto, apre=apre, alto=alto))


# 1. Equipaggio
n("inizio", "F1", "O", 0, 3, "Inizio", "<p>Si apre il sito. Non serve registrarsi.</p>")
n("equipaggio", "F1", "S", 1, 3, "Chi sale a bordo?", "<p>Si compone la famiglia: da 1 a 10 persone, con ruolo, nome facoltativo e avatar. Per ogni ragazzo si sceglie la classe.</p><p>Il pulsante per proseguire è «Salpiamo».</p><p><b>La classe decide i testi.</b> 4ª e 5ª primaria o più piccoli: versione primaria. Medie e superiori: versione medie. Se ci sono entrambe le fasce compaiono tutti e due i testi. Le missioni disponibili non cambiano.</p>")
n("dclasse", "F1", "D", 2, 3, "Manca la classe di un ragazzo?", "<p>Si controlla quando si tocca «Salpiamo».</p>")
n("avviso", "F1", "S", 2, 1.4, "Avviso: manca la classe", "<p>Si resta sulla stessa schermata finché non si sceglie la classe.</p>")
n("dpunto", "F1", "D", 3, 3, "A che punto siete?", "<p>Dopo «Salpiamo», con tutte le classi indicate:</p><ul><li>prima volta: questionario «Cosa c’è già?»;</li><li>questionario già visto e nessuna missione scelta: scelta delle aree;</li><li>missioni già scelte: «Il nostro foglio»;</li><li>si era venuti solo a ritoccare l’equipaggio: si torna alla schermata di prima. Se c’è una settimana in corso, vale solo se le persone e il loro ordine non sono cambiati.</li></ul>")
n("prima", "F1", "O", 3, 4.6, "Schermata di prima", "<p>Si torna al punto da cui si era arrivati per ritoccare l’equipaggio. Se c’è una settimana in corso, solo se le persone e il loro ordine non sono cambiati.</p>")

# 2. Questionario iniziale
n("questionario", "F2", "S", 4.3, 3, "Cosa c’è già? 14 voci", "<p>Per ogni voce la famiglia tocca se la fa già quasi sempre (Sì) o la lascia vuota (No).</p><h4>Sonno e orari</h4>[[14]][[1]][[7]]<h4>Telefono e Internet</h4>[[86]][[87]][[13]]<h4>Età e privacy</h4>[[88]][[11]][[84]]<h4>Compiti e Internet</h4>[[3]][[35]]<h4>Insieme</h4>[[8]][[0]][[10]]")
n("dvoce", "F2", "D", 5.3, 3, "Per ogni voce: lo fate già?", "<p>Sì = tocco la voce. No = la lascio vuota. La domanda si ripete per tutte le 14 voci.</p>")
n("vocesi", "F2", "S", 6.3, 2, "Non si propone, ma conta per il livello", "<p>La missione corrispondente non viene più proposta, ma conta per il livello dell’area.</p>")
n("voceno", "F2", "S", 6.3, 4, "Resta tra le proposte", "<p>La missione resta tra le proposte e può diventare un consiglio.</p>")
n("dtutte", "F2", "D", 7.3, 3, "Tutte le voci già presenti?", "<p>Dopo «Continua» si guardano le voci rimaste vuote e non ancora fatte.</p>")
n("complimenti", "F2", "S", 8.3, 2, "Nessun consiglio, solo complimenti", "<p>Le cose importanti ci sono già tutte. Si passa alla scelta delle aree.</p>")
n("consiglio", "F2", "S", 8.3, 4, "Consiglio: al massimo due missioni", "<p>Tra le voci rimaste vuote e non ancora fatte si prende:</p><p><b>la prima da sistemare una volta</b>, in quest’ordine:</p>[[14]][[88]][[87]][[13]][[7]][[11]][[84]]<p><b>la prima di ogni giorno</b>, in quest’ordine:</p>[[1]][[8]][[0]][[86]][[3]][[10]][[35]]<p><b>Eccezione:</b> se la prima è M14, si salta M1 e si prende la successiva. M1 torna solo se non ne resta un’altra.</p>")

# 3. Scelta delle aree
n("aree", "F3", "S", 9.6, 3, "Cosa vorreste migliorare in famiglia?", "<p>Si scelgono una o più delle 8 aree. Quelle che contengono un consiglio hanno il segno «Consigliata».</p><p>Uscite: «Vedi perché», «Scopri le missioni» (serve almeno un’area), «Ho un’altra preoccupazione», «Rivedi cosa c’è già a casa» e, solo se un’area è pronta, «Passate al livello successivo».</p>")
n("perche", "F3", "S", 10.6, 1.4, "Vedi perché: il consiglio spiegato", "<p>«Sì, proviamo» seleziona le missioni consigliate (massimo 6 in tutto) e le loro aree, poi va avanti come «Scopri le missioni».</p><p>«Torna alle aree» e «Cambia le risposte» riportano indietro.</p>")
n("dnuova", "F3", "D", 12.6, 2.4, "C’è un’area scelta mai affrontata?", "<p>Sì: abitudini e domande per gli adulti, solo per le aree nuove. No: si va subito alle missioni.</p>")
n("ricerca", "F3", "S", 10.6, 4.2, "Ho un’altra preoccupazione", "<p>Ricerca a parole libere: fino a 3 preoccupazioni, più il testo ancora nel campo.</p>")
n("dcerca", "F3", "D", 11.6, 4.2, "Cosa trova la ricerca?", "<p>Quattro esiti possibili: parole di allarme (o controllo di sicurezza non disponibile), categorie trovate, niente di simile, elenco non disponibile.</p>")
n("trovate", "F3", "S", 12.6, 4.2, "Le aree più rilevanti per voi", "<p>Le aree sono già selezionate e si possono modificare.</p><ul><li>Dipendenza: Tempo e schermi, Videogiochi e acquisti</li><li>Cyberbullismo: Social e relazioni</li><li>Isolamento: Tempo insieme in famiglia, Social e relazioni</li><li>Privacy: Sicurezza e privacy</li><li>Contenuti inappropriati: Sicurezza e privacy</li><li>Salute mentale: Sonno e benessere</li><li>Salute fisica: Sonno e benessere</li><li>Impatto cognitivo: Studio e concentrazione, Autonomia e competenze</li></ul>")
n("parliamone", "F3", "S", 12.6, 6, "Parliamone con qualcuno: 112, 114, contatti", "<p>Si arriva qui se il testo contiene parole di allarme (ricatti, minacce, bullismo, suicidio, adescamento, autolesionismo, foto intime e simili) oppure se il controllo di sicurezza non è disponibile.</p><p>Mostra 112, 114 e i contatti. <b>Non porta alle missioni.</b></p>", aiuto=True)
n("niente", "F3", "S", 11.6, 6, "Messaggio: niente di simile", "<p>Il messaggio invita a cambiare parole, scegliere un’area o fare il questionario dei genitori (percorso separato).</p>")
n("elenco", "F3", "S", 10.6, 6, "Messaggio: elenco non disponibile", "<p>Il messaggio invita a scegliere direttamente un’area.</p>")

# 4. Abitudini e domande per gli adulti
n("grandi", "F4", "S", 13.9, 3, "Una parola ai grandi", "<p>Solo per le aree nuove. Nella stessa schermata ci sono le abitudini dell’area e le domande per gli adulti.</p>")
n("dabitudine", "F4", "D", 14.9, 0.7, "Abitudine dell’area: la fate già?", "<p>Si ripete per ogni abitudine delle aree nuove. Vuota = no.</p>")
n("abitudinesi", "F4", "S", 15.9, 0.1, "Non si propone, ma conta per il livello", "<p>La missione corrispondente non si propone, ma conta per il livello dell’area.</p>")
n("abitudineno", "F4", "S", 15.9, 1.3, "Resta tra le proposte", "<p>La voce è rimasta vuota: la missione si può scegliere.</p>")
n("domande", "F4", "S", 14.9, 4.2, "Domande per gli adulti (facoltative)", "<p>Sono diverse per area. Le risposte non finiscono sul foglio né nel QR. Se più aree hanno la stessa domanda, compare una volta sola.</p><h4>Domande di partenza</h4><ul><li>Tempo e schermi: S1, S2</li><li>Sonno e benessere: S8, S7</li><li>Videogiochi e acquisti: S1, S5</li><li>Studio e concentrazione: S2, S8</li><li>Social e relazioni: S3, S18, S5</li><li>Sicurezza e privacy: S5, S6</li><li>Tempo insieme in famiglia: S4</li><li>Autonomia e competenze: S6, S21</li></ul>")
n("dunico", "F4", "D", 15.9, 2.6, "S3, S5, S6, S7: temi a segnale unico", "<p>Basta un Sì.</p><ul><li><b>S3</b> Ha ricevuto online insulti ripetuti, minacce, esclusioni o foto diffuse senza permesso? <i>Cyberbullismo subìto: consiglio subito.</i></li><li><b>S5</b> Qualcuno conosciuto online gli ha chiesto foto, segreti o soldi, o lo ricatta? <i>Contatti pericolosi: aiuto immediato.</i></li><li><b>S6</b> Ha visto più volte contenuti che lo hanno turbato e fatica a parlarne? <i>Contenuti: consiglio subito.</i></li><li><b>S7</b> Ha detto o scritto di volersi fare del male o di non valere niente? <i>Salute mentale: consiglio subito.</i></li></ul>")
n("dpiu", "F4", "D", 15.9, 3.9, "S1, S2, S8, S4: temi a più segnali", "<ul><li><b>S1</b> Ha provato a usare meno i dispositivi senza riuscirci? <i>Uso problematico.</i></li><li><b>S2</b> Ha smesso di fare cose che gli piacevano per stare online? <i>Uso problematico.</i></li><li><b>S8</b> Da settimane dorme meno di 8 ore a causa degli schermi? <i>Sonno; vale anche per l’uso problematico.</i></li><li><b>S4</b> Evita quasi sempre amici e uscite, anche quando lo invitano? <i>Isolamento.</i></li></ul>")
n("doffese", "F4", "D", 15.9, 5.2, "S18: ha partecipato a prese in giro?", "<p><b>S18</b> Ha partecipato online a prese in giro o esclusioni? <i>Tema: offese fatte.</i></p>")
n("daspetto", "F4", "D", 15.9, 6.5, "S21: si preoccupa molto dell’aspetto?", "<p><b>S21</b> Si preoccupa molto del proprio aspetto? <i>Salute mentale, segnale debole: da sola non basta.</i></p>")
n("nessuna", "F4", "S", 17.9, 7.8, "Nessuna conseguenza", "<p>Vale per ogni domanda con risposta No o senza risposta.</p>")
n("basta", "F4", "S", 17.9, 2.2, "Basta un Sì", "<p>Per cyberbullismo, contenuti e salute mentale si chiede anche da quanto tempo succede e se ne ha parlato: servono al promemoria, non cambiano l’esito.</p>", aiuto=True)
n("altre", "F4", "S", 16.9, 3.9, "Si aprono altre domande del tema", "<p>Altri segnali dello stesso tema, da quanto dura, quanto spesso succede e se pesa su scuola, sonno, amicizie o umore.</p>")
n("apre", "F4", "S", 16.9, 5.2, "Si aprono S19 e S20", "<ul><li><b>S19</b> Offese in prima persona.</li><li><b>S20</b> Più volte contro la stessa persona.</li></ul>")
n("dmangiare", "F4", "D", 16.9, 6.5, "S17: ha cambiato modo di mangiare?", "<p><b>S17</b> Ha cambiato il modo di mangiare per come vede il corpo? Se anche questa è Sì, il consiglio arriva subito. S21 da sola non basta.</p>")
n("dsoglia", "F4", "D", 17.9, 4.5, "Quanti segnali nel tema?", "<p><b>Soglie:</b> uso problematico da 3 Sì (vale anche S8, il sonno); sonno da 2; isolamento da 2; offese fatte da 2.</p><p><b>Via alternativa</b>, solo per uso problematico, sonno e isolamento: basta un segnale se dura almeno da qualche settimana <b>e</b> succede quasi ogni giorno oppure pesa su scuola, sonno, amicizie o umore.</p>")
n("occhio", "F4", "S", 19.6, 5.6, "Tenetelo d’occhio", "<p>C’è qualche Sì, ma sotto la soglia. Poi si va alle missioni.</p>")
n("dconsiglio", "F4", "D", 19.6, 3, "C’è un consiglio?", "<p>No: si va alle missioni. Sì: schermata di aiuto con una sola intestazione.</p>")
n("dtesta", "F4", "D", 20.6, 3, "Quale intestazione?", "<p>Ne compare una sola, scelta in quest’ordine: contatti pericolosi; almeno un tema che prevede il pediatra; altrimenti la scuola (solo offese fatte).</p><p>Il cyberbullismo subìto prevede sia scuola sia pediatra, quindi porta all’intestazione del pediatra.</p>", aiuto=True)
n("chiedere", "F4", "S", 22.05, 1.6, "Chiedere aiuto: Polizia Postale, 114", "<p>Intestazione per i contatti pericolosi. Viene prima di tutte le altre.</p>", aiuto=True)
n("pediatra", "F4", "S", 22.05, 3, "Parlarne con il pediatra, con promemoria", "<p>Intestazione quando c’è almeno un tema che prevede il pediatra. Il promemoria si può stampare.</p>", aiuto=True)
n("scuola", "F4", "S", 22.05, 4.4, "Parlarne con la scuola", "<p>Intestazione quando ci sono solo offese fatte.</p>", aiuto=True)
n("dfare", "F4", "D", 23.05, 3, "Schermata di aiuto: cosa fate?", "<p>Si può continuare con le missioni, cambiare le risposte o aprire tutti i contatti.</p>", aiuto=True)
n("contatti", "F4", "S", 23.05, 5.2, "Tutti i contatti", "<p>L’elenco dei contatti di aiuto. Si raggiunge anche da ogni schermata con «Hai bisogno di aiuto?».</p>", aiuto=True)

# 5. Scelta delle missioni
n("missioni", "F5", "S", 0, 3, "Missioni: cosa proviamo questa settimana?", "<p>Si vedono le missioni delle aree scelte, senza doppioni, fino al livello raggiunto in ciascuna area.</p><p>«Cambia aree» e «Cambia cosa fate già» riportano indietro.</p>", apre="missioni")
n("dtutto", "F5", "D", 1.1, 1.2, "Nell’area si fa già tutto?", "<p>Se sì, compare la proposta di passare subito di livello.</p>")
n("dmissione", "F5", "D", 1.1, 3.6, "Che missione è?", "<p>Per ogni missione delle aree scelte.</p>")
n("abituale", "F5", "S", 2.3, 2, "A parte, in «Queste le fate già»", "<p>È già tra le abitudini: sta a parte e si può provare comunque.</p>")
n("ripropone", "F5", "S", 2.3, 5.4, "Non si ripropone", "<p>La una tantum è già stata fatta.</p>")
n("ripetere", "F5", "S", 2.3, 3.1, "Si può ripetere", "<p>La missione giornaliera è già stata superata, ma si può scegliere di nuovo.</p>")
n("proposta", "F5", "S", 2.3, 4.2, "È tra le proposte", "<p>Tutte le altre missioni delle aree scelte, fino al livello raggiunto.</p>")
n("scelte", "F5", "S", 3.3, 3, "Si scelgono da 1 a 6 missioni", "<p>«Continua» porta al foglio.</p>")

# 6. Foglio e settimana
n("foglio", "F6", "S", 4.6, 3, "Il nostro foglio", "<p>Riepilogo dell’equipaggio e delle missioni. Per ogni una tantum si può indicare chi dice «Lo faccio io» (facoltativo). Si può tornare a cambiare equipaggio o missioni.</p>")
n("scarica", "F6", "S", 5.6, 3, "Scarica PDF o Word", "<p>Con lo scaricamento parte la settimana.</p>")
n("settimana", "F6", "S", 6.6, 3, "La nostra settimana", "<p>Il foglio sta in vista. Ogni giorno ciascuno segna il proprio cerchio per le missioni giornaliere; per le una tantum c’è un solo cerchio.</p><p>Da qui si può riscaricare il foglio, cambiare incarichi o partecipanti, cambiare missioni, compilare a mano, scansionare o caricare il foglio.</p><p><b>L’app non salva niente nel browser:</b> la memoria è il foglio con il QR. Chiudendo senza scaricare si perdono le modifiche.</p>")

# 7. Lettura del foglio
n("lettura", "F7", "S", 8.3, 3, "Ripresa: si legge il foglio", "<p>Quattro modi: foto, Word o PDF, codice scritto a mano, compilazione a mano della settimana in corso.</p>")
n("dlettura", "F7", "D", 9.3, 3, "Lettura riuscita?", "<p>Si controlla ogni pagina.</p>")
n("errore", "F7", "S", 9.3, 1.2, "Messaggio di errore", "<p>Si riprova oppure si inserisce il codice scritto sul foglio.</p>")
n("mancano", "F7", "S", 9.3, 5, "Mancano delle pagine", "<p>Si fotografano le altre pagine o si completa a mano.</p>")
n("verifica", "F7", "S", 10.3, 3, "Verifica dei cerchi", "<p>Si controllano e si correggono i cerchi letti.</p>")
n("dvuoto", "F7", "D", 11.3, 3, "Foglio tutto vuoto?", "<p>Nessun cerchio segnato in nessuna riga.</p>")
n("conferma", "F7", "S", 11.3, 5, "Chiede una seconda conferma", "<p>Si conferma il foglio vuoto oppure si riempiono i cerchi.</p>")

# 8. Com'è andata e arrivo
n("andata", "F8", "S", 12.6, 3, "Com’è andata?", "<p>Si vede l’esito di ogni missione. M8 è speciale: i ragazzi fanno da arbitri agli adulti.</p>[[8]]")
n("dtipo", "F8", "D", 13.6, 3, "Che tipo di missione?", "<p>L’esito si calcola per ogni missione della settimana.</p>")
n("dfatta", "F8", "D", 14.8, 1.7, "Una tantum: è stata fatta?", "<p>Fatta = riuscita. Non fatta = da riprovare.</p>")
n("dgiorni", "F8", "D", 14.8, 4.3, "Quanti giorni segnati?", "<p>Conta il ragazzo che ha segnato meno giorni. Senza ragazzi, la persona che ne ha segnati meno.</p><p>M8 è speciale: i ragazzi fanno da arbitri agli adulti.</p>[[8]]")
n("riuscita", "F8", "S", 16.4, 1.9, "Riuscita", "<p>Una tantum fatta, oppure giornaliera con 6-7 giorni (mare calmo) o 4-5 giorni (mare mosso).</p>")
n("riprovare", "F8", "S", 16.4, 4.1, "Da riprovare", "<p>Una tantum non fatta, oppure giornaliera con 0-3 giorni (mare agitato).</p>")
n("danimazione", "F8", "D", 17.4, 3, "Tutte riuscite?", "<p>Decide come finisce l’animazione della barca.</p>")
n("isola", "F8", "S", 18.4, 1.9, "La barca arriva all’isola", "<p>L’isola è quella dell’area con più missioni nella settimana.</p>")
n("ancora", "F8", "S", 18.4, 4.1, "La barca getta l’ancora", "<p>Si ferma dopo gli scogli superati.</p>")
n("dcomplesso", "F8", "D", 19.4, 3, "Nel complesso, com’è stata?", "<p>Cambia i messaggi dell’arrivo, non l’esito delle missioni.</p>")
n("arrivo", "F8", "S", 21.4, 3, "Arrivo", "<ul><li>Le missioni riuscite entrano tra quelle fatte. Una missione segnata come abitudine ma non riuscita torna tra le proposte.</li><li>Chi ha rispettato gli impegni migliora il proprio avatar.</li><li>Un regalo per la barca ogni settimana, comunque sia andata.</li><li>Si può scaricare la copia compilata.</li></ul>", alto=160)
n("dprossima", "F8", "D", 22.5, 3, "E la prossima settimana?", "<p>Si ripetono le stesse scelte o si scelgono le prossime missioni.</p>")
n("dresta", "F8", "D", 23.7, 3, "Resta qualche missione?", "<p>Si tengono le stesse missioni, tolte le una tantum già fatte e aggiunte quelle che ne sono nate.</p>")

# 9. Livelli
n("dsettanta", "F9", "D", 14.8, 1, "Almeno il 70% a posto?", "<p>Conta il 70% delle missioni del livello dell’area, arrotondato per eccesso: superate o già abitudine.</p><p>Ogni area va dal livello 0 al 3, indipendentemente dalle altre. Il livello 0 dà le missioni di partenza, i livelli 1 e 2 ne aggiungono altre. Il livello 3 è il massimo e non ne aggiunge.</p>")
n("resta", "F9", "S", 14.8, 2.5, "Si resta al livello di adesso", "<p>L’area non è ancora pronta.</p>")
n("dinsieme", "F9", "D", 16, 1, "Una superata insieme, o tutte abitudini?", "<p>Almeno una missione deve essere stata superata insieme. Se sono tutte già abitudini, l’area è pronta comunque.</p>")
n("quasi", "F9", "S", 16, 2.5, "Ci siete quasi: manca una missione insieme", "<p>Ci sono abbastanza abitudini, ma nessuna missione superata insieme.</p>")
n("pronta", "F9", "S", 17.2, 1, "L’area è pronta", "<p>Compare il pulsante «Passate al livello successivo»: all’arrivo, nella scelta delle aree e tra le missioni.</p>")
n("passaggio", "F9", "S", 18.3, 1, "Livello nuovo: medaglia e pezzo di barca", "<p>Medaglia dell’area e un pezzo nuovo per la barca. Poi «Scopri le nuove missioni».</p>")
n("dnuove", "F9", "D", 19.4, 1, "Ci sono missioni nuove da chiedere?", "<p>Riguarda le missioni che il nuovo livello aggiunge.</p><p><b>Missioni generate:</b> compaiono quando la loro una tantum è stata completata. Se la una tantum era già un’abitudine compaiono lo stesso, tranne per M14 e M11.</p>[[39]][[40]][[41]][[42]][[43]]")
n("chieste", "F9", "S", 20.6, 1, "Le fate già? (senza domande per gli adulti)", "<p>Si chiede solo delle missioni nuove.</p>")

# Da ogni schermata
n("ogni", "F10", "O", 8.6, 1.5, "Da ogni schermata", "<p>Questi tre comandi sono sempre raggiungibili.</p>")
n("funziona", "F10", "S", 9.8, 0.5, "Come funziona", "<p>La guida breve.</p>")
n("bisogno", "F10", "S", 9.8, 1.5, "Hai bisogno di aiuto?", "<p>Apre i contatti.</p>", aiuto=True)
n("assistente", "F10", "S", 9.8, 2.5, "Assistente animale", "<p>Suggerisce il passo successivo e si può spegnere.</p>")

# Percorsi separati
for k, (nome, col, riga) in enumerate([
    ("Avventura di 4 settimane", 0, 0.6), ("Diario dell’avventura", 1, 0.6), ("Gioco da tavolo e kit da stampare", 2, 0.6),
    ("Questionario dei genitori", 3, 0.6), ("Percorso privato dei ragazzi", 0.5, 1.7), ("Confronto delle mappe", 1.5, 1.7),
    ("Sicurezza e Raccomandazioni di Milano", 2.5, 1.7),
]):
    n(f"separato{k}", "SEP", "S", col, riga, nome, "<p>Percorso separato, raggiungibile dal fondo della pagina. Qui non è sviluppato.</p>")

FRECCE = []


def f(da, a, testo="", tipo="avanti"):
    FRECCE.append(dict(da=da, a=a, testo=testo, tipo=tipo))


R = "ritorno"
A = "aiuto"
f("inizio", "equipaggio")
f("equipaggio", "dclasse", "Salpiamo")
f("equipaggio", "lettura", "Avete già iniziato: foto, Word o PDF")
f("dclasse", "avviso", "Sì")
f("avviso", "equipaggio", "Si resta qui", R)
f("dclasse", "dpunto", "No")
f("dpunto", "questionario", "Prima volta")
f("dpunto", "aree", "Questionario già visto, nessuna missione scelta")
f("dpunto", "foglio", "Missioni già scelte")
f("dpunto", "prima", "Solo un ritocco all’equipaggio")

f("questionario", "dvoce")
f("dvoce", "vocesi", "Sì")
f("dvoce", "voceno", "No")
f("vocesi", "dtutte")
f("voceno", "dtutte")
f("dtutte", "complimenti", "Sì")
f("dtutte", "consiglio", "No")
f("complimenti", "aree", "Continua")
f("consiglio", "aree", "Continua")

f("aree", "perche", "Vedi perché")
f("perche", "aree", "Torna alle aree", R)
f("perche", "questionario", "Cambia le risposte", R)
f("perche", "dnuova", "Sì, proviamo")
f("aree", "dnuova", "Scopri le missioni")
f("aree", "ricerca", "Ho un’altra preoccupazione")
f("aree", "questionario", "Rivedi cosa c’è già a casa", R)
f("aree", "passaggio", "Passate al livello successivo (se un’area è pronta)")
f("dnuova", "grandi", "Sì")
f("dnuova", "missioni", "No")
f("ricerca", "dcerca")
f("dcerca", "parliamone", "Parole di allarme, o controllo non disponibile", A)
f("dcerca", "trovate", "Trova categorie")
f("dcerca", "niente", "Non trova niente")
f("dcerca", "elenco", "Elenco non disponibile")
f("trovate", "dnuova", "Scopri le missioni")
f("niente", "ricerca", "Cambiare parole", R)
f("niente", "aree", "Scegliere un’area", R)
f("elenco", "aree", "Scegliere un’area", R)

f("grandi", "dabitudine", "Abitudini")
f("grandi", "domande", "Domande")
f("dabitudine", "abitudinesi", "Sì")
f("dabitudine", "abitudineno", "No")
f("abitudinesi", "dconsiglio")
f("abitudineno", "dconsiglio")
f("domande", "dunico")
f("domande", "dpiu")
f("domande", "doffese")
f("domande", "daspetto")
f("dunico", "basta", "Sì", A)
f("dunico", "nessuna", "No")
f("dpiu", "altre", "Sì")
f("dpiu", "nessuna", "No")
f("doffese", "apre", "Sì")
f("doffese", "nessuna", "No")
f("daspetto", "dmangiare", "Sì")
f("daspetto", "nessuna", "No")
f("dmangiare", "basta", "Sì", A)
f("dmangiare", "occhio", "No")
f("altre", "dsoglia")
f("apre", "dsoglia")
f("dsoglia", "dconsiglio", "3 o più per l’uso problematico, 2 per gli altri temi", A)
f("dsoglia", "dconsiglio", "Uno solo, ma dura e pesa", A)
f("dsoglia", "occhio", "Sotto la soglia")
f("basta", "dconsiglio", "", A)
f("occhio", "dconsiglio")
f("nessuna", "dconsiglio")
f("dconsiglio", "missioni", "No")
f("dconsiglio", "dtesta", "Sì", A)
f("dtesta", "chiedere", "Contatti pericolosi", A)
f("dtesta", "pediatra", "Almeno un tema per il pediatra", A)
f("dtesta", "scuola", "Solo offese fatte", A)
f("chiedere", "dfare", "", A)
f("pediatra", "dfare", "", A)
f("scuola", "dfare", "", A)
f("dfare", "missioni", "Continuiamo con le missioni")
f("dfare", "contatti", "Tutti i contatti", A)
f("dfare", "grandi", "Cambia le risposte", R)

f("missioni", "dtutto")
f("missioni", "dmissione")
f("dtutto", "passaggio", "Sì")
f("dtutto", "dmissione", "No")
f("dmissione", "abituale", "Già tra le abitudini")
f("dmissione", "ripetere", "Giornaliera già superata")
f("dmissione", "proposta", "Tutte le altre")
f("dmissione", "ripropone", "Una tantum già fatta")
f("abituale", "scelte")
f("ripetere", "scelte")
f("proposta", "scelte")
f("scelte", "foglio", "Continua")
f("missioni", "aree", "Cambia aree", R)
f("missioni", "grandi", "Cambia cosa fate già", R)

f("foglio", "scarica")
f("scarica", "settimana")
f("foglio", "equipaggio", "Cambia equipaggio", R)
f("foglio", "missioni", "Cambia missioni", R)
f("settimana", "foglio", "Cambia incarichi o partecipanti", R)
f("settimana", "aree", "Cambia missioni", R)
f("settimana", "lettura", "Scansiona o carica il foglio")
f("settimana", "verifica", "Compila a mano")

f("lettura", "dlettura")
f("dlettura", "errore", "No, o pagina di un altro foglio")
f("errore", "lettura", "Si riprova o si inserisce il codice", R)
f("dlettura", "mancano", "Pagine mancanti")
f("mancano", "lettura", "Si fotografano le altre", R)
f("mancano", "verifica", "Si completa a mano")
f("dlettura", "verifica", "Sì")
f("verifica", "dvuoto")
f("dvuoto", "conferma", "Sì")
f("dvuoto", "andata", "No")
f("conferma", "andata", "Confermato")

f("andata", "dtipo")
f("dtipo", "dfatta", "Una tantum")
f("dtipo", "dgiorni", "Giornaliera")
f("dfatta", "riuscita", "Sì")
f("dfatta", "riprovare", "No")
f("dgiorni", "riuscita", "6-7: mare calmo")
f("dgiorni", "riuscita", "4-5: mare mosso")
f("dgiorni", "riprovare", "0-3: mare agitato")
f("riuscita", "danimazione")
f("riprovare", "danimazione")
f("danimazione", "isola", "Sì")
f("danimazione", "ancora", "No, almeno una da riprovare")
f("isola", "dcomplesso")
f("ancora", "dcomplesso")
f("dcomplesso", "arrivo", "È stato facile")
f("dcomplesso", "arrivo", "Qualche difficoltà")
f("dcomplesso", "arrivo", "Non ha funzionato")
f("arrivo", "dprossima")
f("arrivo", "dcomplesso", "Cambia la risposta", R)
f("arrivo", "lettura", "Leggi un altro foglio", R)
f("arrivo", "dsettanta", "Un’area è pronta?")
f("dprossima", "dresta", "Ripetiamo le stesse scelte")
f("dprossima", "aree", "Scegliamo le prossime missioni", R)
f("dresta", "foglio", "Sì", R)
f("dresta", "aree", "No", R)

f("dsettanta", "resta", "No")
f("dsettanta", "dinsieme", "Sì")
f("dinsieme", "quasi", "No")
f("dinsieme", "pronta", "Sì")
f("pronta", "passaggio", "Passate al livello successivo")
f("passaggio", "dnuove", "Scopri le nuove missioni")
f("dnuove", "chieste", "Sì")
f("dnuove", "missioni", "No", R)
f("chieste", "missioni", "", R)

f("ogni", "funziona")
f("ogni", "bisogno", "", A)
f("ogni", "assistente")
f("bisogno", "contatti", "", A)
