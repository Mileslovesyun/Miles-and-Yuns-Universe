import {useEffect,useRef,useState} from 'react'
import './characters.css'

export function Portrait({id, mediaId}:{id:'yun'|'miles', mediaId?: string | null}){
  const [failed,setFailed]=useState(false)
  const name=id==='yun'?'Yun':'Miles'
  useEffect(()=>{ setFailed(false) }, [id, mediaId])
  const src = mediaId ? `/api/media/${encodeURIComponent(mediaId)}/content?preview=1` : `/api/characters/${id}`
  return failed?<span className="avatar">{name[0]}</span>:<img className="portrait" src={src} alt={name} onError={()=>setFailed(true)}/>
}

function Study({zh}:{zh:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const [angle,setAngle]=useState(0)
  const [pose,setPose]=useState('rest')
  const [error,setError]=useState(false)
  const [loaded,setLoaded]=useState(false)
  const controller=useRef<ReturnType<typeof import('./study.js').mount>|null>(null)
  useEffect(()=>{
    let active=true
    import('./study.js').then(({mount})=>{
      if(active&&canvas.current){
        controller.current=mount(canvas.current)
        setLoaded(true)
      }
    }).catch(()=>{if(active)setError(true)})
    return ()=>{active=false;controller.current?.dispose();controller.current=null}
  },[])
  useEffect(()=>{
    const node=canvas.current
    if(!loaded||!node)return
    const check=()=>{if(node.dataset.study==='error')setError(true)}
    const observer=new MutationObserver(check)
    observer.observe(node,{attributes:true,attributeFilter:['data-study']})
    check()
    return ()=>observer.disconnect()
  },[loaded])
  useEffect(()=>{if(loaded)controller.current?.pose(angle,pose)},[angle,pose,loaded])
  return <>
    {error?<p role="alert">{zh?'无法加载 3D 预览':'3D preview unavailable'}</p>:<canvas ref={canvas} aria-label="Yun and Miles · Blender scale study"/>}
    <label>{zh?'角度':'Turn'} <input type="range" min="-180" max="180" value={angle} onChange={e=>setAngle(+e.target.value)}/> {angle}°</label>
    <div>{['rest','walk','wave'].map((key,i)=><button key={key} aria-pressed={pose===key} onClick={()=>setPose(key)}>
      {(zh?['静止','行走','挥手']:['Rest','Walk','Wave'])[i]}</button>)}</div>
  </>
}

export function Characters({zh}:{zh:boolean}){
  const [visible,setVisible]=useState(false)
  const [failed,setFailed]=useState(false)
  return <section className="characters">
    <div className="pair-art">{visible?<Study zh={zh}/>:failed?<p>{zh?'未导入参考图':'Reference not imported'}</p>:
      <img src="/api/characters/pair" alt="Yun & Miles" onError={()=>setFailed(true)}/>}</div>
    <div>      <span className="eyebrow">{visible?(zh?'比例草模':'SCALE STUDY'):(zh?'角色原画':'CHARACTER ART')}</span>
      <h2>Yun &amp; Miles</h2>
      <p>{visible?(zh?'Blender 比例草模，用于检查身高、服装和站姿，并非最终外观。':'A Blender scale study for height, wardrobe and stance, not the finished likeness.'):
        (zh?'从深圳到重庆，同一片星空。':'Two cities, one sky. Shenzhen and Chongqing.')}</p>
      <button className="outline" onClick={()=>setVisible(!visible)}>{visible?(zh?'查看原画':'View original artwork'):(zh?'查看比例草模':'View scale study')}</button>
    </div>
  </section>
}
