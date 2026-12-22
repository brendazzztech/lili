"""Síntese em memória para a janela da TV. Não imprime textos recebidos."""
import base64
import io
import json
import re
import sys
import wave
import shutil
import subprocess
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

folder = Path(__file__).parent / ".voz-local"
options = ort.SessionOptions()
options.intra_op_num_threads = 4
session = ort.InferenceSession(str(folder / "kokoro-v1.0.onnx"), options, providers=["CPUExecutionProvider"])
engine = Kokoro.from_session(session, str(folder / "voices-v1.0.bin"))


# A Lili usa apenas os timbres distribuídos com o modelo local.
# Preserve o predomínio do português na prosódia e suavize o timbre.
def timbre_lili():
    base = engine.voices["pf_dora"]
    suave = engine.voices["jf_tebukuro"]
    leve = engine.voices["af_nicole"]
    estilo = base.copy()
    estilo[..., :128] = .36 * base[..., :128] + .49 * suave[..., :128] + .15 * leve[..., :128]
    estilo[..., 128:] = .74 * base[..., 128:] + .22 * suave[..., 128:] + .04 * leve[..., 128:]
    return estilo


TIMBRE = timbre_lili()
ALTURA = 1.055
RITMOS = {"lento": 0.70, "calmo": 0.79, "normal": 0.92}
FFMPEG = shutil.which("ffmpeg") or next((str(p) for p in (
    Path("/opt/homebrew/bin/ffmpeg"), Path("/usr/local/bin/ffmpeg")) if p.is_file()), None)


def speak(text, ritmo="calmo"):
    for letter, name in (("M", "Eme"), ("B", "Bê"), ("C", "Cê")):
        text = text.replace(letter + " de ", name + " de ")
    text = re.sub(r"[\x00-\x1f<>]", " ", text).strip()
    if not text or len(text) > 200 or ritmo not in RITMOS:
        raise ValueError()
    # Palavras isoladas ficam instáveis no modelo. Preserve o contexto e
    # separe só frases completas, com pausa curta antes de uma nova instrução.
    text = text.replace("Oi! Eu sou", "Oi, eu sou").replace("Oi, eu sou a Lili.", "Oi, eu sou a Lili!")
    groups = []
    for part in re.split(r"(?<=[.!?])\s+", text, maxsplit=4):
        if not re.search(r"\w", part):
            continue
        if groups and (len(part) < 16 or len(groups[-1]) < 24):
            groups[-1] += " " + part
        else:
            groups.append(part)
    parts = []
    for phrase in groups:
        if parts:
            parts.append(np.zeros(round(rate * 0.23)))
        audio, rate = engine.create(phrase, voice=TIMBRE, speed=0.91 if FFMPEG else RITMOS[ritmo], lang="pt-br")
        parts.append(audio)
    audio = np.concatenate(parts)
    # O andamento é independente da altura. Suavize a faixa das sibilantes
    # sem esconder as consoantes finais ou alterar o tempo das músicas.
    if FFMPEG:
        filtros = (f"asetrate={round(rate * ALTURA)},aresample={rate},"
                   f"atempo={RITMOS[ritmo] / ALTURA},highpass=f=85,"
                   "equalizer=f=3600:t=q:w=1.1:g=-1.6")
        cmd = [FFMPEG, "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1",
               "-i", "pipe:0", "-af", filtros, "-f", "f32le", "pipe:1"]
        audio = np.frombuffer(subprocess.check_output(cmd, input=audio.astype("<f4").tobytes(), timeout=6), dtype="<f4")
    out = io.BytesIO()
    with wave.open(out, "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", ""))
        wav.writeframes((np.clip(audio, -1, 1) * 30000).astype("<i2").tobytes())
    return out.getvalue()


if __name__ == "__main__":
    for line in sys.stdin:
        try:
            request = json.loads(line)
            audio = speak(**request) if isinstance(request, dict) else speak(request)
            result = base64.b64encode(audio).decode("ascii")
        except Exception:
            result = ""
        print(result, flush=True)
