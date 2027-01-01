import FreeCAD, Import, json, pickle, os, numpy as np, time
D=os.environ['MD']+'/'; t0=time.time()
log=open(D+'log.txt','w',encoding='utf-8')
doc=FreeCAD.newDocument('a'); Import.insert(D+'m.stp','a'); log.write('import %.0f\n'%(time.time()-t0)); log.flush()
rows=[];tr=[];cache={}
def leaf(l,t,p,path):
    s=t.Shape
    if not s.Faces: return
    k=t.Name
    if k not in cache:
        q=s.copy(); q.Placement=FreeCAD.Placement()
        v,f=q.tessellate(1.0)
        cache[k]=(np.array([[a.x,a.y,a.z] for a in v]).reshape(-1,3),np.array(f,'i4').reshape(-1,3),s.Volume)
    v,f,vol=cache[k]
    if not len(v): return
    # t.Shape carries t.Placement, already folded into p for plain objects
    m=np.array(p.toMatrix().A).reshape(4,4); w=(v@m[:3,:3].T+m[:3,3]).astype('f4')
    rows.append(dict(name=l,src=t.Label,path=path,bb=[float(x) for x in np.r_[w.min(0),w.max(0)]],vol=vol)); tr.append((w,f))
def walk(o,pl,path):
    if o.TypeId=='App::Link':
        t=o.getLinkedObject(True); p=pl.multiply(o.Placement)
        if t.TypeId=='App::Part' or hasattr(t,'Group'):
            for c in t.Group: walk(c,p,path+[o.Label])
        elif hasattr(t,'Shape'): leaf(o.Label,t,p,path)
    elif o.TypeId=='App::Part' or hasattr(o,'Group'):
        p=pl.multiply(o.Placement)
        for c in o.Group: walk(c,p,path+[o.Label])
    elif hasattr(o,'Shape'): leaf(o.Label,o,pl.multiply(o.Placement),path)
for o in doc.RootObjects: walk(o,FreeCAD.Placement(),[])
json.dump(rows,open(D+'rows.json','w')); pickle.dump(tr,open(D+'mesh.pkl','wb'))
log.write('done %.0f n=%d\n'%(time.time()-t0,len(rows))); log.close()
