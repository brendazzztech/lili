"""Síntese em memória para a janela da TV. Não imprime textos recebidos."""
import base64
import io
import json
import re
import sys
import wave
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

folder = Path(__file__).parent / ".voz-local"
options = ort.SessionOptions()
options.intra_op_num_threads = 4
session = ort.InferenceSession(str(folder / "kokoro-v1.0.onnx"), options, providers=["CPUExecutionProvider"])
engine = Kokoro.from_session(session, str(folder / "voices-v1.0.bin"))


# Mistura de timbres do próprio modelo, preservando a fonetização em português.
timbre = engine.voices['pf_dora'] * 0.48 + engine.voices['af_heart'] * 0.52


def speak(text):
    for letter, name in (("M", "Eme"), ("B", "Bê"), ("C", "Cê")):
        text = text.replace(letter + " de ", name + " de ")
    text = re.sub(r"[\x00-\x1f<>]", " ", text).strip()
    if not text or len(text) > 200:
        raise ValueError()
    audio, rate = engine.create(text, voice=timbre, speed=0.91, lang="pt-br")
    out = io.BytesIO()
    with wave.open(out, "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", ""))
        wav.writeframes((np.clip(audio, -1, 1) * 30000).astype("<i2").tobytes())
    return out.getvalue()


if __name__ == "__main__":
    for line in sys.stdin:
        try:
            result = base64.b64encode(speak(json.loads(line))).decode("ascii")
        except Exception:
            result = ""
        print(result, flush=True)
