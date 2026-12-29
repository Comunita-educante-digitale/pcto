"""Registra le frasi dell'assistente con voci di bambini inventate, senza servizi a pagamento.

    node scripts/voci/frasi.mjs > frasi.json
    python scripts/voci/genera.py frasi.json public/voce [animale] [parte/parti]

Motori (`motore` in voci.json), da installare in due ambienti separati, Python 3.11:
    voxcpm      pip install voxcpm soundfile scipy faster-whisper torch==2.8.0 torchaudio==2.8.0      (Apache 2.0)
    chatterbox  pip install chatterbox-tts soundfile scipy faster-whisper "setuptools<81"             (MIT)
Servono anche ffmpeg e 16 GB di RAM. Senza scheda grafica un animale richiede ore: si puo' dividere, per esempio con 1/3.
Le voci non appartengono a nessun bambino reale: `voci.json` le descrive a parole e `riferimenti/` contiene il provino
scelto per ognuna, creato da VoxCPM2 partendo dalla sola descrizione.
Ogni frase viene ritrascritta con Whisper e se ne misura l'altezza: se le parole non tornano, o la voce
si allontana da quella del provino, si registra di nuovo.
I file gia' presenti non si rifanno (per cambiare voce, cancellarli); quelli di frasi che non esistono piu' si cancellano.
"""
import difflib
import json
import re
import subprocess
import sys
import tempfile
import unicodedata
from math import gcd
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from faster_whisper import WhisperModel
from scipy.signal import resample_poly

QUI = Path(__file__).parent
VOCI = json.loads((QUI / 'voci.json').read_text(encoding='utf-8'))
PROVE = 7


def parole(testo: str) -> list[str]:
    piano = unicodedata.normalize('NFD', testo.lower())
    return re.findall(r'[a-z0-9]+', ''.join(c for c in piano if not unicodedata.combining(c)))


def ricampiona(audio: np.ndarray, hz: int, nuovi: int) -> np.ndarray:
    d = gcd(nuovi, hz)
    return resample_poly(audio, nuovi // d, hz // d)


def ascolta(orecchio: WhisperModel, audio: np.ndarray, hz: int) -> str:
    pezzi, _ = orecchio.transcribe(ricampiona(audio, hz, 16000).astype('float32'), language='it', beam_size=5)
    return ' '.join(p.text for p in pezzi)


def altezza(audio: np.ndarray, hz: int) -> float:
    """Altezza mediana della voce in Hz (autocorrelazione sui tratti sonori)."""
    audio = ricampiona(audio, hz, 16000)
    lungo, passo = 640, 320
    finestre = [audio[i:i + lungo] for i in range(0, len(audio) - lungo, passo)]
    forza = np.array([np.sqrt((f ** 2).mean()) for f in finestre])
    note = []
    for finestra, f in zip(finestre, forza):
        if f < forza.max() * 0.15:
            continue
        finestra = (finestra - finestra.mean()) * np.hanning(lungo)
        eco = np.correlate(finestra, finestra, 'full')[lungo - 1:]
        eco = eco / eco[0] / (1 - np.arange(lungo) / lungo)
        tratto = eco[32:200]  # da 500 a 80 Hz
        cime = [k for k in range(1, len(tratto) - 1) if tratto[k - 1] < tratto[k] >= tratto[k + 1]]
        alte = [k for k in cime if tratto[k] > 0.9 * max(tratto[c] for c in cime)]
        if alte and tratto[alte[0]] > 0.5:
            note.append(16000 / (alte[0] + 32))
    return float(np.median(note)) if note else 0.0


def rifinisci(audio: np.ndarray, hz: int) -> np.ndarray:
    """Via i silenzi ai bordi e volume uguale per tutte le frasi."""
    passo = hz // 100
    forza = np.array([np.sqrt((audio[i:i + passo] ** 2).mean()) for i in range(0, len(audio) - passo, passo)])
    voce = np.flatnonzero(forza > max(forza.max() * 0.03, 0.002))
    audio = audio[max(0, (voce[0] - 5) * passo):(voce[-1] + 18) * passo]
    piena = forza[forza > forza.max() * 0.1]
    audio = audio * (0.11 / np.sqrt((piena ** 2).mean()))
    picco = np.abs(audio).max()
    audio = audio * min(1, 0.89 / picco)
    sfuma = np.linspace(0, 1, passo)
    audio[:passo] *= sfuma
    audio[-passo:] *= sfuma[::-1]
    return np.concatenate([audio, np.zeros(hz // 10)])


def prepara(voce: dict, provino: str):
    """Carica il motore e restituisce una funzione testo -> (audio, hz)."""
    if voce['motore'] == 'voxcpm':
        from voxcpm import VoxCPM
        modello = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False)
        return lambda testo: (modello.generate(
            text=testo, prompt_wav_path=provino, prompt_text=voce['provino'], reference_wav_path=provino,
            cfg_value=2.0, inference_timesteps=10), modello.tts_model.sample_rate)
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    try:
        modello = ChatterboxMultilingualTTS.from_pretrained(device='cpu', t3_model='v3')
    except TypeError:
        modello = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    return lambda testo: (modello.generate(
        testo, language_id='it', audio_prompt_path=provino, exaggeration=0.6, cfg_weight=0.4).squeeze().cpu().numpy(), modello.sr)


def registra(animale: str, frasi: list, nomi: set, uscita: Path, orecchio: WhisperModel, temporanea: Path) -> list:
    cartella = uscita / animale
    cartella.mkdir(parents=True, exist_ok=True)
    for vecchio in cartella.glob('*.mp3'):
        if vecchio.name not in nomi:
            vecchio.unlink()
    campione, hz_campione = sf.read(QUI / 'riferimenti' / f'{animale}.flac')
    provino = temporanea / f'{animale}.wav'
    sf.write(provino, campione, hz_campione)
    base = VOCI[animale].get('altezza') or altezza(campione, hz_campione)
    print(animale, f'altezza del provino {base:.0f} Hz', flush=True)
    parla = prepara(VOCI[animale], str(provino))
    dubbi = []
    for n, f in enumerate(frasi):
        file = cartella / Path(f['file']).name
        if file.exists():
            continue
        attese = parole(f['testo'])
        migliore = (-9.0, None, 0, '', 0.0)
        for prova in range(PROVE):
            torch.manual_seed(1000 * prova + n + 7)
            np.random.seed(1000 * prova + n + 7)
            onda, hz = parla(f['testo'])
            audio = np.asarray(onda, dtype='float64').squeeze()
            sentite = parole(ascolta(orecchio, audio, hz))
            voto = difflib.SequenceMatcher(None, ' '.join(attese), ' '.join(sentite)).ratio()
            ritmo = len(attese) / (len(audio) / hz)
            if not 1.3 <= ritmo <= 4.6:
                voto -= 0.2
            nota = altezza(audio, hz)
            scarto = 12 * abs(np.log2(max(nota, 1) / base))
            if scarto > 2:
                voto -= 0.05 * (scarto - 2)
            if voto > migliore[0]:
                migliore = (voto, audio, hz, ' '.join(sentite), nota)
            if voto >= 0.97:
                break
        voto, audio, hz, sentito, nota = migliore
        grezzo = temporanea / 'frase.wav'
        sf.write(grezzo, rifinisci(audio, hz), hz)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(grezzo), '-ac', '1', '-ar', '24000',
                        '-codec:a', 'libmp3lame', '-b:a', '56k', str(file)], check=True)
        print(animale, f'voto {voto:.2f} prove {prova + 1} {nota:.0f} Hz {len(audio) / hz:.1f} s', f['testo'][:60], flush=True)
        if voto < 0.93:
            dubbi.append([animale, f['testo'], sentito, round(voto, 2), round(nota)])
    return dubbi


def main() -> None:
    frasi = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    animali = [a for a in sys.argv[3:] if a in VOCI] or list(VOCI)
    parte, parti = next((map(int, a.split('/')) for a in sys.argv[3:] if '/' in a), (1, 1))
    nomi = {Path(f['file']).name for f in frasi}
    orecchio = WhisperModel('medium', device='cpu', compute_type='int8')
    dubbi = []
    with tempfile.TemporaryDirectory() as temporanea:
        for animale in animali:
            dubbi += registra(animale, frasi[parte - 1::parti], nomi, Path(sys.argv[2]), orecchio, Path(temporanea))
    print('DA RIASCOLTARE', json.dumps(dubbi, ensure_ascii=False), flush=True)


main()
