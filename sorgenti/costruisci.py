"""Costruisce mappa-funzionamento/index.html: dispone i nodi, calcola il percorso delle frecce e unisce tutto nel modello.

    python sorgenti/costruisci.py      (Python 3.10 o successivo, nessuna libreria)
"""
import heapq
import json
import math
from pathlib import Path

from flusso import FASCE, FASI, FRECCE, NODI

QUI = Path(__file__).parent
G = 20                 # passo della griglia
COL, RIGA = 380, 180   # distanza tra colonne e tra righe
MARGINE = 60
TITOLO = 130           # altezza riservata al titolo della fase


def a_capo(testo, massimo):
    righe, corrente = [], ""
    for parola in testo.split():
        if corrente and len(corrente) + 1 + len(parola) > massimo:
            righe.append(corrente)
            corrente = parola
        else:
            corrente = (corrente + " " + parola).strip()
    return righe + [corrente]


def griglia(v):
    return round(v / G) * G


# --- Nodi ---------------------------------------------------------------------------------------------------------
for nodo in NODI:
    nodo["righe"] = a_capo(nodo["testo"], 16 if nodo["forma"] == "D" else 20)
    if nodo["forma"] == "D":
        nodo["w"], nodo["h"] = 280, 200
    else:
        nodo["w"], nodo["h"] = 240, nodo.pop("alto") or (80 if len(nodo["righe"]) < 3 else 120)
per_id = {nodo["id"]: nodo for nodo in NODI}
assert len(per_id) == len(NODI)

riquadri = {}
alto = 0
for fascia in FASCE:
    nodi = [x for x in NODI if x["fase"] in fascia]
    sopra = min(x["riga"] * RIGA - x["h"] / 2 for x in nodi)
    for x in nodi:
        x["x"] = griglia(200 + x["col"] * COL)
        x["y"] = griglia(alto + TITOLO + MARGINE + x["riga"] * RIGA - sopra)
    basso = max(x["y"] + x["h"] / 2 for x in nodi) + MARGINE
    for fase in fascia:
        propri = [x for x in nodi if x["fase"] == fase]
        sinistra = min(x["x"] - x["w"] / 2 for x in propri) - MARGINE
        destra = max(x["x"] + x["w"] / 2 for x in propri) + MARGINE
        riquadri[fase] = [griglia(sinistra), griglia(alto), griglia(destra - sinistra), griglia(basso - alto)]
    alto = griglia(basso + 260)

# --- Percorsi delle frecce ----------------------------------------------------------------------------------------
X0, Y0 = -400, -260
X1 = max(r[0] + r[2] for r in riquadri.values()) + 400
Y1 = max(r[1] + r[3] for r in riquadri.values()) + 200
NX, NY = int((X1 - X0) / G) + 1, int((Y1 - Y0) / G) + 1


def cella(x, y):
    return int(round((x - X0) / G)), int(round((y - Y0) / G))


bloccate, vicine = set(), {}
for nodo in NODI:
    sx, sy = cella(nodo["x"] - nodo["w"] / 2, nodo["y"] - nodo["h"] / 2)
    dx, dy = cella(nodo["x"] + nodo["w"] / 2, nodo["y"] + nodo["h"] / 2)
    for i in range(sx, dx + 1):
        for j in range(sy, dy + 1):
            bloccate.add((i, j))
    for i in range(sx - 1, dx + 2):
        for j in range(sy - 1, dy + 2):
            vicine[i, j] = 2
for x, y, w, _ in riquadri.values():
    for i in range(cella(x, y)[0], cella(x + w * .8, y)[0]):
        for j in range(cella(x, y)[1], cella(x, y + 100)[1] + 1):
            vicine[i, j] = 30

DIR = {"R": (1, 0), "L": (-1, 0), "B": (0, 1), "T": (0, -1)}
OPPOSTA = {"R": "L", "L": "R", "T": "B", "B": "T"}


def attacchi(nodo):
    """Punti da cui può partire o arrivare una freccia: (lato, punto sul bordo, cella appena fuori)."""
    esiti = []
    w, h = nodo["w"], nodo["h"]
    for lato, (vx, vy) in DIR.items():
        lungo = (h if vx else w) / 2
        for scarto in [0, 20, -20, 40, -40, 60, -60, 80, -80]:
            if abs(scarto) > lungo - 20 + (1 if nodo["forma"] != "D" else -20):
                continue
            profondo = (w if vx else h) / 2
            if nodo["forma"] == "D":
                bordo = profondo * (1 - abs(scarto) / lungo)
            elif nodo["forma"] == "O" and vx:
                bordo = profondo - (h / 2 - math.sqrt(max(0, (h / 2) ** 2 - scarto ** 2)))
            else:
                bordo = profondo
            x, y = nodo["x"], nodo["y"]
            punto = (x + vx * bordo + (0 if vx else scarto), y + vy * bordo + (scarto if vx else 0))
            fuori = (x + vx * (profondo + G) + (0 if vx else scarto), y + vy * (profondo + G) + (scarto if vx else 0))
            esiti.append((lato, scarto, punto, cella(*fuori)))
    return esiti


def affollato(nodo, lato, scarto):
    """Una freccia per punto, e se possibile un po' di spazio dalla vicina, così ci stanno le etichette."""
    presi = occupati.get((nodo["id"], lato), ())
    return (200 if scarto in presi else 0) + sum(6 for s in presi if abs(s - scarto) == 20)


PREFERENZE = {
    "avanti": ({"R": 0, "T": 8, "B": 8, "L": 60}, {"L": 0, "T": 8, "B": 8, "R": 60}),
    "aiuto": ({"R": 0, "T": 8, "B": 8, "L": 60}, {"L": 0, "T": 8, "B": 8, "R": 60}),
    "ritorno": ({"B": 0, "T": 0, "L": 30, "R": 60}, {"B": 0, "T": 0, "R": 25, "L": 40}),
}
usate = {}        # cella -> insieme di orientamenti già occupati ('o' orizzontale, 'v' verticale)
occupati = {}     # (nodo, lato) -> scarti già usati


def percorso(freccia):
    da, a = per_id[freccia["da"]], per_id[freccia["a"]]
    costi_da, costi_a = PREFERENZE[freccia["tipo"]]
    coda, visti, prima = [], {}, {}
    arrivi = {}
    for lato, scarto, punto, fuori in attacchi(a):
        costo = costi_a[lato] + abs(scarto) * .04 + affollato(a, lato, scarto)
        stato = (*fuori, OPPOSTA[lato])
        if stato not in arrivi or arrivi[stato][0] > costo:
            arrivi[stato] = (costo, lato, scarto, punto)
    for lato, scarto, punto, fuori in attacchi(da):
        costo = costi_da[lato] + abs(scarto) * .04 + affollato(da, lato, scarto)
        stato = (*fuori, lato)
        if fuori in bloccate:
            continue
        if costo < visti.get(stato, 1e9):
            visti[stato] = costo
            prima[stato] = (None, lato, scarto, punto)
            heapq.heappush(coda, (costo, stato))
    cx, cy = cella(a["x"], a["y"])

    def stima(i, j):
        return max(0, abs(i - cx) - a["w"] / 2 / G - 1) + max(0, abs(j - cy) - a["h"] / 2 / G - 1)

    coda = [(c + stima(s[0], s[1]), s) for c, s in coda]
    heapq.heapify(coda)
    migliore = (1e9, None)
    while coda:
        totale, stato = heapq.heappop(coda)
        if totale >= migliore[0]:
            break
        costo = visti[stato]
        i, j, verso = stato
        if stato in arrivi and costo + arrivi[stato][0] < migliore[0]:
            migliore = (costo + arrivi[stato][0], stato)
        for nuovo, (vx, vy) in DIR.items():
            if nuovo == OPPOSTA[verso]:
                continue
            p, q = i + vx, j + vy
            if not (0 <= p < NX and 0 <= q < NY) or (p, q) in bloccate:
                continue
            passo = 1 + vicine.get((p, q), 0) + (0 if nuovo == verso else 7)
            orientamento = "o" if vx else "v"
            for gia in usate.get((p, q), ()):
                passo += 45 if gia == orientamento else 5
            if nuovo != verso:
                passo += 25 * len(usate.get((i, j), ()))
            futuro = costo + passo
            s = (p, q, nuovo)
            if futuro < visti.get(s, 1e9) - 1e-9:
                visti[s] = futuro
                prima[s] = (stato,)
                heapq.heappush(coda, (futuro + stima(p, q), s))
    assert migliore[1], freccia
    stato = migliore[1]
    _, lato_a, scarto_a, punto_a = arrivi[stato]
    celle = []
    while True:
        celle.append(stato)
        p = prima[stato]
        if p[0] is None:
            _, lato_da, scarto_da, punto_da = p
            break
        stato = p[0]
    celle.reverse()
    occupati.setdefault((da["id"], lato_da), set()).add(scarto_da)
    occupati.setdefault((a["id"], lato_a), set()).add(scarto_a)
    for k, (i, j, verso) in enumerate(celle):
        usate.setdefault((i, j), set()).add("o" if verso in "LR" else "v")
        if k + 1 < len(celle):
            usate[i, j].add("o" if celle[k + 1][2] in "LR" else "v")
    punti = [punto_da] + [(X0 + i * G, Y0 + j * G) for i, j, _ in celle] + [punto_a]
    puliti = [punti[0]]
    for k in range(1, len(punti) - 1):
        (ax, ay), (bx, by), (cx2, cy2) = puliti[-1], punti[k], punti[k + 1]
        if abs((bx - ax) * (cy2 - by) - (by - ay) * (cx2 - bx)) > 1e-6:
            puliti.append(punti[k])
    return puliti + [punti[-1]]


def distanza(freccia):
    da, a = per_id[freccia["da"]], per_id[freccia["a"]]
    return abs(da["x"] - a["x"]) + abs(da["y"] - a["y"]) + (400 if freccia["tipo"] == "ritorno" else 0)


for freccia in sorted(FRECCE, key=distanza):
    freccia["punti"] = percorso(freccia)

# --- Etichette ----------------------------------------------------------------------------------------------------
def tocca(r, s, aria=0):
    return r[0] < s[0] + s[2] + aria and s[0] < r[0] + r[2] + aria and r[1] < s[1] + s[3] + aria and s[1] < r[1] + r[3] + aria


def larghezza(riga):
    """Larghezza stimata a 17 px in grassetto: le maiuscole e la m occupano di più, i, l e la punteggiatura di meno."""
    return sum(12.5 if c in "MWmw" else 11.6 if c.isupper() else 5.6 if c in "iljtrf’'.,: " else 10 for c in riga)


ingombri = [(x["x"] - x["w"] / 2, x["y"] - x["h"] / 2, x["w"], x["h"]) for x in NODI]
titoli = [(x, y, min(w, 40 * len(FASI[f])), 90) for f, (x, y, w, h) in riquadri.items()]
segmenti = []
for indice, freccia in enumerate(FRECCE):
    for p, q in zip(freccia["punti"], freccia["punti"][1:]):
        segmenti.append((indice, (min(p[0], q[0]), min(p[1], q[1]), abs(p[0] - q[0]), abs(p[1] - q[1]))))
etichette = []
problemi = []
for indice, freccia in sorted(enumerate(FRECCE), key=lambda t: len(t[1]["testo"])):
    if not freccia["testo"]:
        continue
    scelta = None
    for massimo in (18, 14, 24, 34):
        righe = a_capo(freccia["testo"], massimo)
        w, h = max(larghezza(r) for r in righe) + 18, len(righe) * 21 + 8
        percorsa = 0
        for p, q in zip(freccia["punti"], freccia["punti"][1:]):
            lunga = math.dist(p, q)
            for passo in range(0, int(lunga) + 1, 10):
                x, y = p[0] + (q[0] - p[0]) * passo / max(lunga, 1), p[1] + (q[1] - p[1]) * passo / max(lunga, 1)
                r = (x - w / 2, y - h / 2, w, h)
                if any(tocca(r, s, 2) for s in ingombri + etichette + titoli):
                    continue
                coperti = sum(1 for altro, s in segmenti if altro != indice and tocca(r, s))
                voto = percorsa + passo + coperti * 260
                if scelta is None or voto < scelta[0]:
                    scelta = (voto, righe, r, coperti)
            percorsa += lunga
        if scelta and scelta[3] == 0:
            break
    if scelta is None:
        problemi.append(("senza posto", freccia["da"], freccia["a"], freccia["testo"]))
        continue
    if scelta[3]:
        problemi.append((f"copre {scelta[3]} frecce", freccia["da"], freccia["a"], freccia["testo"]))
    freccia["etichetta"] = {"righe": scelta[1], "r": [round(v, 1) for v in scelta[2]]}
    etichette.append(scelta[2])

# --- Controlli ----------------------------------------------------------------------------------------------------
dati = json.loads((QUI / "missioni.json").read_text(encoding="utf-8"))
missioni = dati["missioni"]
assert [m["id"] for m in missioni] == list(range(89))
assert sum(len(m["sblocchi"]) > 1 for m in missioni) == 17
for x, y in ((a, b) for k, a in enumerate(ingombri) for b in ingombri[k + 1:]):
    assert not tocca(x, y), ("nodi sovrapposti", x, y)
collegati = {f["da"] for f in FRECCE} | {f["a"] for f in FRECCE}
for nodo in NODI:
    assert (nodo["id"] in collegati) != (nodo["fase"] == "SEP"), nodo["id"]
    if nodo["forma"] == "D":
        uscite = [f for f in FRECCE if f["da"] == nodo["id"]]
        assert len(uscite) >= 2 and all(f["testo"] for f in uscite), nodo["id"]
sovrapposte = 0
for k, (i, r) in enumerate(segmenti):
    for j, s in segmenti[k + 1:]:
        if i != j and (r[2] == 0) == (s[2] == 0):
            comune = min(r[0] + r[2], s[0] + s[2]) - max(r[0], s[0]) + min(r[1] + r[3], s[1] + s[3]) - max(r[1], s[1])
            sovrapposte += comune > 1 and tocca(r, s, .5)
print(len(NODI), "nodi,", len(FRECCE), "frecce, tratti sovrapposti:", sovrapposte)
print("etichette da rivedere:", problemi)
assert not any(p[0] == "senza posto" for p in problemi)

for nodo in NODI:
    for chiave in ("col", "riga", "alto"):
        nodo.pop(chiave, None)
uscita = {
    "fasi": [{"id": k, "nome": v, "r": riquadri[k]} for k, v in FASI.items()],
    "nodi": NODI,
    "frecce": FRECCE,
    **dati,
}
modello = (QUI / "modello.html").read_text(encoding="utf-8")
testo = json.dumps(uscita, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
destinazione = QUI.parent / "mappa-funzionamento" / "index.html"
destinazione.parent.mkdir(exist_ok=True)
destinazione.write_text(modello.replace("/*DATI*/null", testo), encoding="utf-8", newline="\n")
print(destinazione, destinazione.stat().st_size)
