import { useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { api } from './api'

const localWorld = typeof location !== 'undefined' && location.hostname === '127.0.0.1'
const origin = localWorld ? 'http://127.0.0.1:4320' : `${location.origin}/world`
const messageOrigin = localWorld ? 'http://127.0.0.1:4320' : location.origin
type Anchor = { id: string; label: string; slots: { x: number; y: number; z: number }[] }
type Share = { id: string; status: string; anchorId: string; from: string; to: string } | null
type Pose = { x: number; y: number; z: number; yaw: number; moving: boolean }
const bounds = { minX: -28, maxX: 58, minZ: -268, maxZ: 48 }
const project = (x: number, z: number) => ({
  x: ((x - bounds.minX) / (bounds.maxX - bounds.minX)) * 220,
  y: ((bounds.maxZ - z) / (bounds.maxZ - bounds.minZ)) * 320,
})
const route = [[0, 34], [0, 9], [0, -47], [-10, -105], [30, -176], [30, -232.4]]
  .map(([x, z]) => project(x, z)).map(point => `${point.x},${point.y}`).join(' ')

function Birdseye({self, peer, person, zh}: {self: Pose | null; peer: Pose | null; person: string; zh: boolean}) {
  const marks = [
    self && { id: person, pose: self, label: person === 'miles' ? 'Miles' : 'Yun' },
    peer && { id: person === 'miles' ? 'yun' : 'miles', pose: peer, label: person === 'miles' ? 'Yun' : 'Miles' },
  ].filter(Boolean) as { id: string; pose: Pose; label: string }[]
  const square = project(0, 0)
  const castle = project(30, -245)
  return <svg className="birdseye" viewBox="0 0 220 320" role="img" aria-label={zh ? '村庄与城堡鸟瞰' : 'Bird’s-eye village and castle'}>
    <rect width="220" height="320" rx="10" fill="#d9e4ef"/>
    <polyline points={route} fill="none" stroke="#c4b49a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x={square.x - 28} y={square.y - 28} width="56" height="56" rx="6" fill="#efe6d6" stroke="#b9a48a"/>
    <circle cx={square.x} cy={square.y - 8} r="7" fill="#2f6b45"/>
    <rect x={castle.x - 22} y={castle.y - 16} width="44" height="32" rx="3" fill="#c9b7a4" stroke="#8d7764"/>
    <text x={square.x} y={square.y + 40} textAnchor="middle" fontSize="9" fill="#31445c">{zh ? '村庄' : 'Village'}</text>
    <text x={castle.x + 28} y={castle.y + 4} fontSize="9" fill="#31445c">{zh ? '城堡' : 'Castle'}</text>
    {marks.map((mark, index) => {
      const point = project(mark.pose.x, mark.pose.z)
      const close = marks.length > 1 && Math.hypot(
        project(marks[0].pose.x, marks[0].pose.z).x - project(marks[1].pose.x, marks[1].pose.z).x,
        project(marks[0].pose.x, marks[0].pose.z).y - project(marks[1].pose.x, marks[1].pose.z).y,
      ) < 14
      const shift = close ? (index ? 10 : -10) : 0
      return <g key={mark.id}>
        <circle cx={point.x + shift} cy={point.y} r="6" fill={mark.id === 'miles' ? '#2c4d78' : '#c45b78'} stroke="#fff" strokeWidth="1.5"/>
        <text x={point.x + shift} y={point.y + (index ? 16 : -10)} textAnchor="middle" fontSize="9" fill="#1b2a40">{mark.label}</text>
      </g>
    })}
  </svg>
}

export default function Explore({leave, zh, person}: {leave: () => void; zh: boolean; person: string}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const socket = useRef<Socket | null>(null)
  const [garden, setGarden] = useState(false)
  const [ready, setReady] = useState(false)
  const [anchors, setAnchors] = useState<Anchor[]>([])
  const [share, setShare] = useState<Share>(null)
  const [controller, setController] = useState(true)
  const [peer, setPeer] = useState<Pose | null>(null)
  const [self, setSelf] = useState<Pose | null>(null)
  const [mapOpen, setMapOpen] = useState(false)
  const partner = person === 'miles' ? 'yun' : 'miles'
  const tab = useRef(sessionStorage.getItem('olu-world-tab') || crypto.randomUUID())
  if (!sessionStorage.getItem('olu-world-tab')) sessionStorage.setItem('olu-world-tab', tab.current)

  useEffect(() => {
    if (!ready) return
    const controllerFetch = new AbortController()
    const target = frame.current?.contentWindow
    const load = async (id: string) => {
      const response = await fetch(`/api/characters/${id}-block`, { signal: controllerFetch.signal })
      if (!response.ok) return null
      return response.arrayBuffer()
    }
    Promise.all([load(person), load(partner)]).then(([mine, theirs]) => {
      if (controllerFetch.signal.aborted) return
      if (mine) target?.postMessage(mine, messageOrigin, [mine])
      if (theirs) target?.postMessage({ type: 'world:peer-model', bytes: theirs }, messageOrigin, [theirs])
    }).catch(() => {})
    return () => controllerFetch.abort()
  }, [person, partner, ready])

  const applyState = (state: { share: Share; anchors: Anchor[]; controller: string | null; you?: boolean; peer: Pose | null }) => {
    setShare(state.share)
    setAnchors(state.anchors || [])
    if (state.you !== undefined) setController(state.you)
    setPeer(state.share?.status === 'active' ? state.peer : null)
  }
  const sendWorld = (path: string, body: Record<string, unknown> = {}) =>
    api<{ share: Share; anchors: Anchor[]; controller: string | null; you?: boolean; peer: Pose | null }>(path, 'POST', { ...body, tab: tab.current }).then(applyState).catch(() => {})

  useEffect(() => {
    if (!localWorld) {
      let stop = false
      const pull = () => api<{ share: Share; anchors: Anchor[]; controller: string | null; you?: boolean; peer: Pose | null }>(`world/live?tab=${encodeURIComponent(tab.current)}`).then(state => { if (!stop) applyState(state) }).catch(() => {})
      sendWorld('world/join')
      const timer = setInterval(pull, 120)
      return () => { stop = true; clearInterval(timer); void api('world/leave', 'POST', { tab: tab.current }).catch(() => {}) }
    }
    const connection = io({ transports: ['websocket', 'polling'], withCredentials: true })
    socket.current = connection
    connection.on('connect', () => connection.emit('world.join'))
    connection.on('world.state', applyState)
    connection.on('world.peer', (pose: Pose) => {
      setPeer(pose)
      frame.current?.contentWindow?.postMessage({ type: 'world:peer', pose }, messageOrigin)
    })
    return () => { connection.emit('world.leaveShare'); connection.disconnect(); socket.current = null }
  }, [])

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: 'world:peer', pose: share?.status === 'active' ? peer : null }, messageOrigin)
  }, [peer, share, ready])

  useEffect(() => {
    function receive(e: MessageEvent) {
      if (e.origin !== messageOrigin || e.source !== frame.current?.contentWindow) return
      if (e.data === 'world:leave') leave()
      if (e.data === 'world:ready') setReady(true)
      if (e.data?.type === 'world:pose' && typeof e.data.pose === 'string') {
        const [x, y, z, yaw, moving] = e.data.pose.split(',').map(Number)
        const pose = { x, y, z, yaw, moving: !!moving }
        setSelf(pose)
        if (controller) {
          if (localWorld) socket.current?.emit('world.pose', pose)
          else void api('world/pose', 'POST', { ...pose, tab: tab.current }).catch(() => {})
        }
      }
    }
    function escape(e: KeyboardEvent) { if (e.key === 'Escape') leave() }
    window.addEventListener('message', receive)
    window.addEventListener('keydown', escape)
    return () => { window.removeEventListener('message', receive); window.removeEventListener('keydown', escape) }
  }, [leave, controller])

  const invited = share?.status === 'invited'
  return <main className="exploration">
    <iframe ref={frame} key={String(garden)} title={zh ? '我们的世界' : 'Our World'}
      src={`${origin}/${localWorld ? 'play' : 'play.html'}?interior${garden ? '&castle&walk=garden' : ''}`} allow="fullscreen"/>
    <div className="walk-actions">
      <button title={zh ? '离开世界' : 'Leave the world'} onClick={leave}><svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
      <button title={garden ? (zh ? '回到村庄' : 'Village') : (zh ? '城堡花园' : 'Castle garden')} disabled={!ready}
        onClick={() => { setReady(false); setGarden(!garden) }}>
        <svg viewBox="0 0 24 24">{garden ? <path d="M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7"/> : <path d="M3 21V6h3v3h3V6h1L12 2l2 4h1v3h3V6h3v15H3Zm6 0v-4a3 3 0 0 1 6 0v4"/>}</svg>
      </button>
      <button title={zh ? '显示设置' : 'Display settings'} disabled={!ready}
        onClick={() => { frame.current?.focus(); frame.current?.contentWindow?.postMessage('world:settings', messageOrigin) }}>
        <svg viewBox="0 0 24 24"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>
      </button>
      <button title={zh ? '地图' : 'Map'} disabled={!ready} onClick={() => setMapOpen(value => !value)}>⌖</button>
    </div>
    <div className="world-panel">
      {!controller && <button onClick={() => localWorld ? socket.current?.emit('world.takeover') : void sendWorld('world/takeover')}>{zh ? '在此设备继续行走' : 'Walk from this tab'}</button>}
      {!share && <label>{zh ? '邀请同行' : 'Invite to walk'}
        <select defaultValue="" onChange={e => { if (e.target.value) { if (localWorld) socket.current?.emit('world.invite', { anchorId: e.target.value }); else void sendWorld('world/invite', { anchorId: e.target.value }) } e.target.value = '' }}>
          <option value="">{zh ? '选择见面地点' : 'Choose a meeting point'}</option>
          {anchors.map(anchor => <option key={anchor.id} value={anchor.id}>{anchor.label}</option>)}
        </select></label>}
      {invited && share?.to === person && <div>
        <p>{zh ? '对方邀请你一起走。' : 'You are invited to walk together.'}</p>
        <button onClick={() => localWorld ? socket.current?.emit('world.answer', { accept: true }) : void sendWorld('world/answer', { accept: true })}>{zh ? '接受' : 'Accept'}</button>
        <button onClick={() => localWorld ? socket.current?.emit('world.answer', { accept: false }) : void sendWorld('world/answer', { accept: false })}>{zh ? '先不了' : 'Not now'}</button>
      </div>}
      {invited && share?.from === person && <p>{zh ? '等待对方回应。独自位置不会显示。' : 'Waiting for a reply. Solo location stays private.'}</p>}
      {share?.status === 'active' && <button onClick={() => localWorld ? socket.current?.emit('world.leaveShare') : void sendWorld('world/leaveShare')}>{zh ? '结束同行' : 'End shared walk'}</button>}
      {share?.status === 'active' && peer && self && <button onClick={() => setMapOpen(true)}>{zh ? '寻找对方' : 'Find partner'}</button>}
    </div>
    {mapOpen && <aside className="world-map" aria-label={zh ? '地图' : 'Map'}>
      <h2>{zh ? '村庄与城堡' : 'Village and castle'}</h2>
      <Birdseye self={self} peer={share?.status === 'active' ? peer : null} person={person} zh={zh}/>
      {share?.status === 'active' && peer
        ? <p>{zh ? '两点是 Miles 和 Yun 的实际位置。' : 'The two points are Miles and Yun’s actual locations.'}</p>
        : <p>{zh ? '现在只显示你自己。同行开始后才会显示对方。' : 'Only you are shown now. Your partner appears after both agree to walk together.'}</p>}
      <button onClick={() => setMapOpen(false)}>{zh ? '关闭' : 'Close'}</button>
    </aside>}
  </main>
}
