from measure import *
# Vertical columns for core only. Use actual 48-sided tower profile sections rather than projected crown footprint.
base=np.maximum.reduce([h for i,h in H.items() if i not in (23,26)])
towers=[]
for i,x,z in [(23,-9.65,4.6),(26,10.3,4.4)]:
 a=np.arctan2(X-x,Z-z)
 rho=np.hypot(X-x,Z-z)*np.cos(a%(np.pi/24)-np.pi/48)/np.cos(np.pi/48)
 pts=tri[i].reshape(-1,3);ys=np.unique(pts[:,1]);rs=[np.max(pts[pts[:,1]==y,0])-x for y in ys]
 towers.append((rho,ys,rs))
volume=0
for y in np.arange(.0125,18.4,.025):
 mask=base>y
 for rho,ys,rs in towers:mask|=rho<np.interp(y,ys,rs,right=0)
 volume+=mask.sum()*step**2*.025
print('Gross integrated union m3',volume)
for y,mask in zip(levels,floors):
 print(y,'floor envelope m2',mask.sum()*step**2,'intrusions',[(i,round(np.sum(mask&(height(i)>y))*step**2,3))for i in (21,22) if y+2.4>10])
print('Height envelopes exclude chimneys, architecture trim, annex and caps.')
