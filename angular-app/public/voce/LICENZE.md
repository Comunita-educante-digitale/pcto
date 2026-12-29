# Voci dell'assistente

Sembrano voci di bambini, ma sono artificiali: nessun bambino è stato registrato e non imitano nessuna persona reale.
Nascono da una descrizione a parole (`angular-app/scripts/voci/voci.json`).

- Coco, Tina e Nino: VoxCPM2 (openbmb/VoxCPM2, licenza Apache 2.0).
- Otto: Chatterbox Multilingual (Resemble AI, licenza MIT), a partire da un provino creato con VoxCPM2.
  Chatterbox inserisce negli audio una filigrana inudibile che li segnala come artificiali.

Per rifarle: `angular-app/scripts/voci/genera.py`.
