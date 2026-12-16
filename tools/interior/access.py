"""Independent analytical sweeps against candidate reliefs. No scene edits."""
from survey import *
from shapely import contains_xy
from scipy.ndimage import label
from collections import deque
routes={}
expected={'glass-tower','glass-room','dome-detail','garden-detail'}
for folder in [out,out/'concealed']:
    assert {p.stem.removesuffix('-probe') for p in folder.glob('*-probe.png')}==expected
for f in (out/'concealed').glob('*-probe.png'):
    assert f.read_bytes()==Path(str(f).replace('-probe','')).read_bytes()
for name in ['glass-room','glass-tower']:
    assert (out/'concealed'/(name+'.png')).read_bytes()==(audit/'screenshots'/(name+'.png')).read_bytes()
print('4 closed pairs identical, 2 original poses also identical')
# Explicitly test reachable visitor centres in the proposed continuous space, before partitions.
def route(key,g,start,ends):
    g=g.buffer(-.35)
    m,n,M,N=g.bounds
    xx,zz=np.meshgrid(np.arange(m,M,.05),np.arange(n,N,.05))
    grid=contains_xy(g,xx,zz)
    idx=lambda x,z:(round((z-n)/.05),round((x-m)/.05))
    def near(p):
        j,i=idx(*p)
        a,b=np.where(grid)
        k=np.argmin((a-j)**2+(b-i)**2)
        return int(a[k]),int(b[k])
    first=near(start)
    error=float(np.hypot(xx[first]-start[0],zz[first]-start[1]))
    assert error<.05,(key,start,error)
    parents={first:None}
    queue=deque([first])
    while queue:
        v=queue.popleft()
        for r,c in [(v[0]+1,v[1]),(v[0]-1,v[1]),(v[0],v[1]+1),(v[0],v[1]-1)]:
            if 0<=r<len(grid) and 0<=c<grid.shape[1] and grid[r,c] and (r,c) not in parents:
                parents[r,c]=v;queue.append((r,c))
    routes[key]={}
    for name,p in ends.items():
        v=near(p)
        if v not in parents:
            print('DISCONNECTED',key,name,p)
            routes[key][name]=None
            continue
        line=[]
        while v is not None:
            line.append([float(xx[v]),float(zz[v])])
            v=parents[v]
        dev=round(float(np.linalg.norm(np.array(p)-line[0])),3)
        assert dev<.05
        routes[key][name]=dict(endDeviation=dev,via=parts2(line))
        print(key,name,'length',round(.05*(len(line)-1),2),'snap',dev)
def parts2(line):
    return np.round(np.array(LineString(line[::-1]).simplify(.001).coords),3).tolist()
def centres(y):
    return {k:list(a.representative_point().coords[0]) for k,a in plans[y].items() if k not in ['Link','02','18S','07']}
for y in (0,4.15):
    area=union_all([a for k,a in plans[y].items() if k!='07'])
    ends=centres(y)
    ends['02']=[-2.98,-1.1]
    if y==0:
        # Carve D051 and reserve upper garden threshold. All opening layers move together.
        area=area.union(box(-5.9,5,-4.1,11.6)).difference(union_all(plants))
        ends['W087']=[14.76,2.35]
    route(str(y),area.difference(box(-2.12,-4.1,2.4,-.1)),(-5,10) if not y else (-2.98,-3.1),ends)
route('wing',union_all(list(plans[7.3].values())),(-3.43,3.45),centres(7.3))
route('core',union_all(list(plans[8.8].values())).difference(box(-2.28,-4.1,2.4,-.1)).difference(slopes.intersection(box(-1,-2,1,5.35))),(-2.98,-3.1),{'ridge':[0,5.96],'split':[-3.43,.27]})
route('attic',masks[12.5].difference(slopes.intersection(box(-1,-.3,1,7))), (0,-.9),{'archive':[1,-10]})
route('garden',garden.union(box(14.18,2.1,15.34,3.95)),(14.76,2.6),{'east':[18.5,4.5],'south':[16.6,6.3],'west':[14.45,4.5]})
# Tower helix at .75 walk radius, 16 risers per turn. Deck openings extend over the winding steps.
for name,(x,z),heights in [('west',(-9.65,4.6),[0,4.15,8.19,12.5,15.37]),('east',(10.3,4.4),[0,4.15,6.28,10.85,12.5,15.5275])]:
    routes[name]=[]
    angle=0
    for a,b in zip(heights,heights[1:]):
        risers=int(np.ceil((b-a)/.18))
        step=(b-a)/risers
        points=[]
        for i in range(risers+1):
            h=a+i*step;ang=angle+i*np.pi/8
            px,pz=x+.75*np.sin(ang),z+.75*np.cos(ang)
            assert Point(px,pz).buffer(.35).within(mask(h))
            points.append([px,h,pz])
        angle=ang
        routes[name].append(dict(rise=step,turnHeadroom=step*16-.16,points=np.round(points,4).tolist()))
        print(name,a,b,risers,step,step*16-.16)
for key,group in routes.items():
    if isinstance(group,dict):assert all(group.values()),key
(out/'routes.json').write_text(json.dumps(routes,indent=2))
# Independent transitions that connect the grids above.
from shapely.geometry import LineString
split=[]
for i in range(10):
    h=8.8-i/6
    z=.65+min(i,8)*.28
    assert box(-3.98,z-.35,-2.88,z+.35).within(mask(h))
    split.append([-3.43,h,z])
# Explicit overlapping landing and return path, not two isolated start points.
transition=LineString([(-3.43,2.89),(-3.43,3.45),(-4.60,3.45)]).buffer(.35)
wing=union_all(list(plans[7.3].values()))
assert transition.within(wing.union(splitRun))
assert not union_all(list(plans[8.8].values())).intersects(transition)
assert landingWing.within(mask(7.30))
assert cut.intersection(union_all(list(plans[8.8].values()))).area<.0001
split.extend([[-3.43,7.3,3.45],[-4.6,7.3,3.45]])
# D051 relief must span 37, 02 and all intersecting infills. Check all static porch components.
walk=LineString([(-5,11.6),(-5,4.4)]).buffer(.35)
for v in [.06,.9,1.84]:
    hits=[i for i in range(47) if walk.intersects(section(i,v))]
    assert hits==[2,37],hits
# Panel slides inside east lining, away from the path. Take two .16 steps inside the wing.
gardenAxis=LineString([(13.55,2.35),(14.76,2.35),(14.76,4.4)]).buffer(.35)
assert not gardenAxis.intersects(union_all(plants))
assert gardenAxis.intersects(section(8,1))
# Keep the turn level, rise only after leaving the buried lantern, then pass through W087.
lamp=Point(16.6+3.51*np.sin(10*np.pi/8),4.5+3.51*np.cos(10*np.pi/8))
assert 2.36-.295*1.42>1.80
raised=LineString([(14.76,2.64),(14.76,4.40)])
assert raised.distance(lamp)>.35+.24*1.42
assert not gardenAxis.intersects(union_all([Point(16.6+3.51*np.sin(j*np.pi/8),4.5+3.51*np.cos(j*np.pi/8)).buffer(.24*1.42) for j in range(0,16,2) if j!=10]))
# Include the angled rear motifs, both leaves and sill move in a single concealed sliding cassette.
connectors={}
for d in openings:
    if d['id'] not in ['D105','D106','D107']:continue
    x,h,z=d['localBase']
    a,b,c=d['outward']
    approach=LineString([(x-1.1*a,z-1.1*c),(x+3.2*a,z+3.2*c)]).buffer(.35)
    hits=[i for i in range(47) if approach.intersects(section(i,1.0))]
    assert hits==[14]
    connectors[d['id']]=dict(through=hits,axis=[x,z],clear=.95,rise=[.14,.14],outward=[a,c])
# Stair and guard tests for upper spire: keep an open top sector, no full landing over last flight.
# End a 16-rise revolution facing the first .80 m of level arc beyond the last riser.
for x,h,z in [(-9.65,15.37,4.6),(10.30,15.5275,4.4)]:
    deck=mask(h)
    assert Point(x,z).buffer(1.18).within(deck)
    if x<0:
        assert 15.37-(12.5+3*2.87/16)-.16>2.0
    else:
        assert Point(x+1.79,z).buffer(.49).within(deck)
(out/'connections.json').write_text(json.dumps(dict(split=split,north=connectors),indent=2))
print('D051, W087, north motifs, split and crown preflight passed')
