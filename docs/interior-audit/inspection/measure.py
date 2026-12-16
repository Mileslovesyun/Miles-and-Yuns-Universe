import json,struct,math
from pathlib import Path
from collections import Counter
import numpy as np
d=Path('../../public/assets/castle/moonpine-D.glb').read_bytes()
length=struct.unpack_from('<I',d,12)[0]
g=json.loads(d[20:20+length])
def get(i):
 a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]
 assert not v.get('byteStride')
 return np.frombuffer(d,{5123:'<u2',5125:'<u4',5126:'<f4',5121:'u1'}[a['componentType']],a['count']*(3 if a['type']=='VEC3' else 1),28+length+v.get('byteOffset',0)+a.get('byteOffset',0)).astype(float)
O=np.array([35,25,-245])
def vec(a):return np.round(a,5).tolist()
def dims(lo,hi):return dict(worldMin=vec(lo+O),worldMax=vec(hi+O),worldCenter=vec((lo+hi)/2+O),widthHeightDepth=vec(hi-lo),rotationXYZdeg=[0,0,0])
tri=[];items=[]
core=[0,2,4,6,8,10,12,14,16,23,26]
access={0:'central crossing',2:'porch via D051 after cutting solid backing',4:'west or north hall',6:'main gable or bay',8:'gallery or east gable',10:'east crosswing',12:'north hall',14:'rear gable',16:'gallery',23:'west residence',26:'gallery or east crosswing',34:'east wing or rotunda',29:'vertical access from rotunda'}
for i,n in enumerate(g['nodes']):
 assert set(n)=={'mesh','name'}
 p,=g['meshes'][n['mesh']]['primitives']
 t=get(p['attributes']['POSITION']).reshape(-1,3)[get(p['indices']).astype(int)].reshape(-1,3,3)
 tri.append(t); xyz=t.reshape(-1,3);lo=xyz.min(0);hi=xyz.max(0)
 edges=Counter(tuple(sorted([tuple(a),tuple(b)])) for u in t.round(5) for a,b in zip(u,np.roll(u,1,axis=0)))
 typ=('joined stair boxes' if i==54 else 'gable prism' if i<14 and i%2==0 else 'folded slate cap' if 'slate' in n['name'] else 'lathed or faceted mass' if i in [14,15,16,17,19,23,24,25,26,27,31,32,36,59] else 'open glazing skin' if i in (29,34) else 'joined rod frames' if i in (28,30,33,35) else 'arched extrusion' if i==44 else 'gable prism' if i==45 else 'box or joined extrusions')
 items.append(dict(id=i,name=n['name'],**dims(lo,hi),type=typ,material=g['materials'][p['material']]['name'],triangles=len(t),allEdgesPaired5dp=all(v==2 for v in edges.values()),accessStudy=access.get(i,'external only' if 'balcony' in n['name'] else None),constraint='closed mass, overlap and internal faces' if i in core else 'glazed, no portal' if i in [29,34] else 'no independent room assumed',estimatedAreaBeforeOverlap=None))
def total(ids):
 pts=np.concatenate([tri[i].reshape(-1,3) for i in ids]);return dims(pts.min(0),pts.max(0))
raw=json.load(open('inspection/detectors.json'))
groups=[(20,'West round tower'),(32,'Rotunda'),(40,'Main gable'),(44,'West residence'),(50,'Garden bay'),(51,'Door allowance'),(55,'Spire'),(56,'West residence'),(57,'Garden gallery'),(59,'Main gable'),(65,'Rear gable'),(72,'East gable'),(79,'West residence'),(90,'East crosswing'),(102,'North hall'),(104,'North hall'),(107,'North bay')]
windows=[]
for i,s in enumerate(raw['samples']):
 m=np.array(s['m']).reshape(4,4).T
 x,y,z,w,h=[s[k] for k in 'xyzwh']
 door=s['door'];a=m[:3,2];v=(m@[x,y,z,1])[:3]
 owner=next(n for end,n in groups if i<end)
 dormer=51<=i<59 or i in [102,103]
 flag={27:'buried in garden bay',28:'buried in garden bay',44:'partial main gable overlap',45:'partial main gable overlap',89:'partial rotunda overlap'}.get(i)
 q=dict(id=('D' if door else 'W')+str(i+1).zfill(3),building=owner,kind='double door motif' if door else 'dormer' if dormer else 'window',worldBase=vec(v+O),localBase=vec(v),litFrontBase=vec(v+O+[0,.04,0]+.235*a),outward=vec(a),yawDeg=round(math.degrees(math.atan2(a[0],a[2]))%360,4),width=w,height=h,aboveTerrace=round(y,5),top=round(y+h,4),floorEstimate='roof' if dormer else 'ground' if y<3 else 'lower upper' if y<7.5 else 'upper' if y<11 else 'high',material='M134 + wood M133, trim M130/131/132/135',transparent=False,emissivePanel=True,wallOpening=False,overlapNote=flag,screeningFloorsCut=[f for f in (4.15,8.8,12.5) if y<f<y+h-1e-6])
 if door:q.update(functional=False,pivot=False,separateMovableLeaves=False,passable=False,collision='terraceClear region exclusion, no door collider',woodLeafSize=vec([w*.466,(h-.55*w)*.98,.09]))
 windows.append(q)
def save(path,obj):Path(path).write_text(json.dumps(obj,indent=2,ensure_ascii=False))
save('WINDOW_DOOR_INVENTORY.json',dict(method='Executed estate.ts windowBay calls before batching. Sequential IDs include doors. XYZ metres. Yaw from +Z toward +X. Nominal aperture at local datum. Emissive infill starts 0.04 above, is 0.025 deep. No verified visibility implied. Floor labels estimated by sill. See survey for non-arched glazing.',windowsAndDoors=windows,otherGlazing=[items[i] for i in [29,34,36]]))
# Upper envelope of each actual triangle projected to a 5 cm grid
step=.05
X,Z=np.meshgrid(np.arange(-14+step/2,23,step),np.arange(-16+step/2,13,step))
def height(i):
 top=np.zeros_like(X)
 for a,b,c in tri[i]:
  u=b-a;v=c-a;det=u[0]*v[2]-u[2]*v[0]
  if abs(det)<1e-8:continue
  mn=np.min([a,b,c],0);mx=np.max([a,b,c],0)
  ix=np.searchsorted(X[0],[mn[0],mx[0]]);iz=np.searchsorted(Z[:,0],[mn[2],mx[2]])
  k=np.s_[iz[0]:iz[1],ix[0]:ix[1]]
  dx=X[k]-a[0];dz=Z[k]-a[2];l=(dx*v[2]-dz*v[0])/det;r=(dz*u[0]-dx*u[2])/det
  top[k]=np.maximum(top[k],np.where((l>=-1e-8)&(r>=-1e-8)&(l+r<=1.0000001),a[1]+l*u[1]+r*v[1],0))
 return top
def inset(mask):
 out=mask.copy()
 for j in range(-6,7):
  for k in range(-6,7):
   if j*j+k*k<=36:out &= np.roll(mask,(j,k),(0,1))
 return out
H={i:height(i) for i in core}
for i,h in H.items():items[i]['estimatedAreaBeforeOverlap']=round(inset(h>=2.4).sum()*step**2,2)
top=np.maximum.reduce(list(H.values()))
# Towers are stepped. Replace vertical projection of flared crowns with narrow barrel for full-height screening.
for i,(x,z,r) in [(23,(-9.65,4.6,2.38)),(26,(10.3,4.4,2.79))]:
 a=np.arctan2(X-x,Z-z);rho=np.hypot(X-x,Z-z)*np.cos(a%(np.pi/24)-np.pi/48)/np.cos(np.pi/48)
 H[i]=np.where(rho<=r,H[i],0)
roof=np.maximum.reduce(list(H.values()))
levels=[0,4.15,8.8,12.5]
floors=[inset(roof>=y+2.4) for y in levels]
for i in (23,26):items[i]['estimatedAreaBeforeOverlap']=round(inset(H[i]>2.4).sum()*step**2,2)
aux=[]
for j,(x,z,w,dep) in enumerate([(4,-17.5,44,5),(-17.5,-.5,1,29),(24.5,-.5,3,29)]):
 for mat,b,t in [('stone',-25.175,-.225),('snow',-.27,0)]:
  aux.append(dict(name=['north','west','east'][j]+' walk '+mat,**dims(np.array([x-w/2,b,z-dep/2]),np.array([x+w/2,t,z+dep/2]))))
for x,z,y,w,dep in [(0,7.9,8.82,4.78,1.19),(0,7.9,4.18,3.41,1.15),(-9.65,6.96,8.22,2.98,2.18),(10.3,7.09,6.28,3.12,2.06)]:
 aux.append(dict(name='balcony overlay slab',**dims(np.array([x-w/2,y-.275,z-dep/2]),np.array([x+w/2,y-.005,z+dep/2]))))
for i,b in enumerate(raw['boxes']):
 if b['type']=='CylinderGeometry' and b['max'][0]-b['min'][0]>4:aux.append(dict(name='tower band '+b['c'],**dims(np.array(b['min']),np.array(b['max']))))
metrics=dict(upperProjectionVolumeM3=round(top.sum()*step**2,2),barrelApproxVolumeM3=round(roof.sum()*step**2,2),areasM2=[round(f.sum()*step**2,2) for f in floors])
save('CASTLE_GEOMETRY_INVENTORY.json',dict(method='All GLB mesh nodes, baked coordinates. World XYZ metres. Node pivots at [35,25,-245]. Center means world AABB midpoint. Null area means no room assigned. Estimated areas are 5 cm raster approximations of individual bottom envelopes at 2.4m, inset .30m, non-additive. Tower upper flares omitted from barrel estimates. Runtime overlay boxes use world axes. Joined surfaces may include disconnected solids.',architecture=total(range(47)),wholeGLB=total(range(60)),core=total(core),nodes=items,runtimeBoxes=aux,estimates=metrics,otherRuntime='inspection/runtime.json objects, inspection/detectors.json selected unmerged primitive local bounds'))
if __name__=='__main__':
 print(metrics,len(aux),total(range(47)),total(core))
 for i in [*core,29,34,37,44,54,55,56,57,58,59]:print(i,items[i]['name'],items[i]['widthHeightDepth'],items[i]['worldCenter'],items[i]['estimatedAreaBeforeOverlap'])
 print(Counter(f for w in windows for f in w['screeningFloorsCut']))
