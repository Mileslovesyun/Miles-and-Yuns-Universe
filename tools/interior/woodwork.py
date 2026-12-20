from surface import field, write, np, u, v, N, rng
fine=field(225,225)
for name,base in [('walnut',[106,57,37]),('oak',[165,110,67])]:
    bend=field(5,3)*.57+field(18,4)*.16
    grain=np.sin(2*np.pi*(u*43+bend))
    tone=field(38,5)*10+field(210,9)*10+grain*8+fine*2
    write(name,base+tone[...,None]*[1,.75,.45],tone*.000017,1.8)
cloud=field(7,6)+field(17,15)*.47+field(50,50)*.2+fine*.06
vein=np.exp(-abs(cloud)*14)
write('marble',[239,229,211]+(cloud*5-vein*60)[...,None]*[1,.9,.67],(fine*.00014-vein*.00023),3)
write('plaster',[230,216,192]+(cloud*4+fine*5)[...,None]*[1,1,.85],fine*.00028+cloud*.00035,2)
for name,base,scale in [('brass',[227,175,86],.62),('agedGold',[206,151,58],.56)]:
    wear=cloud*9+field(8,220)*7
    write(name,base+wear[...,None]*[1,.95,.7],wear*.000004,scale)
