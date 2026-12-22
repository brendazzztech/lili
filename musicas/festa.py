"""Gera a canção original da Festa das Estátuas com três pausas reais."""
from pathlib import Path
import subprocess

import numpy as np

from refrao import BEAT, SR, instrument, mix, singing_word


INTRO = 2
ROUND = 20
ROUNDS = 3
STOP = 14

# A animação do episódio segue estes mesmos tempos em animateParty.
LINES = [
    (0, [('Palma', [(66, .58), (64, .42)], [.49]), ('Palma', [(66, .58), (62, .42)], [.49])]),
    (4, [('Mãos', [(66, .62)], []), ('lá', [(67, .46)], []), ('no', [(69, .46)], []),
         ('alto', [(69, .72), (66, .52)], [.54])]),
    (8, [('Vira', [(66, .46), (67, .4)], [.51]), ('e', [(69, .32)], []),
         ('volta', [(69, .49), (67, .40)], [.54]),
         ('devagar', [(66, .44), (64, .39), (62, .62)], [.29, .58])]),
    (12, [('Estátua', [(69, .40), (74, .51), (69, .51)], [.31, .65])]),
]


def render():
    audio = np.zeros(round((INTRO + ROUND * ROUNDS + 2) * BEAT * SR))
    chorus = np.zeros(round(STOP * BEAT * SR))
    voice = np.zeros_like(chorus)
    for start, line in LINES:
        at = start + .05
        for word, notes, syllables in line:
            mix(voice, singing_word(word, notes, syllables), at)
            at += sum(length for _, length in notes) + .03
    chords = [(50, 62, 66, 69), (43, 62, 67, 71), (45, 61, 64, 69), (50, 62, 66, 74)]
    for tick in range(STOP):
        bass, *notes = chords[tick // 4]
        if tick % 2 == 0:
            mix(chorus, instrument(bass, .74, .13, (1, .23), 5), tick)
        for i, note in enumerate(notes):
            mix(chorus, instrument(note, .69, .041, (1, .29, .17), 6), tick + i * .025)
    chorus += voice * (.71 / max(abs(voice)))
    fade = round(SR * .07)
    chorus[-fade:] *= np.linspace(1, 0, fade)
    for index in range(ROUNDS):
        mix(audio, chorus, INTRO + index * ROUND)
    for at in (0, INTRO + ROUNDS * ROUND):
        for i, note in enumerate((74, 78, 81, 86)):
            mix(audio, instrument(note, .8, .095, (1, .25), 5), at + i * .32)
    path = Path(__file__).with_name('festa-estatuas.mp3')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1',
         '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '96k', str(path)],
        input=np.clip(audio, -.95, .95).astype('<f4').tobytes(), check=True,
    )


if __name__ == '__main__':
    render()
