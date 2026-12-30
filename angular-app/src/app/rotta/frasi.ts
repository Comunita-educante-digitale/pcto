import { StatoAssistente, daLeggere, indicazione } from './consigliere';

const base: StatoAssistente = {fase:'',letti:0,aBordo:false,settimanaInCorso:false,senzaClasse:'',classeInVista:false,aree:0,
  domandeAdulti:false,consiglio:false,missioni:0,senzaIncarico:0,attesa:false,errore:false,settimanaFinita:false,scadenza:'',
  pagineLette:false,foglioVuoto:false,regalo:false,livello:false,abitudiniPrima:false,consigli:0,daRipassare:false};
const fasi = ['equipaggio','sondaggio','consigliate','scelta','abitudini','missioni','proposta','attiva','scansione','verifica','bilancio','esito','livello','altro','trovate'];

/** Tutte le frasi che l'assistente può dire a voce: servono per registrarle e per controllare che non ne manchi una. */
export function tutteLeFrasi(): string[] {
  const varianti: Partial<StatoAssistente>[] = [{},{aBordo:true},{settimanaInCorso:true},{senzaClasse:'Figlio'},{senzaClasse:'Figlio',classeInVista:true},
    {aree:1},{aree:3},{domandeAdulti:true},{consiglio:true},...[1,3,4,5,6].map(missioni => ({missioni})),{senzaIncarico:1},{attesa:true},{errore:true},
    {settimanaFinita:true},{pagineLette:true},{foglioVuoto:true},{regalo:true},{livello:true},
    {abitudiniPrima:true},{abitudiniPrima:true,domandeAdulti:true},{consigli:1},{daRipassare:true}];
  const frasi = fasi.flatMap(fase => [0,1,2].flatMap(letti => varianti.map(v => {
    const d = indicazione({...base,...v,fase,letti});
    return d ? daLeggere(d) : '';
  })));
  return [...new Set(frasi)].filter(Boolean);
}
