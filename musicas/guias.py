"""Adiciona breves instruções faladas aos instrumentos de compor.py."""
import io
import sys
import subprocess
import wave
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from voz import speak
from compor import SR, songs, song

guides = {
 'estatua':[(0,'Parou a música? Vire estátua!'),(9.4,'Vire estátua!'),(16,'Mãos lá em cima!'),(25.4,'Vire estátua!'),(32,'Vamos dançar!'),(41.4,'Vire estátua!')],
 'passinhos':[(0,'Vem dançar comigo!'),(4,'Dois passinhos pra cá.'),(8,'E dois pra lá!'),(16,'Dois pra cá!'),(20,'Dois pra lá!'),(32,'Agora, do seu jeitinho!')],
 'balanco':[(0,'Vamos flutuar como uma nuvem?'),(6,'Bem devagar.'),(12,'Balance os braços.'),(24,'Um, dois, três.'),(30,'Um, dois, três.'), (33,'Que lindo!')]
}
cache={}
for item in songs:
    song(*item)
    name,bpm=item[:2]
    path=Path(__file__).with_name(name+'.mp3')
    music=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-f','f32le','-']),dtype='<f4').copy()
    end = 0
    for beat,phrase in guides[name]:
        if phrase not in cache:
            with wave.open(io.BytesIO(speak(phrase))) as stream:
                x=np.frombuffer(stream.readframes(stream.getnframes()),dtype='<i2').astype(float)
            cache[phrase]=np.interp(np.arange(0,len(x),24000/SR),np.arange(len(x)),x)/max(abs(x))*.83
        data=cache[phrase]
        i=int(beat*60/bpm*SR)
        print(name, beat, round(len(data)/SR,2),flush=True)
        if i < end or i + len(data) > len(music):
            raise ValueError(f"Sem espaço para a fala em {name}, tempo {beat}")
        end = i + len(data)
        edge=np.minimum(np.arange(len(data)),np.arange(len(data))[::-1])
        music[i:i+len(data)]=music[i:i+len(data)]*(1-.76*np.clip(edge/2000,0,1))+data
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','128k',str(path)],input=np.clip(music,-.96,.96).tobytes(),check=True)
