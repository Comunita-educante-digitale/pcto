"""Registra le frasi dell'assistente con Qwen3-TTS (Apache 2.0), senza servizi a pagamento.

    node scripts/voci/frasi.mjs > frasi.json
    python scripts/voci/genera.py frasi.json public/voce [animale]

Servono ffmpeg, 16 GB di RAM e: pip install qwen-tts soundfile scipy faster-whisper
Le voci sono inventate: `voci.json` le descrive a parole e `riferimenti/` contiene il provino scelto per ognuna,
creato con il modello VoiceDesign. Non imitano nessuna persona reale.
Ogni frase viene ritrascritta con Whisper: se le parole non tornano, si registra di nuovo.
I file gia' presenti non si rifanno; quelli di frasi che non esistono piu' si cancellano.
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
from qwen_tts import Qwen3TTSModel
from scipy.signal import resample_poly

QUI = Path(__file__).parent
VOCI = json.loads((QUI / 'voci.json').read_text(encoding='utf-8'))
PROVE = 5


def parole(testo: str) -> list[str]:
    piano = unicodedata.normalize('NFD', testo.lower())
    return re.findall(r'[a-z0-9]+', ''.join(c for c in piano if not unicodedata.combining(c)))


def ascolta(orecchio: WhisperModel, audio: np.ndarray, hz: int) -> str:
    d = gcd(16000, hz)
    pezzi, _ = orecchio.transcribe(resample_poly(audio, 16000 // d, hz // d).astype('float32'), language='it', beam_size=5)
    return ' '.join(p.text for p in pezzi)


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


def main() -> None:
    frasi = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    uscita = Path(sys.argv[2])
    animali = sys.argv[3:] or list(VOCI)
    modello = Qwen3TTSModel.from_pretrained(
        'Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.float32, attn_implementation='sdpa')
    orecchio = WhisperModel('medium', device='cpu', compute_type='int8')
    dubbi = []
    for animale in animali:
        cartella = uscita / animale
        cartella.mkdir(parents=True, exist_ok=True)
        nomi = {Path(f['file']).name for f in frasi}
        for vecchio in cartella.glob('*.mp3'):
            if vecchio.name not in nomi:
                vecchio.unlink()
        timbro = modello.create_voice_clone_prompt(
            ref_audio=str(QUI / 'riferimenti' / f'{animale}.flac'), ref_text=VOCI[animale]['presentazione'], x_vector_only_mode=False)
        for n, f in enumerate(frasi):
            file = cartella / Path(f['file']).name
            if file.exists():
                continue
            attese = parole(f['testo'])
            migliore = (-1.0, None, 0, '')
            for prova in range(PROVE):
                torch.manual_seed(1000 * prova + n)
                onde, hz = modello.generate_voice_clone(
                    text=f['testo'], language='Italian', voice_clone_prompt=timbro, max_new_tokens=60 + 8 * len(attese))
                audio = np.asarray(onde[0], dtype='float64')
                sentite = parole(ascolta(orecchio, audio, hz))
                voto = difflib.SequenceMatcher(None, attese, sentite).ratio()
                ritmo = len(attese) / (len(audio) / hz)
                if not 1.3 <= ritmo <= 4.3:
                    voto -= 0.2
                if voto > migliore[0]:
                    migliore = (voto, audio, hz, ' '.join(sentite))
                if voto >= 0.97:
                    break
            voto, audio, hz, sentito = migliore
            with tempfile.TemporaryDirectory() as temporanea:
                grezzo = Path(temporanea) / 'a.wav'
                sf.write(grezzo, rifinisci(audio, hz), hz)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(grezzo), '-ac', '1', '-ar', '24000',
                                '-codec:a', 'libmp3lame', '-b:a', '56k', str(file)], check=True)
            print(animale, n + 1, f'voto {voto:.2f} prove {prova + 1}', f['testo'][:60], flush=True)
            if voto < 0.9:
                dubbi.append([animale, f['testo'], sentito])
    print('DA RIASCOLTARE', json.dumps(dubbi, ensure_ascii=False), flush=True)


main()
