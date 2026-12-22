"""Gera três voltas de uma contagem cantada a 90 BPM."""
from pathlib import Path
import subprocess

import numpy as np

from refrao import SR, instrument, mix, singing_word


BEAT = 60 / 90
INTRO = 2
ROUND = 16
REPEATS = 3
WORDS = [
    (0, 'Um', [(62, 1.18)], []),
    (4, 'Dois', [(66, 1.18)], []),
    (8, 'Três', [(69, 1.18)], []),
    (12, 'Três', [(69, .69)], []),
    (12.75, 'no', [(67, .39)], []),
    (13.2, 'piquenique', [(66, .38), (64, .37), (66, .47), (62, .48)], [.19, .42, .73]),
]


def render():
    phrase = np.zeros(round(ROUND * BEAT * SR))
    voice = np.zeros_like(phrase)
    for at, word, notes, syllables in WORDS:
        mix(voice, singing_word(word, notes, syllables, BEAT), at + .035, BEAT)
    chords = [(50, 62, 66, 69), (43, 62, 67, 71), (45, 61, 64, 69), (50, 62, 66, 74)]
    for bar, (bass, *upper) in enumerate(chords):
        at = bar * 4
        mix(phrase, instrument(bass, 1.5, .14, (1, .22), 3, BEAT), at, BEAT)
        for tick in range(1, 4):
            for index, note in enumerate(upper):
                mix(phrase, instrument(note, .68, .036, (1, .19, .16), 5, BEAT), at + tick + .03 * index, BEAT)
    phrase += voice * (.73 / max(abs(voice)))
    end = INTRO + REPEATS * ROUND
    audio = np.zeros(round((end + 2) * BEAT * SR))
    for repeat in range(REPEATS):
        mix(audio, phrase, INTRO + repeat * ROUND, BEAT)
    for at in (0, end):
        for i, note in enumerate((74, 78, 81)):
            mix(audio, instrument(note, .63, .09, (1, .22), 6, BEAT), at + i * .43, BEAT)
    path = Path(__file__).with_name('piquenique.mp3')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1',
         '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '96k', str(path)],
        input=np.clip(audio, -.95, .95).astype('<f4').tobytes(), check=True,
    )


if __name__ == '__main__':
    render()
