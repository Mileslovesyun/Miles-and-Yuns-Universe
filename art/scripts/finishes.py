"""Carved trim and seasonal decorations in the parent model's facade frame."""
palette.update(crimson='e62937', wine='751624', foil='ffbd42', velvet='bd1228', icing='fff2da', cocoa='4b2117')

def bow(x,y,z,s):
    # Loops flare from a pinched center. Two folded, swallow-tailed streamers.
    for sign in [-1,1]:
        for k,poly,offset in [
            ('velvet',[(.02,0),(.38,-.54),(.25,-.49),(.18,-.68),(-.08,-.05)],0),
            ('crimson',[(0,0),(.47,-.18),(.59,.06),(.49,.29),(.27,.23)],.04),
            ('wine',[(.06,0),(.41,-.11),(.5,.015),(.34,.055)],.105)]:
            p=[(x+sign*a*s,y+b*s) for a,b in poly]
            if (sign<0) != (k=="velvet"):p.reverse()
            prism(k,p,z+s*offset,s*(.11 if k!='wine' else .035))
    oval('foil',x,y,z+.15*s,.135*s,.14*s,.19*s,8)

def star(x,y,z,r,material='foil'):
    prism(material,[(x-r*sin(j*pi/5)*(1 if j%2==0 else .46),
                     y+r*cos(j*pi/5)*(1 if j%2==0 else .46)) for j in range(10)],z,.042)

def garland(x,y,z,w,drop,swags):
    count=swags*12
    for j in range(count+1):
        a=j*pi/12
        u=x+w*(j/count-.5)
        v=y-drop*abs(sin(a))
        angle=-.34*cos(a)*(1 if sin(a)>=0 else -1)
        box('pine',u,v,z,w/count*1.23,.16,.15,angle)
        for side in [-1,1]:
            box('green' if (j+side)%3 else 'spruce',u+.044*side,v+.043*side,z+.052,.21,.073,.085,angle+side*.61)
        if j%12==0:bow(u,v,z+.13,.38)
        elif j%3==0:oval('crimson' if j%2 else 'foil',u,v-.054,z+.14,.061,.062,.073,7)
        elif j%2:oval('light',u,v-.035,z+.115,.029,.029,.053,6)

def finish_house(i,b,h,r,hip):
    bow(0,1.95,.61,.29)
    for sign in [-1,1]:
        # Brass and dark iron sconces beside the painted door.
        u=sign*1.1
        box('iron',u,1.92,.43,.065,.52,.35)
        box('light',u,1.78,.67,.163,.245,.164)
        for y in [1.63,1.93]:box('iron',u,y,.67,.245,.059,.236)
        for t in [-1,1]:box('iron',u+t*.087,1.78,.766,.017,.267,.019)
        prism('foil',[(u-.133,1.96),(u+.133,1.96),(u,2.08)],.67,.224)
        # Projecting stone quoins frame the shopfront.
        for j in range(7):
            box('stone',sign*(b-.16),.74+j*.322,.126,.38+.13*(j%2),.29,.092)
        if not hip:
            beam('oak',0,h+r-.11,sign*(b+.49),h-.36,.61,.19,.11)
            beam('foil',0,h+r-.15,sign*(b+.48),h-.41,.674,.033,.032)
            for j in range(1,12):
                t=j/12
                u=sign*(b+.49)*t
                v=h+r-.23-t*(r+.25)
                box('oak',u,v,.61,.125,.214,.12,pi/4)
                if j%3==0:oval('light',u,v-.13,.65,.047,.047,.066,7)
        if i not in [3,6,9]:
            garland(sign*b*.56,3.08,.34,b*.73,.29,1)
        for j in range(5):
            u=sign*b*.57+(j-2)*b*.103
            box('green',u,.74,.51,.24,.057,.09,(-1)**j*.48)
    if i in [3,6,9]:garland(0,4.02,1.15,b*1.6,.32,3)
    if not hip and i!=5:star(0,h+r*.77,.22,.32,'light')
    if i==5:
        for j in range(12):
            a=j*pi/6
            oval('foil',1.102*cos(a),h+r*.33+1.102*sin(a),.535,.045,.045,.034,7)
        oval('foil',0,h+r*.33,.68,.097,.097,.06)

def cup(x,y,z,c):
    # Turned enamel body with a raised lip and a swept handle.
    n=14
    for k,profile in [(c,[(.076,0),(.094,.023),(.103,.196)]),
                      ('icing',[(.103,.196),(.107,.211),(.093,.217)]),
                      ('cocoa',[(.093,.217),(.092,.219)])]:
        vertices=[(x+r*cos(a*2*pi/n),y+h,z+r*sin(a*2*pi/n)) for r,h in profile for a in range(n)]
        faces=[]
        for level in range(len(profile)-1):
            for j in range(n):
                a=level*n+j
                b=level*n+(j+1)%n
                faces.append((a,a+n,b+n,b))
        if k==c:faces.append(tuple(range(n)))
        if k=='cocoa':faces.append(tuple(reversed(range(n,n*2))))
        surface(k,vertices,faces)
    for j in range(7):
        a=pi*(j/7-.5);b=a+pi/7
        box(c,x+.092+.061*cos((a+b)/2),y+.115+.061*sin((a+b)/2),z,.036,.022,.032,(a+b)/2+pi/2)
    star(x,y+.112,z+.105,.053,'foil' if c=='cream' else 'icing')

def merchandise(i):
    # Local product spacing is tied to the clear shelf width.
    for row,(base,z) in enumerate([(1.099,1.26),(.953,-1.07),(1.491,-1.07)]):
        n=[8,7,7,6,7,6,8,7][i]-(row==0)
        for j in range(n):
            x=((j+.5)/n-.5)*2.96
            c=['crimson','cream','green','sky','foil'][(3*j+row+i)%5]
            h=.17+.055*((j+row)%3)
            if i==0:
                oval('bread',x,base+h*.41,z,.158,h*.415,.22)
                for t in [-1,0,1]:box('cream',x+t*.068,base+h*.52,z+.113,.014,.079,.014,-.47)
            elif i==1:
                box(c,x,base+h/2,z,.28,h,.24)
                box('foil',x,base+h/2,z,.041,h+.014,.26)
                box('foil',x,base+h*.68,z,.296,.039,.25)
                bow(x,base+h,z+.1,.105)
            elif i==2:
                # Enamel cocoa mugs, brass rim and loop handles.
                if row==0:
                    x+=.047*sin(j*3.51)
                    z+=.073*cos(j*2)
                cup(x,base,z,c)
                if row==0:
                    box('icing',x-.032,base+.24,z,.064,.048,.05,.13)
                    box('bread',x+.043,base+.273,z-.041,.028,.155,.024,-.25)
            elif i==3:
                box('oak',x,base+.048,z,.142,.096,.119)
                for t in range(2):
                    y=base+.074+t*.103
                    prism('green',[(x-.139,y),(x+.139,y),(x,y+.21)],z,.13)
                star(x,base+.383,z,.06)
            elif i==4:
                oval('cocoa',x,base+.147,z,.14,.147,.092)
                star(x,base+.147,z+.052,.13,'icing')
                oval('red',x,base+.147,z+.081,.023,.023,.03,7)
            elif i==5:
                for t in [-1,1]:
                    oval('wood',x+t*.103,base+.053,z,.052,.053,.19)
                box(c,x,base+.14,z,.341,.126,.165)
                box('oak',x-.084,base+.245,z,.158,.122,.16)
                box('foil',x+.093,base+.242,z,.047,.121,.097)
                box('red',x-.084,base+.312,z,.197,.042,.19)
            elif i==6:
                box(c,x,base+h/2,z,.133,h,.13)
                box('foil',x,base+.044,z,.144,.02,.14)
                oval('light',x,base+h+.04,z,.022,.043,.045,6)
            else:
                box('wine',x,base+.127,z,.168,.254,.16)
                box('icing',x,base+.126,z+.079,.133,.118,.013)
                box('foil',x,base+.268,z,.193,.038,.183)
                oval(c,x,base+.124,z+.093,.04,.04,.015,7)
    # Raised panels, carving and corner brackets on the customer side.
    for j in [-1,0,1]:
        u=j*1.29
        box('wood',u,.517,1.495,1.231,.75,.07)
        box('red' if i%2 else 'green',u,.517,1.54,1.12,.633,.05)
        for side in [-1,1]:
            box('foil',u,.517+side*.276,1.574,1.052,.017,.018)
            box('foil',u+.52*side,.517,1.574,.016,.55,.018)
        star(u,.517,1.58,.21)
        for s in [-1,1]:box('cream',u+s*.337,.517,1.584,.089,.089,.021,.785)
    for s in [-1,1]:
        beam('oak',s*1.92,1.455,s*1.49,1.98,1.529,.087,.095)
        bow(2*s,1.94,1.896,.37)
        for j in range(3):
            box('wood',s*1.995,.16+j*.337,-.09,.08,.091,2.675)
        for j in [-1,1]:
            box('wood',s*2.005,.53,j*1.25,.13,.973,.14)
