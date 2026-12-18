"""Três miniaturas instrumentais da Lili. Síntese sem amostras externas.
Executar com NumPy e ffmpeg disponíveis para regenerar os MP3.
"""
from pathlib import Path
import subprocess
import numpy as np

SR = 44100
rng = np.random.default_rng(735)
CHORDS = {'C':[48,52,55], 'F':[41,45,48], 'G':[43,47,50], 'a':[45,48,52], 'd':[50,53,57]}
# O ponto prolonga uma nota. Cada caractere equivale a meio tempo.
songs = [
    ('passinhos',104,4,'CCFaFGCCaFGC',
     'eg.ag.ed c.eg.a.g fa.cbag. e.c.a.ge f.f.agfe d.b.g.bd e.g.a.ge c.e.g... a.acb.ag f.afd.c. dbgdgbcd e.gc....'),
    ('balanco',78,3,'CaFGCadGFaGC',
     'g..ega c.a.e. f.agf. d..bdg e..cde a..ec. d.f.af g..db. a..fga e..ace d.bgdb c.....'),
    ('estatua',112,4,'CFG-CaG-FGC-',
     'ce.g.ec. ff.a.gfe d.gb.... -------- g.eg.cde a.a.e.c. db.d.... -------- fa.a.gfe d.gb.d.b eg.c.... --------')
]
NOTES={'b':59,'c':60,'d':62,'e':64,'f':65,'g':67,'a':69}
def song(name,bpm,meter,chords,score):
    beat=60/bpm
    buf=np.zeros(int(SR*beat*len(chords)*meter))
    def add(start,samples):
        i=round(start*beat*SR)
        n=min(len(samples),len(buf)-i)
        if n>0: buf[i:i+n]+=samples[:n]
    def tone(start,note,length,amp,kind):
        t=np.arange(int(length*beat*SR))/SR
        x=2*np.pi*440*2**((note-69)/12)*t
        if kind=='bell':
            y=np.sin(x)+.31*np.sin(2.006*x)*np.exp(-5*t)+.12*np.sin(3.99*x)*np.exp(-11*t)
            decay=3.0
        elif kind=='bass':
            y=np.sin(x)+.28*np.sin(2*x)+.1*np.sin(3*x)
            decay=4
        else:
            y=np.sin(x)+.38*np.sin(2*x+.01)+.19*np.sin(3*x)*np.exp(-8*t)
            decay=7
        env=(1-np.exp(-t*200))*np.exp(-decay*t)*np.clip((t[-1]-t)/.05,0,1)
        add(start,amp*y*env)
    def percussion(start,kick):
        t=np.arange(int(.23*SR))/SR
        if kick:y=np.sin(2*np.pi*(72*t+2*(1-np.exp(-45*t))))*np.exp(-20*t)*.19
        else:y=np.diff(rng.standard_normal(len(t)+1))*np.exp(-46*t)*.025
        add(start,y*np.minimum(t*700,1))
    for bar,(key,line) in enumerate(zip(chords,score.split(),strict=True)):
        assert len(line)==meter*2
        if key=='-':continue
        root=CHORDS[key]
        start=bar*meter
        for k in range(meter):
            when=start+k
            if k==0 or (meter==4 and k==2):
                tone(when,root[0 if k==0 else 2]-12,.95,.24,'bass')
                if name!='balanco':percussion(when,True)
            if k%2 or (meter==3 and k):
                for j,n in enumerate(root):tone(when+j*.022,n+12,.8,.061,'pluck')
            if meter==4:percussion(when+.52,False)
        for j,c in enumerate(line):
            if c not in NOTES:continue
            pitch=NOTES[c]+(12 if name=='balanco' else 0)
            tone(start+j*.5,pitch,1.34,.226,'bell')
            if name!='balanco':tone(start+j*.5+.012,pitch+12,.82,.07,'pluck')
    # Espaço de silêncio para congelar exatamente na cabeça do compasso.
    delay=int(.125*SR)
    buf[delay:]+=buf[:-delay]*.092
    for bar,key in enumerate(chords):
        if key=='-':
            pos=round(bar*meter*beat*SR)
            buf[pos-2205:pos]*=np.linspace(1,0,2205)
            buf[pos:round((bar+1)*meter*beat*SR)]=0
    buf[-4400:]*=np.linspace(1,0,4400)
    pcm=np.asarray(np.tanh(buf*1.13)*28000,dtype='<i2')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','128k',str(Path(__file__).with_name(name+'.mp3'))],input=pcm.tobytes(),check=True)
if __name__=='__main__':
    for item in songs:song(*item)
