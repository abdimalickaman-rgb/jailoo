# env.py voice.wav -> env.json : loudness per 1/30 s for lip-sync
import subprocess,json,sys,numpy as np
SR=48000
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-af','highpass=f=140,lowpass=f=5000','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
h=SR//30;n=len(x)//h;r=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))
SEG=[('A',0,2.5),('B',3.3,10.55),('A',12.2,15.2),('B',16,22.35),('A',23.3,25.8),('B',26.1,29.25),('A',29.6,34.35),('B',36,39.05),('A',40.3,46.2),('B',47.5,51.5)]
o={'A':[0]*n,'B':[0]*n}
for w,a,b in SEG:
    i,j=int(a*30),int(b*30);y=r[i:j];lo,hi=np.percentile(y,12),np.percentile(y,93);e=np.clip((y-lo*1.25)/(hi-lo*1.25),0,1)**.75
    for k,v in enumerate(e):o[w][i+k]=round(float(v),3)
json.dump(o,open('env.json','w'));print(n)
