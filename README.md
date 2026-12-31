# Mappa del funzionamento di Rotta Digitale

Mappa interattiva di schermate, scelte e missioni. È **documentazione**, separata dall'app: questo ramo non contiene
codice di Rotta Digitale e l'app non usa questi file.

- Mappa pubblicata: https://comunita-educante-digitale.github.io/pcto/mappa-funzionamento/
- App descritta: ramo `rotta-digitale-usabile`, com'era il 30 dicembre 2026 (commit `f61baa6`).

La mappa non si aggiorna da sola: se cambia l'app, vanno aggiornati i file in `sorgenti/`.

| File | Contenuto |
|---|---|
| `mappa-funzionamento/index.html` | La mappa, in un solo file. Si apre anche con un doppio clic, senza Internet. |
| `sorgenti/flusso.py` | Schermate, decisioni e frecce della vista «Flusso», con i testi dei dettagli. |
| `sorgenti/missioni.json` | Le 8 aree e le 89 missioni della vista «Aree e missioni». |
| `sorgenti/modello.html` | Aspetto e comandi della pagina. |
| `sorgenti/costruisci.py` | Dispone i nodi, calcola le frecce, controlla i conteggi e scrive `index.html`. |

Dopo una modifica: `python sorgenti/costruisci.py` (Python 3.10 o successivo, nessuna libreria).

`index.html` si pubblica con lo stesso `deploy.yml` degli altri rami, che deve restare identico su tutti.
