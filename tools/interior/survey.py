"""Moonpine 01. All geometry in local metres. Run from project root."""
from pathlib import Path
import json, struct, itertools
from functools import lru_cache
import numpy as np
from shapely import MultiPoint, Point, box, Polygon, union_all, get_parts, LineString
from shapely.geometry import mapping
from shapely.affinity import rotate
from PIL import Image
import matplotlib.pyplot as plt
from matplotlib.patches import PathPatch
from matplotlib.path import Path as Ring
from shapely.geometry.polygon import orient
from scipy.ndimage import label
out=Path('evidence/interior/01')
audit=Path('docs/interior-audit')
openings=json.loads((audit/'WINDOW_DOOR_INVENTORY.json').read_text())['windowsAndDoors']
runtime=json.loads((out/'runtime.json').read_text())
data=Path('public/assets/castle/moonpine-D.glb').read_bytes()
length=struct.unpack_from('<I',data,12)[0]
doc=json.loads(data[20:20+length])
def accessor(i):
    a=doc['accessors'][i]
    v=doc['bufferViews'][a['bufferView']]
    assert not v.get('byteStride')
    return np.frombuffer(data,{5123:'<u2',5125:'<u4',5126:'<f4',5121:'u1'}[a['componentType']],
        a['count']*(3 if a['type']=='VEC3' else 1),28+length+v.get('byteOffset',0)+a.get('byteOffset',0))
mesh=[]
for node in doc['nodes']:
    assert set(node)=={'mesh','name'}
    p,=doc['meshes'][node['mesh']]['primitives']
    mesh.append(accessor(p['attributes']['POSITION']).reshape(-1,3)[accessor(p['indices'])].astype(float).reshape(-1,3,3))
assert len(mesh)==60
core=[0,2,4,6,8,10,12,14,16,23,26]
def segments(i,h,axis=1):
    t=mesh[i]
    a,b=t,np.roll(t,-1,axis=1)
    cross=(a[:,:,axis]>h)!=(b[:,:,axis]>h)
    a,b=a[cross],b[cross]
    return np.delete(a+(b-a)*((h-a[:,axis])/(b[:,axis]-a[:,axis]))[:,None],axis,1).reshape(-1,2,2)
@lru_cache(None)
def section(i,h):
    # Only convex horizontal profiles (host prisms, drums, slabs and glazed skins).
    return MultiPoint(segments(i,h).reshape(-1,2).round(5)).convex_hull
def envelope(h):
    return union_all([section(i,h) for i in core+[24,29]])
def parts(g):
    return sorted([p for p in get_parts(g) if p.area>.001],key=lambda p:-p.area)
def mask(y,height=2.4):
    # Include every horizontal change in profile along the standing column.
    levels=[y+.001,y+height]
    levels+=[v+d for v in breaks if y+.002<v<y+height-.001 for d in (-.0001,.0001)]
    g=envelope(levels[0])
    for v in levels[1:]:
        g=g.intersection(envelope(v))
    return g.buffer(-.30,join_style=2).difference(union_all([section(i,v) for i in [21,22] for v in levels]))
breaks=sorted({float(v) for i in core+[24,29,21,22] for v in np.unique(mesh[i][:,:,1])})
levels=[0,4.15,7.30,8.80,12.50,15.24,15.55]
masks={y:mask(y) for y in levels}
def screen(y):
    nominal=[w['id'] for w in openings if w['localBase'][1]<y<w['top']]
    trim=[w['id'] for w in runtime['trim'] if w['min'][1]<y and w['max'][1]>y-.22]
    return dict(standing=[round(p.area,2) for p in parts(masks[y])],
       capsuleRegions=[round(p.area,2) for p in parts(masks[y].buffer(-.35))],
       nominal=nominal,slabTrimCandidates=trim,
       overlap={f'{a}/{b}':round(g.area,3) for a,b in itertools.combinations(core,2)
        if (g:=section(a,y+.001).intersection(section(b,y+.001))).area>.001})
checks={y:screen(y) for y in levels}
assert [len(checks[y]['nominal']) for y in [8.8,12.5]]==[20,13]
for y,g in checks.items():print(y,g['standing'],len(g['nominal']))
# Subtract projecting trim on every locally affected proposed plate.
def keepouts(y):
    return union_all([box(w['min'][0]-.03,w['min'][2]-.03,w['max'][0]+.03,w['max'][2]+.03)
      for w in runtime['trim'] if w['id'] in checks[y]['slabTrimCandidates']])
stair=box(-3.6,-4.1,2.4,-.1)
flights=[]
for base,top,n in [(0,4.15,24),(4.15,8.8,26)]:
    run=(n/2-1)*.28
    landing=(6-run)/2
    step=(top-base)/n
    assert stair.within(masks[top]) and step<=.18
    # Full opening except arrival landing. Stack matching flights, .22 m structure.
    path=[]
    for i in range(n+1):
        x=-3.6+landing+min(i,n-i,n/2-1)*.28
        z=-1.1 if i<n/2 else -3.1
        y=base+step*i
        path.append([round(x,3),round(y,4),z])
        assert Point(x,z).buffer(.35).within(stair)
    flights.append(dict(risers=n,rise=step,landing=landing,run=run,clearWidth=1.5,points=path))
assert min(b[1]-a[1]-.22 for a,b in zip(*(f['points'] for f in flights)))>2.4
# Above grand stair, reserve a separate ridge ascent. Verify the approach and head volume.
ridge=[]
for i in range(23):
    z=5.37-min(i,21)*.27
    y=8.8+3.7*i/22
    assert box(-.55,z-.35,.55,z+.35).within(mask(y))
    ridge.append([0,round(y,3),round(z,3)])
# Thin swept plan for opening through 37 and 02 and the runtime fills.
sweeps=[]
for sign in [-1,1]:
    hinge=(-5+sign*1.169,6.205)
    leaf=box(min(hinge[0],-5+sign*.041),6.15,max(hinge[0],-5+sign*.041),6.39)
    sweeps.append(union_all([rotate(leaf,sign*a,origin=hinge) for a in range(91)]))
openWidth=2*(1.169-.185)
assert openWidth>1.8 and 2.069-.024>1.8
assert not union_all(sweeps).intersects(LineString([(-5,6.76),(-5,11)]).buffer(.35))
door={}
for w in openings:
    if not w['id'].startswith('D'):continue
    b=w['height']-.55*w['width']
    door[w['id']]=dict(leafHeight=.98*b,leafWidth=.466*w['width'],datum=w['localBase'],straightUnderBar=b-.024,
      passage=openWidth if w['id']=='D051' else w['width']-.12)
# Disjoint assignment of finish zones. Remaining space forms circulation.
west=Point(-9.65,4.6).buffer(2.08)
east=Point(10.3,4.4).buffer(2.49)
central=box(-4.05,-4.4,3.05,7.4)
landingWing=box(-4.80,2.89,-2.88,4.05)
splitRun=box(-4.05,.65,-2.88,2.89)
cut=landingWing.union(splitRun)
slopes=box(-.55,-1.5,.55,6.57)
annex=section(34,1).buffer(-.30).difference(envelope(1).buffer(.30))
plants=[Point(16.6,4.5).buffer(.97)]+[Point(16.6+3.56*np.sin(j*np.pi/8),4.5+3.56*np.cos(j*np.pi/8)).buffer(.52) for j in range(16) if j not in [10,11,12,13]]
garden=annex.difference(union_all(plants))
zones={
0:[('02',stair),('16G',west),('17G',east),('01',box(-8.1,-1.8,-2.85,5.6)),('03',box(-2.85,-.1,2.85,7.15)),
 ('05',box(3,-2.8,8.6,4.3)),('06',box(10,-7.9,15,-1.6)),('04',box(2.65,-8.5,8.1,-3.5)),('Bay',box(-1.65,-13.8,4.1,-10.1))],
4.15:[('02',stair),('16U',west),('17U',east),('08',box(-2.75,.3,2.75,7)),('09a',box(-6.15,.35,-2.75,5.4)),
 ('09b',box(-9.2,-3.95,-5.5,.35)),('10',box(11.5,-5.9,17.8,1.4)),('11',box(-2.1,-8.3,4.5,-5)),('12',box(-2.1,-11.7,4.5,-8.3))],
7.3:[('13',box(-2.1,-11.7,4.55,-4.7)),('14',box(11,-7.8,17.6,-1)),('15',box(-9.25,-4.8,-4.05,1.7))],
8.8:[('02',stair.difference(slopes)),('18S',slopes)],
12.5:[('19W',box(-13,1,-7,8)),('19E',box(7,1,14,8)),('18S',slopes),('18',box(-6,-14,7,8))],
15.24:[('20',box(-13,1,-7,8))],15.55:[('17',box(7,1,14,8))]}
plans={}
for y,items in zones.items():
    p=masks[y].difference(keepouts(y))
    if y==7.3:p=p.difference(central.union(west).union(east)).union(landingWing)
    if y==8.8:p=p.intersection(central).difference(cut)
    if y==15.24:p=p.intersection(items[0][1])
    if y==15.55:p=p.intersection(items[0][1])
    areas={}
    for name,zone in items:
        area=p.intersection(zone)
        if area.area<.1:continue
        areas[name]=parts(area)[0]
        p=p.difference(areas[name])
    if p.area>.1:areas['Link']=union_all(parts(p))
    if not y:areas['07']=garden
    plans[y]=areas
    print(y,{name:round(a.area,1) for name,a in areas.items()})
    checks[y]['zones']={name:{'area':round(a.area,2),'boundary':mapping(a.simplify(.005))} for name,a in areas.items()}
    checks[y]['sharedEdges']={a+'/'+b:round(dist,3) for a,b in itertools.combinations(areas,2)
       if (dist:=areas[a].boundary.intersection(areas[b].boundary).length)>.75}
    for a,b in itertools.combinations(areas,2):assert areas[a].intersection(areas[b]).area<.001
# Balcony upper bound after .12 rail and .35 capsule, then subtract actual lower wall and decorative projections.
balconies={}
for i,y,depth,wid,level in [(18,4.15,1.15,3.41,4.18),(20,8.8,1.19,4.78,8.82),(17,4.15,0,0,4.18),(19,8.8,0,0,8.84),(15,4.32,0,0,4.32),(25,8.19,2.18,2.98,8.22),(27,6.25,2.06,3.12,6.28)]:
    slab=section(i,y-.05)
    if depth:
        x,z={18:(0,7.9),20:(0,7.9),25:(-9.65,6.96),27:(10.3,7.09)}[i]
        slab=box(x-wid/2,z-depth/2,x+wid/2,z+depth/2)
    wall=envelope(level+.07)
    free=slab.buffer(-.12).difference(wall)
    trim=union_all([box(a['min'][0],a['min'][2],a['max'][0],a['max'][2]) for a in runtime['trim'] if a['min'][1]<level+1.8 and a['max'][1]>level])
    balconies[i]=dict(y=level,exposed=round(free.area,3),capsuleUpper=round(free.buffer(-.35).area,3),closedTrim=round(free.difference(trim).buffer(-.35).area,3))
print(balconies)
differences={}
for path in out.glob('*-probe.png'):
    a=np.asarray(Image.open(path)).astype(int)
    b=np.asarray(Image.open(str(path).replace('-probe',''))).astype(int)
    changed=np.max(abs(a-b),axis=2)>20
    r,c=np.nonzero(changed)
    differences[path.stem]=[int(changed.sum()),[int(v) for v in (min(c),min(r),max(c),max(r))]]
print(differences)
(out/'survey.json').write_text(json.dumps(dict(floors=checks,balconies=balconies,doors=door,stairs=flights,ridge=ridge,markers=differences),indent=2))
# Repeatable review plates. Light grey is host mass outside this level's assignment.
navy='#132e43'; ink='#244459'; copper='#974926'
names={'01':'Entrance','02':'Stair','03':'Living','04':'Hearth','05':'Dining','06':'Kitchen','07':'Garden','08':'Bedroom','09a':'Dressing','09b':'Bath','10':'Lounge','11':'Gallery','12':'Memory','13':'Library','14':'Study','15':'Christmas','16G':'West','17G':'East','16U':'West','17U':'East','Bay':'Sitting','18':'Archive','18S':'Ridge','19W':'West','19E':'Instruments','20':'Spire','17':'Dome'}
def draw(ax,g,color,edge='#fdfaf4',lw=1):
    for p in parts(g):
        p=orient(p)
        path=Ring.make_compound_path(*[Ring(np.array(r.coords)) for r in [p.exterior,*p.interiors]])
        ax.add_patch(PathPatch(path,facecolor=color,edgecolor=edge,lw=lw))
def sheet(title,note):
    fig,ax=plt.subplots(figsize=(10,7.65))
    fig.patch.set_facecolor('#fbf9f5')
    fig.text(.055,.947,'M O O N P I N E    /    ARCHITECTURAL SURVEY                                         01    •    FEASIBILITY',fontsize=10,color=copper,weight='bold')
    fig.text(.052,.883,title,size=23,weight='bold',color=navy)
    fig.text(.055,.843,note,size=10,color=ink)
    ax.set_position([.06,.10,.88,.70]);ax.set_aspect('equal')
    ax.set_facecolor('#fbf9f5');ax.tick_params(colors=ink,labelsize=8,length=0,pad=5)
    ax.set_axisbelow(True);ax.grid(color='#eae6df',lw=.65)
    for s in ax.spines.values():s.set_visible(False)
    return fig,ax
def save(fig,key,foot):
    fig.text(.055,.038,foot,fontsize=9,color=ink)
    fig.savefig(out/(key+'.png'),dpi=160)
    plt.close(fig)
for y,key,title in [(0,'ground','Arrival & reception'),(4.15,'private','Private residence'),(7.3,'upper','Library & upper wings'),(12.5,'attic','Archive & tower pockets'),(15.24,'crowns','Upper spire & observatory')]:
    other={7.3:8.8,15.24:15.55}.get(y)
    title+='    +%.2f'%y+('  /  +%.2f'%other if other else '')+' m'
    fig,ax=sheet(title,'North up    •    local X / Z in metres    •    stone grey = host outline    •    pale blue = circulation reserve')
    ax.set(xlim=(-14,22),ylim=(10,-15))
    draw(ax,envelope(y+.001),'#d6d5d2')
    for level in [y]+([other] if other else []):
        for j,(k,a) in enumerate(plans[level].items()):
            col=('#edd1a6' if k in ['02','18S'] else '#d2e3eb' if k=='Link' else ['#91c8bf','#9bb6d2','#e2c3bc','#b5c5a3'][j%4])
            draw(ax,a,col)
            if k=='Link':continue
            p=parts(a)[0].representative_point()
            if k=='07':p=Point(18.65,4.5)
            if k=='18':p=Point(1.2,-6.5)
            ax.text(p.x,p.y,k+'\n'+names[k],ha='center',va='center',size=7 if k=="19E" else 8,weight='bold',color=navy,rotation=90 if k=='18S' else 0)
    if y==0:
        for g in plants:draw(ax,g,'#37746e')
        for g in sweeps:draw(ax,g,'#bd6a49')
        ax.text(-5,8,'D051',ha='center',color=copper,weight='bold')
    if y==7.3:
        draw(ax,splitRun,'#c78153')
        draw(ax,landingWing,'#dfb485')
    if y==0:
        ax.text(13.65,.5,'Tea',color=navy,ha='center',weight='bold')
        ax.annotate('W087',xy=(14.76,3),xytext=(11,1.5),arrowprops=dict(arrowstyle='->',color=copper),color=copper,fontsize=9)
    if y==15.24:
        draw(ax,Point(10.3,4.4).buffer(1.25),'none',copper,1.5)
        ax.text(-.25,1,'No upper bridge',ha='center',color=ink)
    save(fig,key,'Areas precede partitions, stair holes and furniture.   '+{0:'Rust = entrance swing. Dark green = existing planters.',7.3:'Gold = stairs in elevated core. Rust = split stair.'}.get(y,'Numbers refer to the room schedule.'))
fig,ax=sheet('Standing clearance','2.40 m overhead screen   /   0.30 m perimeter   •   separate plates before room assignments')
ax.remove()
for i,y in enumerate(levels[:-1]):
    ax=fig.add_axes([.04+(i%2)*.48,.585-(i//2)*.248,.425,.195])
    ax.set_aspect('equal');ax.axis('off')
    ax.set(xlim=(-14,19),ylim=(9,-15))
    draw(ax,envelope(y+.001),'#e6d6c8')
    draw(ax,masks[y],'#397e82')
    ax.set_title('+%.2f m    /    '%y+' + '.join(str(v) for v in checks[y]['standing'])+' m²',size=9,color=navy,weight='bold')
save(fig,'masks','Teal = screened envelope. Sand = excluded by roof, edge or flue. Glass annex screened separately.')
fig,ax=sheet('Longitudinal sections','Actual triangle intersections    •    local Z horizontally, Y vertically    •    amber lines indicate trial levels')
ax.remove()
for idx,(x,label) in enumerate([(-5,'Entrance'),(0,'Main ridge'),(-9.65,'West shaft'),(10.3,'Rotunda')]):
    ax=fig.add_axes([.065+.478*(idx%2),.48-.39*(idx//2),.406,.31])
    ax.set_aspect('equal');ax.set(xlim=(-15,13),ylim=(-1,25))
    ax.set_facecolor('#fbf9f5');ax.tick_params(labelsize=7,length=0);ax.set_title(label+'   /   X %.2f'%x,size=10,color=ink,weight='bold')
    for i in range(47):
        for seg in segments(i,x,0):
            ax.plot(seg[:,1],seg[:,0],color='#337d80' if i in [29,34] else navy,lw=.66)
    for y in levels:
        ax.axhline(y,color=copper,ls=':',lw=.7)
    for s in ax.spines.values():s.set_visible(False)
save(fig,'sections','Existing shell before proposed cuts. Dotted levels are independent tests. See runtime.json for additional tower discs.')
