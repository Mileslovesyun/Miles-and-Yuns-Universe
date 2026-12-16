from measure import *
import matplotlib as mpl
mpl.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
from matplotlib.patches import Rectangle,Circle
import matplotlib.patheffects as pe
ink='#132e46';slate='#415e80';teal='#087f7e';rust='#b34823';grid='#dbe4e7'
mpl.rcParams.update({'font.size':10,'text.color':ink,'axes.labelcolor':ink,'axes.edgecolor':grid,'xtick.color':slate,'ytick.color':slate,'svg.fonttype':'none'})
def start(name,title,sub,xlim,ylim,xlabel='X   /   m',ylabel='Y   /   m'):
 global fig,ax,path
 path='architectural-diagrams/'+name
 fig=plt.figure(figsize=(13,9),facecolor='white')
 fig.text(.055,.945,'MOONPINE    /    ARCHITECTURAL SURVEY                                      GATE F     •     '+name[:2],color=teal,weight='bold')
 fig.text(.055,.886,title,fontsize=24,weight='bold')
 fig.text(.055,.847,sub,fontsize=11)
 ax=fig.add_axes([.072,.119,.715,.677]);ax.set_xlim(*xlim);ax.set_ylim(*ylim);ax.set_aspect('equal')
 ax.set_xlabel('Castle local '+xlabel);ax.set_ylabel('Castle local '+ylabel)
 ax.grid(True,color=grid,lw=.5);ax.set_axisbelow(True)
 fig.text(.055,.027,'WORLD XYZ  =  LOCAL + (35, 25, −245) m      •      +X east    /    +Z south    /    +Y up      •      Upper terrace Y = 0 local',fontsize=10,color=slate)
def finish(notes):
 for i,line in enumerate(notes):
  fig.text(.798,.77-i*.031,line,fontsize=9.6,weight='bold' if line.startswith('•') else 'normal',color=teal if line.startswith('•') else ink)
 fig.savefig(path+'.png',dpi=155);plt.close(fig)
def label(x,y,s,c=ink,sz=9):
 ax.text(x,y,s,ha='center',va='center',fontsize=sz,weight='bold',color=c,path_effects=[pe.withStroke(linewidth=2.5,foreground='white')],zorder=10)
def cut(ids,axis,value,uv):
 for i in ids:
  ts=tri[i];l=[]
  for t in ts[(ts[:,:,axis].min(1)<value)&(ts[:,:,axis].max(1)>value)]:
   pts=[]
   for j in range(3):
    a=t[j];b=t[j-1]
    if (a[axis]<value)!=(b[axis]<value):pts.append((a+(b-a)*(value-a[axis])/(b[axis]-a[axis]))[list(uv)])
   if len(pts)==2:l.append(pts)
  if l:ax.add_collection(LineCollection(l,colors=teal if i in [29,34,36] else slate if i not in core else ink,lw=1.3 if i<47 else .7))
def mask(f):
 ax.contourf(X,Z,f.astype(float),[.5,1.5],colors=['#b8dfd8'],alpha=.78)
 ax.contour(X,Z,f.astype(float),[.5],colors=[teal],linewidths=.85)
def floorlines():
 for f in levels:ax.axhline(f,color=rust,ls='--',lw=.9,zorder=4)
def tags():
 for x,z,n in [(1,-10,'12'),(-3,-7,'00'),(-6,-1,'02'),(0,4,'04'),(6,0,'06'),(13,-6,'08'),(16,-1,'10'),(1,-13,'14'),(5.4,6,'16'),(-9.65,4.6,'23'),(10.3,4.4,'26'),(16.6,5,'34'),(-5,9,'Porch')]:label(x,z,n)
key=['• GLB node IDs','00  North hall','02  West residence','04  Main gable','06  Garden gallery','08  East crosswing','10  East gable','12  Rear gable','14  North bay','16  Garden bay','23  West spire shaft','26  Rotunda','34  Conservatory glass']
start('01-footprint','Building footprint   /   north up','Cut at +1.65 m through the exported meshes. Internal outlines show intersecting solids, not existing rooms.',(-14,23),(13,-16),ylabel='Z   /   m')
mask(floors[0]);cut(range(47),1,1.65,[0,2]);tags()
for w in windows:
 if w['kind'].startswith('double'):
  x,y,z=w['localBase'];ax.plot(x,z,'o',color=rust)
finish(key+['','• Overall GLB building','33.81 × 26.06 m incl. eaves','Green    possible inset','Orange   door motifs','North    −Z'])
def elevation(no,name,idx,sign):
 d=2-idx
 lo,hi=(-14,23) if idx==0 else (-16,13)
 start('%02d-'%no+name,name.capitalize()+' elevation','Orthographic GLB massing with projected facade motifs. Hidden motifs may appear through other masses.',(lo,hi) if sign>0 else (hi,lo),(-1,26),('X' if idx==0 else 'Z')+'   /   m')
 # software ortho z-buffer, opaque colour by source component
 scale=35
 a=np.arange(lo,hi,1/scale);b=np.arange(-1,26,1/scale)
 buf=np.full((len(b),len(a)),-100.);ids=np.full(buf.shape,-1)
 towards=sign*(1 if idx==0 else -1)
 for i in range(47):
  if i in [28,30,33,35]:continue
  for o,p,q in tri[i][:,:,[idx,1,d]]:
   u=p-o;v=q-o;det=u[0]*v[1]-u[1]*v[0]
   if abs(det)<1e-8:continue
   mn=np.min([o,p,q],0);mx=np.max([o,p,q],0)
   l,r=np.searchsorted(a,[mn[0],mx[0]]);j,k=np.searchsorted(b,[mn[1],mx[1]])
   dx=a[None,l:r]-o[0];dy=b[j:k,None]-o[1]
   s=(dx*v[1]-dy*v[0])/det;t=(dy*u[0]-dx*u[1])/det
   dep=towards*(o[2]+s*u[2]+t*v[2]);part=buf[j:k,l:r]
   sel=(s>=-1e-7)&(t>=-1e-7)&(s+t<=1.0000001)&(dep>part)
   part[sel]=dep[sel];ids[j:k,l:r][sel]=i
 rgb=np.zeros((*ids.shape,4))
 for i in range(47):
  c=teal if i in [29,34,36] else slate if i in [1,3,5,7,9,11,13,24,31,46] else ['#d4e0e6','#e4e9ed','#c0d2df'][i%3]
  rgb[ids==i]=mpl.colors.to_rgba(c,.84)
 rgb[(np.roll(ids,1,0)!=ids)|(np.roll(ids,1,1)!=ids)]=mpl.colors.to_rgba(ink)
 ax.imshow(rgb,extent=(lo,hi,-1,26),origin='lower',interpolation='nearest');floorlines()
 for w in windows:
  facing=w['outward'][d]*towards
  if facing<.35:continue
  x=w['localBase'][idx];y=w['aboveTerrace'];width=w['width']*facing;h=w['height']
  ax.add_patch(Rectangle((x-width/2,y),width,h,fc=rust if w['kind'].startswith('double') else '#ffd394',ec=ink,lw=.65))
 finish(['• Looking '+{2:'north',3:'south',4:'east',5:'west'}[no],'Building height 24.15 m','Finial tip 25.368 m*','*Runtime trim omitted','','• Outer forms','Blue    slate','Teal    glass','Gold    window extent','Rust    door extent','Light    solid masses','','• Trial floor lines','0 / 4.15 / 8.80 / 12.50 m','Dashed, not built','See plates 11–16 for','limits and intersections.'])
for a in [(2,'front',0,1),(3,'rear',0,-1),(4,'left',2,1),(5,'right',2,-1)]:elevation(*a)
for num,name,axis,v,span,notes in [(6,'Longitudinal',2,-2.37,(-14,22),['West residence','Main gable / North hall','Garden gallery','East wing','East gable']),(7,'Transverse',0,.83,(-16,13),['Rear gable','North hall','Main gable','South balconies']),(8,'West spire',0,-9.65,(-1,10),['Axis Z +4.60','Barrel Ø4.76 m','Spire starts +15.24','Peak +24.15','Balcony +8.19']),(9,'Glass rotunda',0,10.3,(-2,10),['Axis Z +4.40','Barrel Ø5.58 m','Dome starts +15.32','Cap +21.48','Balcony +6.25']),(17,'Entrance axis',0,-5,(-12,28),['Door Z +5.94','Arch center +11.17','Face +11.55 / eave +11.88','Landing Y −2.50','Lower grade −5.00','Raised base below'])]:
 u=2-axis
 start('%02d-section'%num,name+' section','Cut at '+('X' if axis==0 else 'Z')+f' = {v:+.2f} m. Lines trace actual faces including overlaps. No existing inside wall face is implied.',span,(-6 if num==17 else -1.25,26 if num!=17 else 19),('X' if u==0 else 'Z')+'   /   m')
 cut(range(60),axis,v,[u,1]);floorlines()
 if num in (8,9):
  for obj in aux:
   if 'band' not in obj['name']:continue
   l=np.array(obj['worldMin'])-O;h=np.array(obj['worldMax'])-O
   if l[0]<v<h[0]:ax.add_patch(Rectangle((l[2],l[1]),h[2]-l[2],h[1]-l[1],fc=rust,alpha=.65))
  r=2.38 if num==8 else 2.79;cx=4.6 if num==8 else 4.4
  for s in [-1,1]:ax.plot([cx+s*(r-.3)]*2,[0,12.5],':',color=teal)
  notes+=['Rust   solid runtime bands','Dots   assumed inner line']
 finish(['• Cut references']+notes+['','• Test levels only','0 / 4.15 / 8.80 / 12.50 m','Dashed   hypothetical','Dark   cut stone faces','Blue   caps / other faces','Teal   glass where cut','Base cropped below grade','No finish thickness modeled'])
start('10-conservatory','Conservatory   /   north up','Cut +1.65 m. The west panes are partly clipped at the rotunda. Existing plants reduce clearance.',(8,22),(11,-3),ylabel='Z   /   m')
cut(range(47),1,1.65,[0,2])
for j in range(16):
 a=j*math.pi/8
 if j not in [10,11,12,13]:ax.add_patch(Circle((16.6+3.56*math.sin(a),4.5+3.56*math.cos(a)),.49,color=teal,alpha=.4))
ax.add_patch(Circle((16.6,4.5),.94,color=teal,alpha=.5));ax.add_patch(Circle((16.6,4.5),4.21,ec=rust,ls='--',fill=False))
label(10.3,4.4,'Rotunda');label(16.6,4.5,'Palm');label(13,-1,'East crosswing')
finish(['• Centre','X +16.60   Z +4.50','Base Ø9.28 m','Glass nominal Ø9.02 m','Deck +0.32 m','Shoulder +3.98 m','Skylight +6.16 m','','• Clearance study','Dashed   glass inset only','Subtract overlaps as well','Discs   planter rim radii','Fronds extend beyond','No opening in east wall','No existing entrance'])
for j,f in enumerate(levels):
 start('%02d-level'%(11+j),f'Headroom screen   /   +{f:.2f} m',f'World Y {25+f:.2f} m. Pale green is a possible envelope only. Dark lines are existing masses cut 1.20 m above test level.',(-14,23),(13,-16),ylabel='Z   /   m')
 mask(floors[j]);cut(range(47),1,f+1.2,[0,2])
 for w in windows:
  if f in w['screeningFloorsCut']:ax.plot(*np.array(w['localBase'])[[0,2]],'o',color=rust,ms=4)
 finish(['• Estimated area',f'{metrics["areasM2"][j]:.1f} m² before deductions','2.40 m clear height','0.30 m horizontal inset','5 cm plan cells','No room divisions','','• Exclusions','Glass annex and porch','Stairs, trim, partitions','Flues not deducted','Shaft bands unresolved','','• Orange dots','Nominal window conflict',str(sum(f in w['screeningFloorsCut'] for w in windows))+' assemblies cut','Multiple bands can stack','at the same X,Z.'])
for j in range(2):
 start('%02d-openings'%(15+j),['Opening schedule   /   south and north','Opening schedule   /   west and east'][j],'Facing groups by dominant normal. Numbers match W or D suffixes in WINDOW_DOOR_INVENTORY.json. Projected, including hidden panels.',(-15,23) if j==0 else (-16,15),(-1,39),('X' if j==0 else 'Z')+'   /   m','paired local Y   /   m')
 axis=2 if j==0 else 0
 for k in range(2):
  shift=k*20
  for f in levels:ax.axhline(shift+f,color=rust,ls='--',lw=.7)
  label(-13,shift+18,['SOUTH','NORTH','WEST','EAST'][2*j+k],teal)
 for w in windows:
  n=w['outward'];v=w['localBase']
  if (abs(n[0])>abs(n[2]))!=bool(j):continue
  x=v[2-axis];y=v[1]+20*int(n[axis]*(-1 if j else 1)<0);a=w['width']*abs(n[axis]);h=w['height']
  ax.add_patch(Rectangle((x-a/2,y),a,h,fc=rust if w['id'][0]=='D' else '#c5dee4',ec=ink,lw=.5))
  pos={'W012':(4.5,15.7),'W059':(2.0,15.3),'W013':(7.9,1.9),'W028':(3.1,3.35)}.get(w['id'])
  if pos:
   ax.plot([x,pos[0]],[y+h*.5,pos[1]],color=ink,lw=.8,zorder=8)
   label(*pos,w['id'],ink,8)
  else:label(x,y+h*.5,str(int(w['id'][1:])),ink,6)
 finish(['• Reading the rows','Bottom group   Y as shown','Top group   subtract 20 m','Numbers are call IDs','Rust   applied door','Blue   applied window','Dashed   trial floors','Panel extents, not holes','Overlapping projections','See JSON for full XYZ','','• Portal candidates','D051   south','D105–107   north','No operable leaves'])
