import subprocess,numpy as np,cv2,json
W,H,F=960,540,10
p=subprocess.Popen(['ffmpeg','-v','error','-t','176','-i','qm18.mp4','-vf',f'fps={F},scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
pol=np.array([[165,160],[815,160],[940,330],[10,330]]); M=np.zeros((H,W),'u1'); cv2.fillPoly(M,[pol],255)
for a,b,c,d in [(70,155,105,210),(275,205,345,250),(630,205,695,250),(118,155,160,258)]: M[b:d,a:c]=0
K=[]
while True:
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    im=np.frombuffer(b,'u1').reshape(H,W,3); h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    m=cv2.inRange(h,(3,95,150),(17,255,255))&M
    d=cv2.dilate(m,np.ones((7,7),'u1')); n,lab,st,ce=cv2.connectedComponentsWithStats(d)
    c=[]
    for i in range(1,n):
        s=lab==i; a=int((m[s]>0).sum())
        if a>=12:
            ys,xs=np.nonzero(s&(m>0)); c.append((float(xs.mean()),float(ys.mean()),a))
    K.append(sorted(c,key=lambda x:-x[2])[:8])
A={6:(367,393),105:(239,510),110:(179,531),115:(149,563),120:(164,553),125:(277,533),130:(345,448),135:(350,459),140:(375,448),145:(473,469)}
for t0,(ax,ay) in A.items():
    for t in range(int(t0*F)-2,int(t0*F)+3): K[t]=[c for c in K[t] if np.hypot(c[0]*2-ax,c[1]*2-ay)<110] or [(ax/2,ay/2,150)]
for t in range(0,55): K[t]=[]
N=len(K); D=45 # viterbi, kayıp durum serbest
best=[{} for _ in K]; 
S=[];B=[]
for t in range(N):
    row=[];bk=[]
    for (x,y,a) in K[t]:
        g=min(a,200)/40; bs,bi=g-5,None
        for q in range(1,min(t,D)+1) if t not in () else []:
            for j,(u,v,_) in enumerate(K[t-q]):
                r=np.hypot(x-u,y-v); 
                if r<=10+9*q:
                    sc=S[t-q][j]+g-r*.05-(q-1)*.5
                    if sc>bs: bs,bi=sc,(t-q,j)
        row.append(bs);bk.append(bi)
    S.append(row);B.append(bk)
e=max(((S[t][j],t,j) for t in range(N) for j in range(len(S[t]))))
yol=[];cur=(e[1],e[2])
while cur: yol.append((cur[0]/F,K[cur[0]][cur[1]][0]*2,K[cur[0]][cur[1]][1]*2,K[cur[0]][cur[1]][2]));cur=B[cur[0]][cur[1]]
yol=yol[::-1]; json.dump(yol,open('yol.json','w'))
print(len(yol),N,yol[0],yol[-1]); print('bosluklar',[(round(a[0],1),round(b[0]-a[0],1)) for a,b in zip(yol,yol[1:]) if b[0]-a[0]>.55])
