import json,pickle,numpy as np,collections
A=json.load(open('a/rows.json'));B=json.load(open('b/rows.json'));MA=pickle.load(open('a/mesh.pkl','rb'));MB=pickle.load(open('b/mesh.pkl','rb'))
print('ucgen',sum(len(f) for v,f in MA))
g=lambda R,k:[i for i,r in enumerate(R) if k in r['path']]
ia,ib=g(A,'0803-020'),g(B,'0803-014')
al=lambda v:np.c_[360.85-v[:,0],329.3-v[:,1],v[:,2]-66.2]
print(len(ia),len(ib)); fix=[];mov=[];T=[]
for i,j in zip(ia,ib):
    va,vb=MA[i][0].astype(float),al(MB[j][0].astype(float))
    if va.shape!=vb.shape: print('uyumsuz',A[i]['src'],B[j]['src']);continue
    d=vb-va
    if np.ptp(d,axis=0).max()<.6: fix.append(i);T.append(d.mean(0))
    else: mov.append((i,va,vb))
print('oteleme',collections.Counter(tuple(np.round(t).astype(int)) for t in T).most_common(6))
P=np.vstack([m[1][::7] for m in mov]);Q=np.vstack([m[2][::7] for m in mov])
c,e=P.mean(0),Q.mean(0);U,S,V=np.linalg.svd((P-c).T@(Q-e));R=V.T@np.diag([1,1,np.sign(np.linalg.det(V.T@U.T))])@U.T
t=e-R@c; print('R',R.round(3),'hata',np.abs((R@P.T).T+t-Q).max()); t0=np.array(collections.Counter(tuple(np.round(t,2)) for t in T).most_common(1)[0][0])
M=np.eye(3)-R; s=(t-t0); xz=np.linalg.solve(M[np.ix_([0,2],[0,2])],s[[0,2]]); print('pivot A xz',xz,'aci',np.degrees(np.arctan2(R[0,2],R[0,0])))
print('SABIT',sorted({A[i]['src'][:30] for i in fix})); print('DONEN',sorted({A[m[0]]['src'][:30] for m in mov}))
json.dump(dict(fix=fix,mov=[m[0] for m in mov],pivot=xz.tolist()),open('intake.json','w'))
# agir parcalar
c=collections.Counter()
for r,(v,f) in zip(A,MA): c[r['src'].rstrip('0123456789')[:40]]+=len(f)
print(c.most_common(45))
for i,r in enumerate(A):
    if '0803-046' in r['path'] or '0803-015' in r['path'] or r['path'][-1]=='0803-049':
        b=r['bb']; m=max(b[3]-b[0],b[4]-b[1],b[5]-b[2])
        if m>40 and '0803-049' not in r['path']: print(i,r['src'][:34],'/'.join(r['path'][2:])[:40],[round(x) for x in b])
