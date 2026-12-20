"""Tileable cloth, bindings and glazed ceramics. Heights and repeats in metres."""
from surface import field, write, np, u, v

fine = field(238,238)
nap = field(94,27)*2 + field(8,5)*2 + fine*3
write('velvet',[34,55,99]+nap[...,None]*[.6,.8,1],nap*.000012,.32)

for name,base,repeat,pairs in [
    ('linen',[227,212,182],.28,54),
    ('upholstery',[137,52,67],.48,66),
    ('bookCloth',[47,81,73],.32,78),
]:
    x,y = 2*np.pi*pairs*u,2*np.pi*pairs*v
    weave = np.cos(2*x)+np.cos(2*y)+np.cos(x)*np.cos(y)
    tone = weave*6 + field(130,4)*3 + field(5,112)*3 + fine*2
    if name=='upholstery':
        # Alternating lozenges woven into the burgundy field
        tone += 16*np.exp(-18*(np.cos(x/11)+np.cos(y/11))**2)
    write(name,base+tone[...,None],weave*.000085+fine*.000018,repeat)

grain = np.abs(field(96,74))
tone = field(11,9)*4+fine*2-13*np.exp(-grain*6)
write('leather',[109,57,38]+tone[...,None],tone*.000021,.45)
pulp = field(135,28)+field(32,175)+fine
write('paper',[237,224,199]+(pulp*3+field(5,5)*2)[...,None],pulp*.000027,.30)
edge = np.minimum(np.abs((u*4)%1-.5),np.abs((v*4)%1-.5))
glaze = np.clip((edge-.007)*48,0,1)
glaze = glaze**2*(3-2*glaze)
color = [138,144,150]+glaze[...,None]*[41,55,62]
write('ceramic',color+(field(14,14)*3+fine)[...,None],glaze*.0015+fine*.000012,.8)
