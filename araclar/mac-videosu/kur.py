import json,subprocess,sys,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
FPS=30; SARI=(255,206,46); SX=1270; SY=706+48
B=[(5.0,27.5,'Otonom bölüm','Kırmızı ittifaktayız. 20 saniye boyunca kumandalara kimse dokunmuyor, robotlar kendi programıyla çalışıyor.'),
   (55.0,84.0,'Sürücülü bölüm','Kumandalar artık öğrencilerde. Orta alandan top toplayıp kendi bölgemize dönüyoruz, ittifakımız 29-28 öne geçiyor.'),
   (112.0,128.0,'Fark açılıyor','Kırmızı ittifak kısa sürede 29 puandan 48 puana çıkıyor.'),
   (157.0,172.5,'Son saniyeler','Kırmızı ittifak önde. Süre bitene kadar top atmayı sürdürüyoruz.'),
   (186.0,193.0,None,None)]
from fontTools.ttLib import TTFont
EXT={w:set(TTFont(f'latin-ext-{w}.ttf').getBestCmap())-set(TTFont(f'latin-{w}.ttf').getBestCmap()) for w in (400,700)}
def F(w,b,s): return ImageFont.truetype(f'{b}-{w}.ttf',s)
def yaz(d,xy,t,w,s,renk):  # Türkçe harfler latin-ext dosyasında
    x,y=xy; a,b=F(w,'latin',s),F(w,'latin-ext',s)
    for c in t:
        f=b if ord(c) in EXT[w] else a; d.text((x,y),c,font=f,fill=renk,anchor='ls'); x+=f.getlength(c)
    return x
def en(t,w,s): return sum((F(w,'latin-ext',s) if ord(c) in EXT[w] else F(w,'latin',s)).getlength(c) for c in t)
y=np.array(json.load(open('yol.json'))); T=np.arange(0,175,1/FPS)
def duz(v):
    v=np.interp(T,y[:,0],v); k=9; p=np.pad(v,k,mode='edge'); v=np.median(np.lib.stride_tricks.sliding_window_view(p,2*k+1),1)
    g=np.exp(-.5*(np.arange(-15,16)/6)**2); return np.convolve(np.pad(v,15,mode='edge'),g/g.sum(),'valid')
X,Y=duz(y[:,1]),duz(y[:,2]); UST=706
def panel(i):
    im=Image.new('RGB',(1920-665,1080-UST),(0x38,0x20,0x5a)); d=ImageDraw.Draw(im); _,_,b,a=B[i]
    yaz(d,(50,116),b,700,64,(255,255,255)); yaz(d,(SX-665+100-en('Bizim ittifak',700,26)/2,36),'Bizim ittifak',700,26,SARI); yaz(d,(SX-665+500-en('Rakip',700,26)/2,36),'Rakip',700,26,(205,190,225)); sat='';yy=216
    for k in a.split():
        if en(sat+k,400,39)>1120: yaz(d,(50,yy),sat,400,39,(255,255,255)); yy+=54; sat=''
        sat+=k+' '
    yaz(d,(50,yy),sat,400,39,(255,255,255))
    yaz(d,(50,346),'Avrasya Regional 2026, 18. sıralama maçı. Kısaltılmış görüntü.',400,27,(205,190,225)); return np.array(im)
def etiket():
    im=Image.new('RGBA',(170,128),(0,0,0,0)); d=ImageDraw.Draw(im); d.rounded_rectangle((3,3,167,73),12,fill=SARI+(255,),outline=(30,16,48,255),width=5)
    d.polygon([(58,70),(112,70),(85,122)],fill=SARI+(255,)); d.line([(58,73),(85,122),(112,73)],fill=(30,16,48,255),width=5); yaz(d,(85-en('8092',700,54)/2,57),'8092',700,54,(30,16,48,255)); return np.array(im)
i=int(sys.argv[1]); t0,t1,bas,_=B[i]; et=etiket(); pa=panel(i) if bas else None
r=subprocess.Popen(['ffmpeg','-v','error','-ss',str(t0),'-t',str(t1-t0),'-i','qm18.mp4','-vf',f'fps={FPS}','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
w=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r',str(FPS),'-i','-','-ss',str(t0),'-t',str(t1-t0),'-i','qm18.mp4','-map','0:v','-map','1:a','-af',f'afade=t=in:d=0.25,afade=t=out:st={t1-t0-0.25}:d=0.25','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',f'b{i}.mkv'],stdin=subprocess.PIPE)
n=0;onc=None;par=-99
while True:
    b=r.stdout.read(1920*1080*3)
    if len(b)<1920*1080*3: break
    im=np.frombuffer(b,'u1').reshape(1080,1920,3)
    if bas:
        t=t0+n/FPS; k=min(int(t*FPS),len(X)-1); x,v=X[k],Y[k]; o=im.copy()
        kx=int(np.clip(x-178,0,1920-355)); ky=int(np.clip(v-95,166,UST-200)); yk=cv2.resize(im[ky:ky+200,kx:kx+355],(665,374),interpolation=cv2.INTER_LANCZOS4)
        o[UST:,:665]=yk; o[UST:,665:]=pa; o[UST:UST+6]=SARI
        sk=im[62:127,780:1140]; kr=sk[:,20:118].astype('i2')
        if onc is not None and np.abs(kr-onc).mean()>6: par=n
        onc=kr; o[SY:SY+108,SX:SX+600]=cv2.resize(sk,(600,108),interpolation=cv2.INTER_LANCZOS4)
        if n-par<18: cv2.rectangle(o,(SX+5,SY+5),(SX+194,SY+102),SARI,10)
        gor= not(58.7<t<66.2) and t>6.1
        if gor:
            px=int(np.clip(x-85,0,1750)); py=int(max(166,v-42-128+4*np.sin(t*5))); al=et[...,3:]/255.; o[py:py+128,px:px+170]=(et[...,:3]*al+o[py:py+128,px:px+170]*(1-al)).astype('u1')
        im=o
    w.stdin.write(im.tobytes()); n+=1
w.stdin.close(); w.wait(); print(i,n)
