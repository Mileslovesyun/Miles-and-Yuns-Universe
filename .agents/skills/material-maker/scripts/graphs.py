"""Rebuild Moonpine's original Material Maker graphs in a fresh directory."""
import json, sys
from pathlib import Path
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
for name,cols,rows,low,high in [('ashlar',5,10,'9b8876','f6ebd8'),('slate',10,16,'111f35','42618a'),('granite',4,7,'4d505d','b7ac9d')]:
    nodes=[]
    wires=[]
    def node(kind,title,x,y,**params):
        nodes.append(dict(name=title,type=kind,node_position=dict(x=x,y=y),parameters=params))
    def wire(src,dest,port):
        wires.append({'from':src,'from_port':0,'to':dest,'to_port':port})
    def pt(pos,color):
        r,g,b=bytes.fromhex(color)
        return dict(pos=pos,r=r/255,g=g/255,b=b/255,a=1)
    node('bricks3','Courses',0,0,bevel=.075,columns=cols,rows=rows,corner=.24,pattern=0,repeat=1,round=.04,row_offset=.5,mortar=.027)
    node('perlin','Grain',0,400,scale_x=8,scale_y=8,iterations=6,persistence=.72)
    node('blend','Relief',320,120,amount=.31,blend_type=0)
    wire('Grain','Relief',0)
    wire('Courses','Relief',1)
    node('colorize','Minerals',640,0,gradient=dict(type='Gradient',interpolation=1,points=[pt(.13,low),pt(1,high)]))
    node('normal_map','Bevels',640,300,param0=9,param1=.19,param2=0,param4=0)
    node('material','Material',950,100,size=9,metallic=0,roughness=.83,normal=1,ao=1,flags_transparent=False,albedo_color=dict(type='Color',r=1,g=1,b=1,a=1))
    wire('Relief','Minerals',0)
    wire('Relief','Bevels',0)
    wire('Minerals','Material',0)
    wire('Bevels','Material',4)
    graph=dict(name=name,type='graph',label=name,node_position=dict(x=0,y=0),parameters={},nodes=nodes,connections=wires)
    with open(out/(name+'.ptex'),'x') as f:json.dump(graph,f,indent=2)
