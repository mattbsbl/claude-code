# sound.py : makes out/sound.wav. Music and effects are all synthesized here with numpy; no samples, no licences.
# 128 beats a minute, so frame 112.5 k is a bar line. Effects are placed by film frame.
import numpy as np, wave, sys
SR=48000; LEN=int(33.75*SR); rs=np.random.RandomState(2026); T2=2*np.pi
def F(f): return f/60.0
def t_(d): return np.arange(int(d*SR))/SR
def hz(m): return 440*2**((m-69)/12)
def env(n,a=.004,r=.02):
    e=np.ones(n); A=max(1,int(a*SR)); R=max(1,int(r*SR)); A=min(A,n); R=min(R,n); e[:A]*=np.linspace(0,1,A); e[-R:]*=np.linspace(1,0,R); return e
def filt(x,lo=0,hi=1e9,s=.25):   # smooth FFT band filter
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)+1e-6; g=np.ones_like(f)
    if lo>0: g*=1/(1+(lo/f)**(1/s))
    if hi<2e4: g*=1/(1+(f/hi)**(1/s))
    return np.fft.irfft(X*g,len(x))
def sweep(d,f0,f1,w=.5,curve=1.):  # noise through a moving band
    N,H=1024,256; n=int(d*SR); x=rs.randn(n+N); out=np.zeros(n+2*N); win=np.hanning(N); fr=np.fft.rfftfreq(N,1/SR)+1
    for i in range(0,n,H):
        c=f0*(f1/f0)**((i/n)**curve); m=np.exp(-(np.log2(fr/c)**2)/(2*w*w)); out[i:i+N]+=np.fft.irfft(np.fft.rfft(x[i:i+N]*win)*m)*win
    out=out[:n]; return out/(np.abs(out).max()+1e-9)
def glide(d,pts,shape='sin',vib=0,vr=6):
    t=t_(d); f=np.interp(t/d,[p[0] for p in pts],[p[1] for p in pts])*(1+vib*np.sin(T2*vr*t)); ph=T2*np.cumsum(f)/SR
    return np.sin(ph) if shape=='sin' else sum(np.sin(ph*k)/k for k in range(1,9)) if shape=='saw' else np.sin(ph)+.35*np.sin(2*ph)+.18*np.sin(3*ph)
music=np.zeros((2,LEN+SR*4)); fx=np.zeros((2,LEN+SR*4)); mwet=np.zeros((2,LEN+SR*4)); fwet=np.zeros((2,LEN+SR*4))
def put(bus,x,at,g=1,pan=0,wet=0,wb=None):
    i=int(at*SR); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),bus.shape[1]-i); a=(pan+1)*np.pi/4; L,R=np.cos(a)*1.2,np.sin(a)*1.2
    bus[0,i:i+n]+=x[:n]*g*L; bus[1,i:i+n]+=x[:n]*g*R
    if wet: wb[0,i:i+n]+=x[:n]*g*wet*L; wb[1,i:i+n]+=x[:n]*g*wet*R
def M(x,at,g,pan=0,wet=.2): put(music,x,at,g,pan,wet,mwet)
def S(x,f,g,pan=0,wet=.15): put(fx,x,F(f),g,pan,wet,fwet); LOG.append(f)
LOG=[]; BEAT=60/128; BAR=4*BEAT
# ---- instruments ----
def pizz(m,d=.45,b=1.): t=t_(d); f=hz(m); return sum(np.sin(T2*f*k*t)*np.exp(-t*(7+3.2*k)/b)/k**1.15 for k in range(1,9))*env(len(t),.002)
def box(m,d=1.8): t=t_(d); f=hz(m); return (np.sin(T2*f*t)*np.exp(-t*2.6)+.42*np.sin(T2*f*3.0*t)*np.exp(-t*6)+.2*np.sin(T2*f*5.42*t)*np.exp(-t*11)+.08*np.sin(T2*f*8.9*t)*np.exp(-t*22))*env(len(t),.001,.1)
def saws(m,d,cut,a=.02,r=.08,det=.006):
    t=t_(d); f=hz(m); x=sum(((t*f*(1+k*det)+p)%1)*2-1 for k,p in ((-1,.1),(0,.5),(1,.8))); return filt(x,40,cut)*env(len(t),a,r)/3
def bass(m,d): t=t_(d); f=hz(m); x=np.sin(T2*f*t)+.5*np.sin(T2*2*f*t)*np.exp(-t*5)+.22*np.sin(T2*3*f*t)*np.exp(-t*8); return x*env(len(t),.004,.04)*np.exp(-t*1.6)
def kick(): t=t_(.3); return np.sin(T2*(48*t+ (150/38)*(1-np.exp(-t*38))))*np.exp(-t*11)*env(len(t),.001)
def snare(): t=t_(.22); return (filt(rs.randn(len(t)),1200,9000)*.8*np.exp(-t*20)+.5*np.sin(T2*190*t)*np.exp(-t*26))*env(len(t),.001)
def hat(d=.05): t=t_(d*2); return filt(rs.randn(len(t)),7500)*np.exp(-t/d*3)*env(len(t),.001)
def tom(m): t=t_(.4); f=hz(m); return np.sin(T2*(f*t+f*.02*(1-np.exp(-t*20))*3))*np.exp(-t*8)*env(len(t),.001)
def chord(ms,at,d,cut,g,a=.02,r=.1):
    for i,m in enumerate(ms): M(saws(m,d,cut,a,r),at,g,(-.6,.6,-.25,.3,0)[i%5],.35)
def bar(b,beat=0): return b*BAR+beat*BEAT
# ---- music ----
chord([45,52,57],0,BAR*1.0,420,.10,.5,.4)
for i in range(8): M(hat(.02),bar(0,i*.5),.05*(1 if i%2 else 1.6),.3)
for i,m in enumerate([76,79,81,84]): M(box(m,1.6),F(28)+.06*i,.07,.2*i-.3,.5)
def groove(b,root,ms,k=1.,lead=None,drums=1):
    for i in (0,1,2,3):
        if drums: M(kick(),bar(b,i),.5*k*(1 if i%2==0 else .55),0,.02)
        if drums and i%2: M(snare(),bar(b,i),.17*k,.05,.15)
        M(bass(root if i%2==0 else root+7,BEAT*.9),bar(b,i),.27*k,0,.03)
        M(hat(.03),bar(b,i+.5),.09*k,.35,.05)
        for j,m in enumerate(ms): M(pizz(m),bar(b,i+.5),.10*k,-.4+.4*j,.2)
    for (bt,m) in (lead or []): M(pizz(m,.6,1.5),bar(b,bt),.21*k,.12,.3); M(box(m+12,.9),bar(b,bt),.035*k,-.2,.4)
groove(1,36,[64,67,72],.8,[(0,72),(1,76),(1.5,79),(2,84),(3,79),(3.5,81)])
groove(2,36,[64,67,72],.9,[(0,79),(.5,76),(1,79),(2,81),(2.5,79),(3,76),(3.5,74)])
def chase(b,root,ms,k=1.,n=4):
    for i in range(int(n*4)):
        M(pizz(ms[i%len(ms)],.2),bar(b,i/4),.15*k*(1.35 if i%4==0 else .8),(-.35,.35)[i%2],.12)
        if i%2==0: M(bass(root+(0,0,7,0,8,7,0,3)[(i//2)%8],BEAT*.45),bar(b,i/4),.27*k,0,.03)
        if i%4==0: M(kick(),bar(b,i/4),.5*k,0,.02); 
        if i%4==2: M(tom((45,50,43,48)[(i//4)%4]),bar(b,i/4),.2*k,(-.3,.3)[(i//4)%2],.2)
    chord([root+24,root+27,root+31],bar(b),BEAT*n*.96,1400,.075*k,.01)
chase(3,33,[69,72,76,72,71,74,77,74],.9); chase(4,33,[69,72,76,81,68,71,76,80],1.05,3)
t=t_(BEAT*.95); M(np.sin(T2*(hz(33)*t))*env(len(t),.05,.1),bar(4,3),.2)
arps=[[65,69,72,77],[67,71,74,79],[69,72,76,81]]; roots=[29,31,33]
for b,(ar,r) in enumerate(zip(arps,roots)):
    k=.75+.14*b; chord([r+24,r+31,r+36,ar[0]],bar(5+b),BAR*.98,900+900*b,.075*k,.05)
    for i in range(16):
        M(pizz(ar[(0,1,2,3,2,1,2,3)[i%8]]+(12 if b==2 and i>7 else 0),.35,1.3),bar(5+b,i/4),.15*k,(-.45,.45)[i%2],.3)
        if i%4==0: M(kick(),bar(5+b,i/4),.5*k,0,.02); M(bass(r+(12 if r<30 else 0),BEAT*.45),bar(5+b,i/4),.27*k)
        if i%4==2: M(hat(.05),bar(5+b,i/4),.12*k,.3); M(bass(r+(12 if r<30 else 0)+12,BEAT*.4),bar(5+b,i/4),.16*k)
        if i%8==4: M(snare(),bar(5+b,i/4),.2*k,0,.2)
for i in range(16): M(snare(),bar(7,2+i/8),.05+.013*i,0,.15)
M(sweep(BAR,300,7000,.6,1.4)*np.linspace(0,1,int(BAR*SR))**2,bar(7),.2,0,.3)
mel=[(0,84),(.75,83),(1,79),(1.5,84),(2,88),(3,86),(3.5,84),(4,81),(4.75,84),(5,88),(5.5,91)]
for h,(r,ms,b0,n) in enumerate([(36,[60,64,67,72],0,2),(31,[59,62,67,74],2,2),(33,[60,64,69,76],4,1.95)]):
    chord(ms,bar(8,b0),BEAT*n*.97,3600,.12,.008,.05)
    for i in range(int(n*2+.1)):
        at=bar(8,b0+i/2); 
        if i%2==0: M(kick(),at,.62,0,.02); M(bass(r,BEAT*.45),at,.36)
        else: M(hat(.07),at,.15,.3); M(bass(r+12,BEAT*.4),at,.22)
        if i%4==2: M(snare(),at,.3,0,.3)
for bt,m in mel: x=saws(m,BEAT*.7,4200,.008,.09,.004); M(x,bar(8,bt),.19,-.12,.4); M(saws(m-12,BEAT*.7,2600,.008,.09),bar(8,bt),.12,.2,.3); M(box(m+12,1),bar(8,bt),.04,.4,.5)
M(filt(sweep(2.2,6000,3000,1.1),2500)*np.exp(-t_(2.2)*2.2),bar(8),.3,0,.5)
M(glide(.5,[(0,300),(1,45)],'saw')*env(int(.5*SR),.005,.15),F(1068),.13,0,.3)
rum=filt(rs.randn(int(1.0*SR)),25,110); rum/=np.abs(rum).max(); M(rum*np.linspace(.2,1,len(rum)),F(1070),.42)
def dark(b,r,ms,k=1.,n=4,half=False):
    chord([r+12,r+19]+ms,bar(b),BEAT*n*.97,800,.10*k,.03,.1)
    for i in range(int(n*2)):
        M(bass(r+(12 if r<30 else 0),BEAT*.42),bar(b,i/2),.3*k)
        if not half: M(pizz(ms[i%len(ms)]+12,.25),bar(b,i/2+.25),.12*k,(-.4,.4)[i%2],.25)
    for i in range(int(n)):
        M(kick(),bar(b,i),(.6 if i%2==0 else .3)*k,0,.03)
        if i%2 and not half: M(snare(),bar(b,i),.22*k,0,.25)
dark(10,33,[57,60,64],.6,2,True); dark(11,29,[57,60,65],1.05); dark(12,26,[57,62,65],.95)
for i in range(8): M(tom(40+i),bar(12,2+i/4),.12+.03*i,(-.4,.4)[i%2],.25)
chord([28,40,47],bar(13),BAR*.96,300,.17,.01,.5)
for i in range(4): M(bass(28,BEAT*.8),bar(13,i),.24)
for i,m in enumerate([64,60,59,56]): M(pizz(m-12,.8,2),bar(13,i),.16,0,.4)
boxm=[(0,76),(1,79),(1.5,84),(2,83),(3,79),(4,81),(5,84),(5.5,88),(6,86),(7,83),(8,84)]
for bt,m in boxm: M(box(m,2.4),bar(14,bt),.2,.1,.6)
for bt,ms in [(0,[48,55,64]),(2,[43,55,62]),(4,[45,57,64]),(6,[43,55,65]),(8,[48,55,64])]:
    for i,m in enumerate(ms): M(box(m,2.2),bar(14,bt)+.03*i,.12,-.4+.3*i,.5)
chord([48,55,60],bar(14),BAR*1.95,480,.04,.6,.5)
for i,m in enumerate([48,55,60,64,67,72,76,84]): M(box(m,2.4),F(1914)+.045*i,.17,-.5+.13*i,.6)
chord([48,55,64,67],F(1914),1.75,900,.07,.02,.9); M(kick(),F(1914),.4)
# ---- effects, by film frame ----
def pop(f0=300,f1=900,d=.09): return glide(d,[(0,f0),(1,f1)])*env(int(d*SR),.002,.05)
def thud(f=70,d=.4,n=.5): t=t_(d); return np.sin(T2*(f*t+f*.06*(1-np.exp(-t*30))))*np.exp(-t*9)+n*filt(rs.randn(len(t)),80,900)*np.exp(-t*24)
def whoosh(d=.35,a=500,b=2600,w=.5): x=sweep(d,a,b,w); return x*np.sin(np.pi*np.linspace(0,1,len(x)))**1.4
def bellhit(f=520,d=3.2): t=t_(d); return sum(a*np.sin(T2*f*r*t+i)*np.exp(-t*k) for i,(r,a,k) in enumerate([(.5,.5,.9),(1,1,1.2),(1.19,.6,1.7),(1.56,.35,2.4),(2,.5,2.2),(2.66,.3,3.5),(3.01,.25,4),(4.17,.16,6),(5.43,.1,9)]))*env(len(t),.001,.4)
def chirp(pts,d=.22,v=.02): x=glide(d,pts,'v',v,9); return filt(x,250,3800)*env(len(x),.015,.06)
def crack(d=.35):
    n=int(d*SR); x=np.zeros(n)
    for _ in range(26): i=int(rs.rand()**1.6*(n-1500)); L=rs.randint(200,1400); x[i:i+L]+=rs.randn(L)*np.exp(-np.arange(L)/(L/6))*rs.rand()
    return filt(x,500,8000)
def boing(a=180,b=420,d=.4): t=t_(d); return glide(d,[(0,a),(.2,b),(1,b*.7)],'v',.10,17)*np.exp(-t*7)*env(len(t),.003)
def ting(f,d=.6): t=t_(d); return (np.sin(T2*f*t)+.5*np.sin(T2*f*2.76*t)*np.exp(-t*8))*np.exp(-t*9)*env(len(t),.001)
def fire(d=.6): x=sweep(d,900,350,.9); return x*np.exp(-t_(d)[:len(x)]*5)
S(sweep(.47,300,3800,.5,2)*np.linspace(0,1,int(.47*SR))**2,0,.3,0,.3)
S(fire(.8),28,.55,.1,.3); S(pop(200,620,.12),28,.35); S(thud(60,.5,.3),28,.5)
S(chirp([(0,420),(1,760)],.16),56,.2,.1); S(chirp([(0,520),(.5,700),(1,560)],.26),68,.13,.1); S(boing(150,240,.2),91,.12); S(whoosh(.25,600,2400),98,.25,.1)
S(glide(.12,[(0,900),(1,500)])*env(int(.12*SR),.003,.05),107,.08,.2)
S(bellhit(523),112.5,.42,.25,.6); S(bellhit(523),140.6,.32,.25,.6); S(chirp([(0,620),(.4,1050),(1,900)],.4),116,.17)
for i in range(9): S(pop(500+70*i,800+90*i,.05),118+i*4.5,.06,-.8 if i%2 else .8)
S(whoosh(.18,1200,4200),143,.16,-.5); S(whoosh(.14,3800,1200),198,.12,-.5); S(thud(95,.25,.4),164,.35); S(chirp([(0,600),(.5,860),(1,980)],.3),186,.15)
def disc(f,g=.34): S(whoosh(.55,260,3400,.6),f,g,0,.3); S(pop(160,520,.3),f+8,.16,0,.3)
disc(204)
for k in range(17,220):
    f=k*np.pi/.224
    if 228<f<322 or 400<f<514 or 1127<f<1160 or 1256<f<1308 or 1366<f<1424: S(thud(rs.uniform(150,185),.07,1.2),f,.13,.1*(-1)**k,.08)
S(chirp([(0,560),(.3,800),(.6,640),(1,840)],.4),268,.09)
S(glide(.33,[(0,1500),(1,320)])*env(int(.33*SR),.02,.03),317,.09,-.2); 
for f,g,p in ((337,.8,-.25),(365,.55,-.45),(379,.75,-.6)): S(thud(58,.6,.6),f,g,p,.25); S(filt(bellhit(150,.6),90,1500),f,.25,p,.2)
S(chirp([(0,1100),(.3,1450),(1,900)],.3,.05),339,.22); 
roll=filt(rs.randn(int(1.9*SR)),60,420); tt=t_(1.9); roll*=(.6+.4*np.sin(T2*7.5*tt))*np.interp(tt,[0,.4,1.6,1.9],[0,.6,1,0]); roll/=np.abs(roll).max(); S(roll,400,.36,-.4,.1)
S(chirp([(0,900),(.5,1200),(1,1000)],.2,.06),428,.12); S(chirp([(0,1000),(.5,1350),(1,1100)],.2,.06),463,.12); 
for f,p in ((531,-.3),(534,.3),(537,0)): S(thud(64,.5,.7),f,.62,p,.2)
S(chirp([(0,700),(1,330)],.28),536,.2); S(glide(.24,[(0,150),(1,95)],'saw')*env(int(.24*SR),.02,.05),548,.09); S(boing(200,130,.2),553,.16)
S(whoosh(.8,250,5200,.6),563,.5,0,.3); S(pop(180,900,.2),563,.4); S(thud(50,.6,.5),563,.6,0,.3); S(chirp([(0,700),(.6,1500),(1,1350)],.55,.03),568,.17)
for f,p in ((570,-.6),(576,.4),(582,-.2)): S(filt(bellhit(190,.4),120,2000),f,.13,p,.3)
eng=filt(rs.randn(int(5.4*SR)),70,650); te=t_(5.4); eng/=np.abs(eng).max(); eng*=np.interp(te,[0,.35,.9,4.3,4.6,5.2,5.4],[0,.7,.55,.55,.35,1,0]); S(eng,576,.34,0,.1)
S(thud(90,.25,.5),618,.45); S(boing(260,360,.3),619,.14); S(chirp([(0,700),(.25,1000),(.5,800),(.75,1100),(1,950)],.6,.03),640,.14)
S(whoosh(.18,1200,4200),690,.15,.5); S(whoosh(.14,3800,1200),774,.1,.5); 
for i in range(4): S(chirp([(0,820+60*(i%2)),(1,980)],.1),706+i*7,.12)
for i in range(4): S(ting(1500+220*i),692+i*5,.05,.5,.4)
S(boing(240,150,.25),838,.15); S(whoosh(.8,300,6000,.6),850,.36,0,.3); disc(880,.3)
S(thud(42,1.2,.8),900,1.,0,.4); S(sweep(1.4,5000,600,1.2)*np.exp(-t_(1.4)*3),900,.5,0,.5)
for i in range(26): S(ting(rs.choice([2093,2637,3136,3520,4186])*rs.uniform(.995,1.005),.35),904+i*5.4+rs.rand()*4,.045+.02*rs.rand(),rs.uniform(-.8,.8),.35)
def cheer(f0,d): x=glide(d,[(0,f0*.8),(.3,f0*1.15),(1,f0)],'saw',.02,6); return (filt(x,450,900)+.6*filt(x,900,1700))*env(len(x),.05,.12)
for i in range(11):
    f=905+i*14.06; 
    for j in range(3): S(cheer(rs.uniform(170,330),.24),f+rs.rand()*3,.12,rs.uniform(-.9,.9),.35)
for i in range(8): S(chirp([(0,760+80*(i%2)),(.5,1080),(1,820)],.15),938+i*14.06,.15)
S(whoosh(.18,1200,4200),940,.15,-.5); S(whoosh(.14,3800,1200),1032,.1,-.5)
S(chirp([(0,620),(1,480)],.22),1086,.13); S(crack(.3),1096,.4,.8,.3)
S(chirp([(0,300),(.5,360),(1,300)],.35),1144,.11,.4); S(crack(.5),1181,1.,.2,.35); S(thud(48,.7,.8),1181,.7,.2,.3); S(chirp([(0,500),(.2,900),(1,300)],.35,.05),1184,.17,.4)
S(chirp([(0,900),(.5,1100),(1,900)],.25,.08),1193,.14)
def fall(d,a=1900,b=420): return glide(d,[(0,a),(1,b)])*env(int(d*SR),.03,.03)
S(fall(.46),1209,.13,0,.3); S(whoosh(.3,2000,700),1209,.2); S(filt(bellhit(240,.4),150,2500),1212,.2,.5,.25); S(filt(bellhit(210,.4),150,2500),1240,.15,.6,.25)
S(thud(52,.6,.8),1237.5,.9,0,.3); S(boing(320,150,.3),1238,.14); 
for i in range(10): S(whoosh(.3,2600,900,.35),1200+i*23,.08,rs.uniform(-.2,.9),.3)
S(chirp([(0,600),(1,840)],.2),1264,.12); S(fall(.5,900,120),1288,.12,.4,.3); S(chirp([(0,1000),(1,700)],.2,.06),1313,.14); S(fall(.42),1326,.13,0,.3); S(thud(50,.6,.8),1350,.9,0,.3); S(boing(300,140,.3),1351,.14)
S(chirp([(0,560),(.5,760),(1,900)],.3),1380,.12); S(chirp([(0,600),(1,420)],.2),1435,.13); S(fall(.35,2600,900),1441,.13,0,.2)
S(thud(38,1.1,1.),1462.5,1.2,0,.4); S(filt(bellhit(92,1.6),60,1400),1462.5,.5,0,.35); S(chirp([(0,500),(1,190)],.3),1465,.2); 
scr=filt(rs.randn(int(.9*SR)),200,900); scr*=np.sin(np.pi*np.linspace(0,1,len(scr))); S(scr/np.abs(scr).max(),1484,.18,0,.2); disc(1555,.26)
S(chirp([(0,440),(.5,380),(1,330)],.4),1598,.08,-.4); 
pen=filt(rs.randn(int(1.6*SR)),2200,6000); pen*=(.5+.5*rs.rand(len(pen)//2400+1).repeat(2400)[:len(pen)])*env(len(pen),.1,.2); S(pen/np.abs(pen).max(),1641,.07,.4,.2)
S(ting(1568),1738,.16,.7,.5); S(ting(2093),1742,.12,.7,.5); S(whoosh(.18,1200,4200),1741,.12,.5); S(chirp([(0,640),(.5,860),(1,900)],.3),1745,.12,-.5); S(whoosh(.14,3800,1200),1830,.09,.5)
wind=filt(rs.randn(int(4.*SR)),180,700); tw=t_(4.); wind*=(.6+.4*np.sin(T2*.45*tw))*np.interp(tw,[0,.8,2.,2.25,4],[0,1,1,.45,0]); wind/=np.abs(wind).max(); S(wind,1790,.12,0,.2)
for i in range(4): S(ting(2349-150*i,.8),1796+i*15,.05,-.5,.6)
S(filt(sweep(.7,4500,1200,.8),800)*np.exp(-t_(.7)*6),1856,.6,-.5,.25); S(pop(500,140,.12),1856,.2,-.5)
S(pop(700,520,.05),1876,.1,-.5); S(pop(520,700,.05),1886,.1,-.6); S(pop(700,520,.05),1896,.1,-.4)
S(chirp([(0,420),(1,360)],.2),1866,.07,-.5); S(sweep(.16,600,2600,.5),1903,.12,-.5)
S(fire(.8),1912,.55,-.4,.3); S(pop(220,900,.14),1912,.4,-.4); S(chirp([(0,640),(.4,1050),(.7,900),(1,1180)],.42),1917,.16,-.4); S(pop(600,800,.04),1987,.05,-.4)
# ---- room, balance, limiter ----
def room(x,d,cut,seed):
    r=np.random.RandomState(seed); n=int(d*SR); t=np.arange(n)/SR; out=[]
    for c in range(2):
        ir=filt(r.randn(n)*np.exp(-t*6.9/d),180,cut); ir[:int(.012*SR)]*=.2; ir/=np.sqrt((ir**2).sum()); L=x.shape[1]+n; out.append(np.fft.irfft(np.fft.rfft(x[c],L)*np.fft.rfft(ir,L),L)[:x.shape[1]])
    return np.array(out)
mus=music+room(mwet,1.5,5200,1)*.8
# hard silences: the crash under the barrels, and the moment his flame goes out
tl=np.arange(mus.shape[1])/SR; gate=np.interp(tl*60,[0,532,537,560,563,1066,1071,1124,1126,1898,1911,1913,2005,2025],[1,1,.35,.35,1,1,.9,.9,1,1,.0,1,1,.0]); mus*=gate*np.interp(tl*60,[1555,1580,1910,1914],[1,.55,.55,.8])
efx=fx+room(fwet,1.1,6500,2)*.8; efx*=np.interp(tl*60,[0,2008,2024],[1,1,0])
duck=1-.35*np.clip(np.convolve(np.abs(efx).max(0)[::480],np.ones(6)/6,'same')*1.6,0,1); mus*=np.interp(np.arange(mus.shape[1]),np.arange(len(duck))*480,duck)
# ---- narrator: assets/narration.mp3, one reading cut at its own pauses; (start s, end s, film frame) ----
import subprocess
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','assets/narration.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
raw=filt(raw,75); raw+=.25*filt(raw,2500,7000)
LINES=[('This is a candle.',0,1.42,24),('It has one job:',1.83,2.94,156),('stay lit all year.',3.30,4.85,236),('In March, oil hits $115.',5.39,8.48,345),
 ('Then a truce,',8.90,9.63,590),('a rocket,',9.87,10.41,700),('and a record.',10.63,11.36,846),('In November, the AI stocks crack.',11.86,14.31,1064),
 ('In December,',14.80,15.48,1392),('rates go up.',15.71,16.49,1480),('After all that,',17.01,17.81,1568),('stocks are up 6.9%.',18.05,20.28,1622),('Then it snows.',20.69,22.06,1776)]
vo=np.zeros(mus.shape[1]); talk=np.zeros(mus.shape[1]); db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); spans=[]; LEVEL=.115
mfall=np.ones(mus.shape[1])
for text,a,z,f in LINES:
    x=raw[int(max(0,a-.05)*SR):int((z+.07)*SR)]; x=x*env(len(x),.02 if a else .001,.05); x=x*LEVEL/np.sqrt((x**2).mean()); i=int(F(f)*SR)-int(min(a,.05)*SR); vo[i:i+len(x)]+=x
    m,e=mus[:,i:i+len(x)],efx[:,i:i+len(x)]*.8; want=10**((20*np.log10(LEVEL)-9.5-db(m))/20); wantfx=10**((20*np.log10(LEVEL)-8-db(e))/20); spans.append((text,f,i,i+len(x)))
    up=np.interp(np.arange(mus.shape[1]),[i-.18*SR,i-.02*SR,i+len(x),i+len(x)+.3*SR],[0,1,1,0]); mfall=np.minimum(mfall,1-up*(1-min(1,want))); talk=np.maximum(talk,up*(1-min(1,max(.32,wantfx))))
mus*=mfall; efx*=1-talk; mix=(mus+efx*.8+vo)[:,:LEN]
def limit(x,ceil=.76,h=240):  # look-ahead limiter: turns down 5 ms before a peak, back up over 60 ms
    pk=np.abs(x).max(0); n=len(pk)//48; b=pk[:n*48].reshape(n,48).max(1); g=np.minimum(1,ceil/(b+1e-9)); g=np.min([np.roll(g,k) for k in range(-6,7)],axis=0)
    for i in range(1,n): g[i]=min(g[i],g[i-1]+(1-g[i-1])*.03+.002)
    k=np.hanning(9); g=np.convolve(np.pad(g,4,'edge'),k/k.sum(),'valid'); return x*np.interp(np.arange(x.shape[1]),np.arange(n)*48+24,g)
def lufs(x):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.T.astype('<f4').tobytes(),capture_output=True).stderr.decode(); return float(r.rsplit('I:',1)[1].split()[0])
gain=1.
for _ in range(4): out=limit(mix*gain); gain*=10**((-14.2-lufs(out))/20)
mix=limit(mix*gain)
w=wave.open('out/sound.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix.T,-1,1)*32767).astype('<i2').tobytes()); w.close()
print('line                                frames       over music  over effects (dB)')
for text,f,i,z in spans: print(f'{text:34s} {f:4d}-{round(z/SR*60):4d}   {db(vo[i:z])-db(mus[:,i:z]):6.1f}  {db(vo[i:z])-db(efx[:,i:z]*.8):6.1f}')
def rms(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('effects',len(LOG)); print('bar  music  fx (dB)'); 
for b in range(18): a,z=int(b*BAR*SR),int((b+1)*BAR*SR); print(b,round(rms(mus[:,a:z]),1),round(rms(efx[:,a:z]*.8),1))
