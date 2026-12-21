/** Rotta Digitale. Il progetto usa esclusivamente la copia configurata dal proprietario. */
function database_() {
  const id = PropertiesService.getScriptProperties().getProperty('ID_DATABASE');
  if (!id) throw new Error('Manca ID_DATABASE');
  return SpreadsheetApp.openById(id);
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function righe_(db, nome, numeroColonne) {
  const foglio = db.getSheetByName(nome);
  if (!foglio) throw new Error('Scheda mancante: ' + nome);
  const dimensione = foglio.getLastRow() - 1;
  if (dimensione < 1) return [];
  return foglio.getRange(2, 1, dimensione, numeroColonne).getValues().map(r =>
    r.map(v => typeof v === 'string' ? v.trim() : v)
  );
}

// Nessun parametro di input. Solo le colonne di catalogo, mai risposte, note di revisione o dati di famiglia.
function doGet() {
  try {
    const db = database_();
    const categorie = Object.create(null);
    for (const [, categoria, nome, descrizione, link] of righe_(db, 'CATEGORIE di rischio', 5)) {
      if (categoria && nome) categorie[categoria] = {nome, descrizione, link};
    }
    const keywords = Object.create(null);
    for (const [gruppi, parola] of righe_(db, 'KEYWORDS', 2)) {
      if (!parola || !gruppi) continue;
      for (const gruppo of String(gruppi).toLowerCase().split(',')) {
        const id = gruppo.trim();
        if (!id) continue;
        if (!keywords[id]) keywords[id] = [];
        keywords[id].push(parola);
      }
    }
    const test_iniziale = righe_(db, 'test_iniziale', 5)
      .filter(r => r[1] && r[2])
      .map(([id,categoria,domanda,se_si,se_no]) => ({id,categoria,domanda,se_si,se_no}));
    const regole = Object.create(null);
    for (const [nome, descrizione, icona, a,b,c, x,y,z, raccomandazione] of righe_(db, 'regole', 10)) {
      if (nome) regole[nome] = {descrizione, icona, categorie:[a,b,c].filter(Boolean), attivita:[x,y,z].filter(Boolean), raccomandazione};
    }
    const attivita = Object.create(null);
    for (const [regola,nome,descrizione,eta,durata,frequenza,approccio] of righe_(db,'ATTIVITA',7)) {
      if (regola && nome) attivita[nome] = {regola,descrizione,eta,durata,frequenza,approccio};
    }
    const raccomandazioni = Object.create(null);
    for (const [nome,descrizione,link] of righe_(db,'RACCOMANDAZIONI',3)) {
      if (nome) raccomandazioni[nome] = {descrizione,link};
    }
    const segnali = righe_(db,'SEGNALI',12).filter(r => r[0]).map(r => ({
      id:r[0], area:r[1], categoria:r[2], tipo:r[3], soglia:r[4] || null, livello:r[5],
      segnali:r[6].split(/,\s*/), deboli:r[7] ? r[7].split(/,\s*/) : [], destinatari:r[8].split(/,\s*/),
      messaggio_famiglia:r[9], messaggio_ragazzo:r[10], versione:r[11]
    }));
    const test_ragazzi = {primaria:[],medie:[]};
    for (const [id,fascia,testo,ordine,risposta,mare,scoglio,segnale,salta] of righe_(db,'test_ragazzi',9)) {
      if (!['primaria','medie'].includes(fascia) || !id || !testo || !risposta) continue;
      const elenco = test_ragazzi[fascia];
      let q = elenco.find(item => item.id === id);
      if (!q) {
        q = {id, testo, opzioni:[]};
        elenco.push(q);
      }
      const opzione = {testo:risposta, mare};
      if (scoglio) opzione.scoglio = scoglio;
      if (segnale) opzione.segnale = segnale;
      if (salta === true) opzione.salta = true;
      q.opzioni.push(opzione);
    }
    // Consenso alla pubblicazione esplicito per ogni riga. Non esportare campi liberi di lavoro.
    const contatti = righe_(db,'CONTATTI',8)
      .filter(r => r[7] === 'SI' && r[1] && ['nazionale','locale'].includes(r[6]))
      .map(([tipo,nome,telefono,link,orari,note,ambito]) => ({tipo,nome,telefono:String(telefono),link,orari,note,ambito}));
    return json_({categorie,keywords,test_iniziale,regole,attivita,raccomandazioni,segnali,contatti,test_ragazzi});
  } catch (err) {
    console.error(err.message);
    return json_({errore:'Catalogo non disponibile'});
  }
}
