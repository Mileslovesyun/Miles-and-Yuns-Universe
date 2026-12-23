// Grounded slots, in Stage 11 metres. Data only: no reconstruction, relocation or solo leak.
export const meetingPoints = [
  {id:'square.south', label:'South square', x:0, z:9, y:0},
  {id:'square.tree', label:'Christmas tree', x:0, z:6.2, y:0},
  {id:'road.overlook', label:'Western overlook', x:-10, z:-105, y:10.4},
  {id:'bridge.south', label:'Stone bridge', x:30, z:-176, y:20},
  {id:'castle.porch', label:'Castle porch', x:30, z:-232.4, y:25},
].map(({id,label,x,y,z})=>({id,label,slots:[x-.65,x+.65].map(x=>({x,y,z}))}))

export const castleFloors = [
  {id:'ground', label:'Ground and garden', rooms:['01','02','03','04','05','06','07','Bay']},
  {id:'upper', label:'Residence', rooms:['08','09a','09b','10','11','12']},
  {id:'wings', label:'Wings', rooms:['13','14','15']},
  {id:'core', label:'Core and attic', rooms:['18','19']},
]

export const frameHosts = [
  'castle/11/gallery-west/insert-1',
  'castle/11/gallery-west/insert-2',
  'castle/11/gallery-east/insert-1',
  'castle/11/gallery-east/insert-2',
]
