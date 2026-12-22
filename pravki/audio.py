# usage: audio.py split <L.mp3> <D.mp3> | audio.py mix
import numpy as np,subprocess,json,sys
SR=48000
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
def save(f,x):
    x=np.asarray(x,np.float32);ch=1 if x.ndim==1 else 2
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-',f],input=x.tobytes(),check=True)
def filt(x,lo=0,hi=1e9):
    n=len(x)+4096;X=np.fft.rfft(x,n);f=np.fft.rfftfreq(n,1/SR);g=1/np.sqrt(1+(f/hi)**4)
    if lo:g=g*(f/lo)**2/np.sqrt(1+(f/lo)**4)
    return np.fft.irfft(X*g,n)[:len(x)]
def rms(x,h):n=len(x)//h;return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12)
def split(files):
    words=json.load(open('words.json'));script={i:(w,t) for i,w,t in json.load(open('script.json'))};vo={}
    for who,f in zip('LD',files):
        x=load(f);ids=[i for i in script if i[0]==who]
        # words.json: per line [[start,end],...] of spoken words
        pe=0
        for id_ in ids:
            ws=words[id_];a=max(0,pe+(.25 if pe else 0));b=ws[-1][1]+.22;pe=ws[-1][1];y=x[int(a*SR):int(b*SR)].copy()
            r=rms(y,480);th=rms(x,480).max()*.02;ix=np.where(r>th)[0]
            v0,v1=a+ix[0]/100,a+(ix[-1]+1)/100;w0,w1=ws[0][0],ws[-1][1];ws=[[v0+(p-w0)/(w1-w0)*(v1-v0),v0+(q-w0)/(w1-w0)*(v1-v0),t] for p,q,t in ws]
            i0=max(0,ix[0]-3)*480;i1=min(len(y),(ix[-1]+8)*480);y=y[i0:i1]
            off=a+i0/SR;y=filt(y,70);y*=.16/np.sqrt((y[np.abs(y)>.02*np.abs(y).max()]**2).mean());n=480;y[:n]*=np.linspace(0,1,n);y[-n*3:]*=np.linspace(1,0,n*3)
            parts=script[id_][1].split('|');sp=[0];k=0
            for p in parts[:-1]:k+=len([w for w in p.replace('*','').split() if w.strip('—…')]);sp.append(ws[min(k,len(ws)-1)][0]-off)
            save(f'out/vo_{id_}.wav',y);e=rms(y,SR//30);e=np.clip(e/np.percentile(e,92),0,1)**.8
            vo[id_]=dict(who=who,text=script[id_][1],dur=len(y)/SR,env=[round(float(v),3) for v in e],splits=[round(float(v),3) for v in sp],words=[[round(w[0]-off,3),round(w[1]-off,3)] for w in ws])
    json.dump(vo,open('vo.json','w'),ensure_ascii=False);print({k:round(v['dur'],2) for k,v in vo.items()})
def pluck(f,d,br=.5):
    n=int(d*SR);p=int(SR/f);rng=np.random.default_rng(int(f*10));b=filt(rng.uniform(-1,1,p),0,1500+1800*br);out=np.zeros(n);buf=b-b.mean()
    for i in range(0,n,p):
        m=min(p,n-i);out[i:i+m]=buf[:m];buf=.5*(buf+np.roll(buf,1))*.992
    a=int(.004*SR);out[:a]*=np.linspace(0,1,a);return out*np.exp(-np.arange(n)/SR*3.2)
def glock(f,d=1.2):t=np.arange(int(d*SR))/SR;y=(np.sin(2*np.pi*f*t)+.22*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*4.5);a=int(.006*SR);y[:a]*=np.linspace(0,1,a);return y
def add(m,x,t,g=1):
    i=int(t*SR);
    if i<0:x=x[-i:];i=0
    k=min(len(x),len(m)-i)
    if k>0:m[i:i+k]+=x[:k]*g
hz=lambda n:440*2**((n-69)/12)
def section(dur,chords,bpm,mel,seed=1):
    m=np.zeros(int((dur+3)*SR));b=60/bpm;rng=np.random.default_rng(seed);i=0;t=0;cache={}
    def P(n,d,br):
        k=(n,d,br)
        if k not in cache:cache[k]=pluck(hz(n),d,br)
        return cache[k]
    while t<dur:
        c=chords[(i//4)%len(chords)];s=i%4;w=t+rng.normal(0,.004)
        if s in(0,2):add(m,P(c[0]-(5 if s==2 else 0),.9,.2),w,.55)
        else:
            for k,n in enumerate(c[1:]):add(m,P(n,.45,.5),w+k*.008,.2)
        if mel and (i//16)%2==0:
            for o,n in mel[(i//4)%len(mel)]:
                if int(o)==s:add(m,glock(hz(n)),w+(o%1)*b,.05)
        t+=b;i+=1
    n=int(dur*SR);m=m[:n];f=min(n//2,int(.35*SR));m[-f:]*=np.linspace(1,0,f)**1.5;return m
def mix():
    c=json.load(open('cues.json'));vo=json.load(open('vo.json'));D=c['dur'];N=int(D*SR);V=np.zeros(N);F=np.zeros(N);M=np.zeros(N);A=np.zeros(N)
    fx={k:load(f'out/sfx_{k}.mp3') for k in('ding','fall','type','trombone','boom','ring','amb')}
    for k in fx:
        x=fx[k];r=rms(x,240);i=np.where(r>r.max()*.06)[0][0]*240 if k!='amb' else 0;x=x[i:];fx[k]=x/np.abs(x).max()
    st={q['id']:q['t'] for q in c['cues'] if 'id' in q}
    for id_,t in st.items():
        y=load(f'out/vo_{id_}.wav')
        if id_ in('L8','L14'):
            wd=vo[id_]['words'];a,b=(wd[0][0]+.05,len(y)/SR-.02) if id_=='L8' else (1.10,1.40)
            i,j=int(a*SR),int(b*SR);j=min(j,len(y));k=np.arange(j-i)/SR;bp=.13*np.sin(2*np.pi*1000*k);e=int(.006*SR);bp[:e]*=np.linspace(0,1,e);bp[-e:]*=np.linspace(1,0,e);y[i:j]=bp
        add(V,y,t)
    lens={'type':1.1,'ring':1.25,'ding':1.2,'fall':1.2,'boom':2.2,'trombone':2.6}
    lev={'type':.12,'ring':.13,'ding':.2,'fall':.42,'boom':.4,'trombone':.3}
    for q in c['cues']:
        k=q.get('sfx')
        if k in fx:
            x=fx[k][:int(lens[k]*SR)].copy();f=int(.12*SR);x[-f:]*=np.linspace(1,0,f);add(F,x,q['t'],lev[k]*(q['g'] or 1))
    S=c['shots'];hs=[s for s in S if s['line'] and s['line'][0] in 'LD'];h0=S[4]['t0'];h1=S[28]['t0']
    amb=np.tile(fx['amb'],int(np.ceil((h1-h0)*SR/len(fx['amb'])))+1)[:int((h1-h0)*SR)];add(A,filt(amb,60,5000),h0,.05/ (np.sqrt((amb**2).mean())*6))
    Am=[[45,57,60,64],[45,57,60,64],[50,57,62,65],[52,56,59,64]];Cj=[[48,60,64,67],[53,60,65,69],[55,59,62,67],[48,60,64,67]]
    mel=[[(0,76),(1.5,75),(2,76)],[(1,72),(3,69)],[(0,74),(1.5,77),(3,74)],[(0,71),(2,68)]]
    add(M,section(S[2]['t0']-.0,[[45,57,60,64],[41,57,60,65]],84,None),0,.5)
    tE=st['D8']-.75;add(M,section(tE-(h0+1.0),Am,112,mel),h0+1.0,.6)
    t2=st['L12']-.45;t3=S[23]['t0'];add(M,section(t3-t2,Cj,120,[[(0,79),(1,76),(2,84)],[(0,81),(2,77)],[(0,79),(1.5,83),(3,86)],[(0,84)]]),t2,.75)
    t4=st['D11']-.2;add(M,section(h1-.3-t4,Am,100,None,3),t4,.5)
    env=np.repeat(rms(V,480),480);env=np.pad(env,(0,N-len(env)));k=int(.18*SR);ker=np.hanning(k);ker/=ker.sum();n=N+k;env=np.fft.irfft(np.fft.rfft(env,n)*np.fft.rfft(ker,n),n)[k//2:k//2+N];duck=1-.5*np.clip(env/.06,0,1)
    M=filt(M,60,6000);M*=.05/np.sqrt((M[M!=0]**2).mean())
    rng=np.random.default_rng(5);L=int(.5*SR);ir=lambda:filt(rng.normal(size=L)*np.exp(-np.arange(L)/SR*11),200,3500)
    hm=np.zeros(N);hm[int(h0*SR):int(h1*SR)]=1;Vh=V*hm;out=[]
    for ch in range(2):
        h=ir();h/=np.sqrt((h**2).sum());n=N+L;w=np.fft.irfft(np.fft.rfft(Vh+.5*V+.3*F,n)*np.fft.rfft(h,n),n)[:N];out.append(V+F+M*duck+A+.11*w)
    X=np.stack(out,1)
    save('out/premix.wav',X)
    m=subprocess.run(['ffmpeg','-hide_banner','-i','out/premix.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(m.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
    subprocess.run(['ffmpeg','-v','error','-y','-i','out/premix.wav','-af',f'volume={-14-I}dB,alimiter=limit=0.84:attack=3:release=60:level=false','-ar','48000','out/mix.wav'],check=True)
    m=subprocess.run(['ffmpeg','-hide_banner','-i','out/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print(m[m.rindex('Summary'):])
    db=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);print('V',db(V[np.abs(V)>.005]),'M',db((M*duck)[M!=0]),'F',db(F[np.abs(F)>.005]),'A',db(A[A!=0]))
if __name__=="__main__" and sys.argv[1]=='split':split(sys.argv[2:])
elif __name__=="__main__":mix()
