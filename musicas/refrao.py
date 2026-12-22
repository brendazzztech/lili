"""Gera o refrão autoral do arco-íris. Requer a voz local, Parselmouth e FFmpeg."""
from pathlib import Path
import subprocess
import sys

import numpy as np
import parselmouth
from parselmouth.praat import call

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from voz import TIMBRE, engine


SR = 24000
BEAT = 60 / 108
INTRO = 2
BAR = 4
REFRAIN = 4 * BAR
REPEATS = 3

# Notas em ré maior. Cada par indica nota MIDI e duração em tempos.
QUESTAO = [('Cadê', [(66, .5), (69, .75)]), ('a', [(67, .45)]), ('cor', [(66, 1.25)])]
PROCURA = [('Vamos', [(66, .58), (66, .42)]), ('procurar', [(64, .47), (66, .53), (62, 1.35)])]
BRILHO = [('Faz', [(69, .55)]), ('a', [(67, .45)]), ('cor', [(66, .57)]), ('brilhar', [(64, .43), (62, 1.38)])]
CORES = {
    'azul': [(66, .55), (69, 1.05)],
    'amarelo': [(66, .34), (66, .34), (69, .53), (67, .39)],
    'vermelho': [(66, .49), (69, .65), (67, .46)],
}
DIVISOES = {
    'Cadê': [.45], 'Vamos': [.46], 'procurar': [.28, .57],
    'azul': [.30], 'amarelo': [.15, .37, .69], 'vermelho': [.34, .73],
    'voltou': [.44], 'brilhar': [.43],
}
FONEMAS = {'a': 'a', 'Faz': 'fˈaz'}


def frequency(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def mix(destination, snippet, when, beat=BEAT):
    start = round(when * beat * SR)
    length = min(len(snippet), len(destination) - start)
    destination[start:start + length] += snippet[:length]


def singing_word(word, notes, syllables=None, beat=BEAT):
    """Ajusta a voz às notas preservando o timbre e a articulação da palavra."""
    phonemes = FONEMAS.get(word) or engine.tokenizer.phonemize(word, 'pt-br')
    voice, _ = engine.create(phonemes, voice=TIMBRE, speed=.91, is_phonemes=True)
    sound = parselmouth.Sound(voice, sampling_frequency=SR)
    duration = sound.duration
    manipulation = call(sound, 'To Manipulation', .01, 120, 600)
    pitch = call('Create PitchTier', word, 0, duration)
    tempo = call('Create DurationTier', word, 0, duration)
    edges = np.array([0, *(DIVISOES.get(word, []) if syllables is None else syllables), 1]) * duration
    for start, end, (midi, beats) in zip(edges[:-1], edges[1:], notes, strict=True):
        frequency_hz = frequency(midi)
        margin = min(.012, (end - start) / 5)
        ratio = beats * beat / (end - start)
        for time in (start + margin, end - margin):
            call(pitch, 'Add point', time, frequency_hz)
            call(tempo, 'Add point', time, ratio)
    call([pitch, manipulation], 'Replace pitch tier')
    call([tempo, manipulation], 'Replace duration tier')
    data = call(manipulation, 'Get resynthesis (overlap-add)').values[0]
    length = round(sum(beats for _, beats in notes) * beat * SR)
    data = np.pad(data[:length], (0, max(0, length - len(data))))
    edge = np.minimum(np.arange(length), np.arange(length)[::-1])
    return data * np.clip(edge / (SR * .009), 0, 1)


def instrument(midi, length, level, harmonics, decay, beat=BEAT):
    time = np.arange(round(beat * SR * length)) / SR
    phase = 2 * np.pi * frequency(midi) * time
    wave = sum(weight * np.sin((i + 1) * phase) for i, weight in enumerate(harmonics))
    envelope = np.minimum(time * 110, 1) * np.exp(-decay * time)
    envelope *= np.clip((time[-1] - time) / .07, 0, 1)
    return wave * envelope * level


def accompaniment():
    music = np.zeros(round((INTRO + REPEATS * REFRAIN + 1) * BEAT * SR))
    chords = [(50, 57, 62, 66), (47, 59, 62, 66), (43, 55, 59, 62), (45, 57, 61, 64)]
    for i, note in enumerate((74, 76, 78, 81)):
        mix(music, instrument(note, .6, .065, (1, .14, .22), 6), i * .5)
    for bar in range(REPEATS * len(chords)):
        at = INTRO + bar * BAR
        bass, *upper = chords[bar % len(chords)]
        for beat in range(BAR):
            if beat % 2 == 0:
                mix(music, instrument(bass, 1.4, .10, (1, .2), 3), at + beat)
            for j, note in enumerate(upper):
                mix(music, instrument(note + 12, .72, .031, (1, .21, .12), 6), at + beat + .035 * j)
            if beat % 2 == 1:
                mix(music, instrument(86, .24, .023, (1, 0, .25), 23), at + beat)
    end = INTRO + REPEATS * REFRAIN
    for note in (50, 66, 69, 74):
        mix(music, instrument(note, 1, .052, (1, .11), 5.4), end)
    return music


def render_refrains():
    backing = accompaniment()
    cache = {}
    for color, score in CORES.items():
        vocals = np.zeros_like(backing)
        returned = [(color, score), ('voltou', [(67, .54), (69, 1.19)])]
        for index, line in enumerate((QUESTAO, PROCURA, returned, BRILHO)):
            beat = INTRO + index * BAR + .06
            for word, notes in line:
                key = (word, tuple(notes))
                if key not in cache:
                    cache[key] = singing_word(word, notes)
                sound = cache[key]
                for repeat in range(REPEATS):
                    mix(vocals, sound, beat + repeat * REFRAIN)
                beat += sum(length for _, length in notes) + .035
        vocals *= .72 / max(abs(vocals))
        delay = round(SR * .047)
        final = backing + vocals
        final[delay:] += .065 * vocals[:-delay]
        path = Path(__file__).with_name('refrao-' + color + '.mp3')
        subprocess.run(
            ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1',
             '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '96k', str(path)],
            input=np.clip(final, -.95, .95).astype('<f4').tobytes(), check=True,
        )


if __name__ == '__main__':
    render_refrains()
