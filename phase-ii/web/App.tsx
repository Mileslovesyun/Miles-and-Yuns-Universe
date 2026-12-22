import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api, connect, type Album, type Identity, type Memory, type Message } from './api'
import type { Socket } from 'socket.io-client'

type Page = 'Home' | 'World' | 'Chat' | 'Memories' | 'Us'
const pages: Page[] = ['Home', 'World', 'Chat', 'Memories', 'Us']
const text = {
  en: { Home: 'Home', World: 'World', Chat: 'Chat', Memories: 'Memories', Us: 'Us', welcome: 'A place that belongs only to us.',
    write: 'Write a message', send: 'Send', signIn: 'Enter our universe', noHistory: 'The first page is still unwritten.',
    leave: 'Leave the world', worldNote: 'The original castle opens separately. Shared characters are not yet connected.',
    empty: 'Keep a moment, whenever you are ready.', newMemory: 'Save a memory', logout: 'Sign out' },
  zh: { Home: '首页', World: '世界', Chat: '聊天', Memories: '回忆', Us: '我们', welcome: '一个只属于我们的地方。',
    write: '写一条消息', send: '发送', signIn: '进入我们的宇宙', noHistory: '故事的第一页还在等待。',
    leave: '离开世界', worldNote: '原有城堡单独加载。双人角色尚未连接。',
    empty: '随时可以珍藏一个瞬间。', newMemory: '珍藏回忆', logout: '退出登录' },
}
const route = (): Page => {
  const name = location.hash.replace('#', '').split('/')[0].toLowerCase()
  return pages.find(page => page.toLowerCase() === name) || 'Home'
}
const dateNow = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Shanghai' })
const sampleStickers = [
  ['Good morning', '☀️ Good morning'],
  ['Good night', '🌙 Good night'],
  ['Missing you', '💌 Missing you'],
  ['Virtual hug', '🫂 A hug for you'],
]
async function upload(file: File, uploadKey: string = crypto.randomUUID(), signal?: AbortSignal) {
  if (file.size > 8 * 1024 * 1024) throw new Error('The local sample limit is 8 MB.')
  const bytes = await file.arrayBuffer()
  if (signal?.aborted) throw new Error('Upload cancelled')
  const data = btoa(Array.from(new Uint8Array(bytes), byte => String.fromCharCode(byte)).join(''))
  if (signal?.aborted) throw new Error('Upload cancelled')
  return api<{ id: string }> ('media', 'POST', { name: file.name, mime: file.type, data, uploadKey }, signal)
}
function Media({ id, kind, preview = true }: { id: string; kind?: string; preview?: boolean }) {
  const url = `/api/media/${encodeURIComponent(id)}/content${preview ? '?preview=1' : ''}`
  if (kind === 'voice') return <audio controls preload="none" src={`/api/media/${id}/content`} />
  if (kind === 'video') return <video controls preload="none" src={`/api/media/${id}/content`} />
  return <a href={`/api/media/${id}/content`} target="_blank" rel="noreferrer"><img loading="lazy" src={url} alt="Shared moment" /></a>
}

export default function App() {
  const [language, setLanguage] = useState<'en' | 'zh'>('en')
  const t = text[language]
  const [page, setPage] = useState<Page>(route)
  const [identity, setIdentity] = useState<Identity | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [hasOlder, setHasOlder] = useState(false)
  const [memories, setMemories] = useState<Memory[]>([])
  const [albums, setAlbums] = useState<Album[]>([])
  const [reads, setReads] = useState<Record<string, number>>({})
  const [devices, setDevices] = useState<{ id: string; label: string }[]>([])
  const [search, setSearch] = useState('')
  const [memorySearch, setMemorySearch] = useState('')
  const [draft, setDraft] = useState('')
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const [stickersOpen, setStickersOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const sending = useRef(false)
  const pendingAttempt = useRef<{ clientId: string; uploadKey: string; file: File | null; mediaId: string | null; kind: string; body: string; replyTo: number | null } | null>(null)
  const sendAbort = useRef<AbortController | null>(null)
  const memoryAbort = useRef<AbortController | null>(null)
  const exportAbort = useRef<AbortController | null>(null)
  const [retryAvailable, setRetryAvailable] = useState(false)
  const [typing, setTyping] = useState(false)
  const [mediaPreview, setMediaPreview] = useState<File | null>(null)
  const [filePreviewUrl, setFilePreviewUrl] = useState('')
  const [recording, setRecording] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const recordingStream = useRef<MediaStream | null>(null)
  const socket = useRef<Socket | null>(null)
  const chatEnd = useRef<HTMLDivElement>(null)
  const [memoryDialog, setMemoryDialog] = useState(false)
  const [memoryFile, setMemoryFile] = useState<File | null>(null)
  const [memoryTitle, setMemoryTitle] = useState('')
  const [memoryDescription, setMemoryDescription] = useState('')
  const [memoryPlace, setMemoryPlace] = useState('')
  const [memoryDay, setMemoryDay] = useState(dateNow)
  const [albumId, setAlbumId] = useState('')
  const [albumName, setAlbumName] = useState('')
  const [sourceSeq, setSourceSeq] = useState<number | null>(null)
  const [memoryPending, setMemoryPending] = useState(false)
  const [alerts, setAlerts] = useState(0)
  const [partnerTyping, setPartnerTyping] = useState(false)
  const [worldLoaded, setWorldLoaded] = useState(false)
  const identityRevision = useRef(0)
  const clearPrivateState = () => {
    identityRevision.current++
    recorder.current?.state !== 'inactive' && recorder.current?.stop()
    if (recorder.current) recorder.current.onstop = null
    recordingStream.current?.getTracks().forEach(track => track.stop())
    recordingStream.current = null; recorder.current = null
    sendAbort.current?.abort(); sendAbort.current = null
    memoryAbort.current?.abort(); memoryAbort.current = null
    exportAbort.current?.abort(); exportAbort.current = null
    pendingAttempt.current = null; sending.current = false
    setDraft(''); setReplyTo(null); setMediaPreview(null); setRetryAvailable(false)
    setRecording(false); setPending(false); setTyping(false); setStickersOpen(false)
    setMemoryDialog(false); setMemoryFile(null); setMemoryTitle(''); setMemoryDescription('')
    setMemoryPlace(''); setMemoryDay(dateNow()); setAlbumId(''); setAlbumName('')
    setSourceSeq(null); setMemoryPending(false); setMemorySearch(''); setSearch('')
    setMessages([]); setMemories([]); setAlbums([]); setReads({}); setDevices([])
    setAlerts(0); setPartnerTyping(false); setError('')
  }
  useEffect(() => {
    if (!mediaPreview) { setFilePreviewUrl(''); return }
    const url = URL.createObjectURL(mediaPreview)
    setFilePreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [mediaPreview])

  const refresh = async () => {
    const revision = identityRevision.current
    const [next, mem, groups, read, gear, notices, hidden] = await Promise.all([
      api<Message[]>('messages'), api<Memory[]>('memories'), api<Album[]>('albums'),
      api<Record<string, number>>('read'), api<typeof devices>('devices'),
      api<{ id: string }[]>('alerts'), api<number[]>('hidden'),
    ])
    if (revision !== identityRevision.current) return
    setMessages(previous => {
      const all = new Map([...previous, ...next].map(item => [item.seq, item]))
      return [...all.values()].filter(item => !hidden.includes(item.seq)).sort((a, b) => a.seq - b.seq)
    })
    setHasOlder(next.length === 100)
    setMemories(mem); setAlbums(groups); setReads(read); setDevices(gear); setAlerts(notices.length)
  }
  useEffect(() => {
    const change = () => setPage(route())
    addEventListener('hashchange', change)
    api<Identity>('me').then(async id => { setIdentity(id); await refresh() }).catch(() => {}).finally(() => setLoading(false))
    return () => removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (!identity) return
    const revision = identityRevision.current
    const connection = connect(() => refresh().catch(() => {}), () => {
      if (revision !== identityRevision.current) return
      setPartnerTyping(true); setTimeout(() => setPartnerTyping(false), 1800)
    })
    socket.current = connection
    const onFocus = () => refresh().catch(() => {})
    addEventListener('focus', onFocus)
    return () => { connection.disconnect(); socket.current = null; removeEventListener('focus', onFocus) }
  }, [identity?.deviceId])
  useEffect(() => {
    if (!identity || page !== 'Chat' || !messages.length) return
    const last = messages.at(-1)!.seq
    const revision = identityRevision.current
    api('read', 'POST', { seq: last }).then(() => {
      if (revision === identityRevision.current) setReads(value => ({ ...value, [identity.person]: last }))
    }).catch(() => {})
  }, [page, messages.at(-1)?.seq, identity?.person])
  useEffect(() => { if (page === 'Chat') chatEnd.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages.length, page])
  useEffect(() => { setWorldLoaded(page === 'World'); return () => setWorldLoaded(false) }, [page])
  const select = (next: Page) => { location.hash = next.toLowerCase(); setPage(next); setError('') }
  const perform = async (action: () => Promise<unknown>) => {
    const revision = identityRevision.current
    setError('')
    try {
      await action()
      if (revision === identityRevision.current) await refresh()
    } catch (e) {
      if (revision === identityRevision.current) setError(e instanceof Error ? e.message : 'Something went wrong')
    }
  }
  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    setError('')
    try {
      const next = await api<Identity>('login', 'POST', {
        person: fields.get('person'), password: fields.get('password'), label: 'Local browser',
      })
      clearPrivateState()
      setIdentity(next)
      await refresh()
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not sign in') }
  }
  const send = async (file = mediaPreview, kind = 'text') => {
    if (sending.current || (!file && !draft.trim())) return
    const revision = identityRevision.current
    sending.current = true
    const controller = new AbortController()
    sendAbort.current = controller
    setPending(true); setError('')
    try {
      const body = draft.trim()
      let attempt = pendingAttempt.current
      if (!attempt || attempt.body !== body || attempt.replyTo !== replyTo || attempt.file !== file) {
        attempt = { clientId: crypto.randomUUID(), uploadKey: crypto.randomUUID(), file, body, replyTo, kind, mediaId: null }
        pendingAttempt.current = attempt
      }
      if (file && !attempt.mediaId) {
        const uploaded = await upload(file, attempt.uploadKey, controller.signal)
        if (revision !== identityRevision.current) return
        attempt.mediaId = uploaded.id
        attempt.kind = kind !== 'text' ? kind : file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'file'
      }
      if (revision !== identityRevision.current) return
      await api('messages', 'POST', {
        clientId: attempt.clientId, body: attempt.body, replyTo: attempt.replyTo,
        kind: attempt.kind, mediaId: attempt.mediaId,
      }, controller.signal)
      if (revision !== identityRevision.current) return
      if (pendingAttempt.current === attempt) {
        pendingAttempt.current = null
        setRetryAvailable(false)
        setDraft(value => value.trim() === attempt.body ? '' : value)
        setReplyTo(value => value === attempt.replyTo ? null : value)
        setMediaPreview(value => value === attempt.file ? null : value)
      }
      await refresh()
    } catch (e) {
      if (revision === identityRevision.current) {
        setRetryAvailable(true); setError(e instanceof Error ? e.message : 'Send failed; keep your draft')
      }
    } finally {
      if (revision === identityRevision.current) { sending.current = false; sendAbort.current = null; setPending(false) }
    }
  }
  const startRecord = async () => {
    const revision = identityRevision.current
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone unavailable')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (revision !== identityRevision.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      recordingStream.current = stream
      const type = ['audio/webm', 'audio/mp4'].find(value => MediaRecorder.isTypeSupported(value))
      if (!type) throw new Error('Voice format unsupported')
      const pieces: Blob[] = []
      const rec = new MediaRecorder(stream, { mimeType: type })
      rec.ondataavailable = event => pieces.push(event.data)
      rec.onstop = () => {
        stream.getTracks().forEach(track => track.stop())
        recordingStream.current = null
        if (revision !== identityRevision.current) return
        const file = new File(pieces, 'voice.' + (type === 'audio/webm' ? 'webm' : 'm4a'), { type })
        setMediaPreview(file)
      }
      recorder.current = rec; rec.start(); setRecording(true)
    } catch (e) {
      recordingStream.current?.getTracks().forEach(track => track.stop())
      if (revision === identityRevision.current) setError(e instanceof Error ? e.message : 'Microphone denied')
    }
  }
  const endRecord = () => { recorder.current?.stop(); setRecording(false) }
  const newMemory = async (e: FormEvent) => {
    e.preventDefault(); setMemoryPending(true)
    const revision = identityRevision.current
    const controller = new AbortController()
    memoryAbort.current = controller
    await perform(async () => {
      const mediaId = memoryFile ? (await upload(memoryFile, crypto.randomUUID(), controller.signal)).id : sourceSeq
        ? messages.find(message => message.seq === sourceSeq)?.mediaId : null
      if (revision !== identityRevision.current) return
      await api('memories', 'POST', {
        title: memoryTitle, description: memoryDescription, place: memoryPlace, day: memoryDay,
        albumId: albumId || null, mediaId, sourceSeq,
      }, controller.signal)
      if (revision !== identityRevision.current) return
      setMemoryDialog(false); setMemoryFile(null); setMemoryTitle(''); setMemoryDescription(''); setMemoryPlace(''); setSourceSeq(null)
    })
    if (revision === identityRevision.current) { memoryAbort.current = null; setMemoryPending(false) }
  }
  if (loading) return <main className="center"><p>Opening our universe…</p></main>
  if (!identity) return <main className="login">
    <div className="login-copy"><span className="eyebrow">A HOME BETWEEN TWO CITIES</span><h1>Our Little<br /><em>Universe</em></h1><p>{t.welcome}</p></div>
    <form onSubmit={signIn} className="login-form">
      <span className="eyebrow">PRIVATE LOCAL PREVIEW · SYNTHETIC IDENTITIES ONLY</span>
      <label>Your name<select name="person"><option value="miles">Miles</option><option value="yun">Yun</option></select></label>
      <label>Local test passphrase<input type="password" name="password" autoComplete="current-password" required /></label>
      <button className="primary" type="submit">{t.signIn} <span aria-hidden>→</span></button>
      <button className="quiet" type="button" onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}>{language === 'en' ? '中文' : 'English'}</button>
      {error && <p role="alert" className="error">{error}</p>}
    </form>
  </main>

  return <div className="app">
    <aside className="sidebar">
      <a href="#home" className="brand" onClick={() => select('Home')}><span className="brand-mark">✦</span> OUR LITTLE<br /> UNIVERSE</a>
      <div className="divider" />
      <nav aria-label="Main navigation">
        {pages.map((item, index) => <button key={item} className={'nav-link ' + (page === item ? 'current' : '')} onClick={() => select(item)}>
          <span className="nav-icon" aria-hidden>{['⌂', '✧', '✉', '▧', '♡'][index]}</span><span>{t[item]}</span>
          {item === 'Chat' && identity && messages.filter(message => message.sender !== identity.person && message.seq > (reads[identity.person] || 0)).length > 0 &&
            <small className="badge">{messages.filter(message => message.sender !== identity.person && message.seq > (reads[identity.person] || 0)).length}</small>}
        </button>)}
      </nav>
      <div className="sidebar-bottom"><span className="moon">☾</span><p>A small world, for two.</p><small>LOCAL DEVELOPMENT PREVIEW</small></div>
    </aside>
    <div className="main-column">
      <header className="topbar"><div className="breadcrumbs">OUR LITTLE UNIVERSE <span>/</span> <b>{t[page]}</b></div>
        <div className="top-actions"><span className="top-person">{identity.person === 'miles' ? 'M' : 'Y'}</span>
          <button aria-label="Switch language" onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}>{language === 'en' ? '中文' : 'EN'}</button></div>
      </header>
      {error && <div className="global-error" role="alert">{error}<button onClick={() => setError('')}>×</button></div>}
      {page === 'Home' && <main className="home">
        <span className="eyebrow">A PLACE BETWEEN SHENZHEN & CHONGQING</span>
        <h1>Somewhere between<br /><em>here and there,</em><br />there is us.</h1>
        <p>{t.welcome}</p>
        <div className="home-actions"><button className="primary" onClick={() => select('Chat')}>Open our chat <span>→</span></button>
          <button className="outline" onClick={() => select('World')}>Enter our world</button></div>
        <section className="home-update"><span className="eyebrow">A NOTE FOR TODAY</span><p>{memories.length ? memories[0].title : t.empty}</p><button onClick={() => select('Memories')}>Explore memories →</button></section>
        <div className="home-stars" aria-hidden>✧　　✦　　　　　·　　　　✧　　　　　·　　✦</div>
      </main>}
      {page === 'World' && <main className="world-page">
        <div className="section-top"><div><span className="eyebrow">THE CASTLE IS WAITING</span><h1>Our World</h1><p>{t.worldNote}</p></div><button className="outline" onClick={() => select('Home')}>{t.leave}</button></div>
        {worldLoaded && <iframe title="Moonpine Castle — original Stage 11" src="http://127.0.0.1:4320/?interior&castle&walk=garden" allow="fullscreen" />}
      </main>}
      {page === 'Chat' && <main className="chat-page">
        <div className="chat-head"><div className="avatar">{identity.person === 'miles' ? 'Y' : 'M'}</div>
          <div><h1>{identity.person === 'miles' ? 'Yun' : 'Miles'}</h1><span>One conversation, kept close.</span></div>
          <label className="search"><span aria-hidden>⌕</span><input aria-label="Search conversation" placeholder="Search messages" value={search} onChange={e => setSearch(e.target.value)} /></label>
        </div>
        <div className="message-list" aria-live="polite">
          {hasOlder && <button className="older" onClick={async () => {
            const revision = identityRevision.current
            try {
              const first = messages[0]?.seq
              if (!first) return
              const older = await api<Message[]>(`messages?before=${first}`)
              if (revision !== identityRevision.current) return
              setMessages(previous => [...older, ...previous])
              setHasOlder(older.length === 100)
            } catch (e) {
              if (revision === identityRevision.current) setError(e instanceof Error ? e.message : 'Could not load history')
            }
          }}>Load older messages</button>}
          {!messages.length && <div className="empty-note">{t.noHistory}</div>}
          {messages.filter(message => !search || message.body.toLowerCase().includes(search.toLowerCase())).map(message =>
            <article key={message.id} className={'message ' + (message.sender === identity.person ? 'mine' : 'theirs')} id={'message-' + message.seq}>
              <div className="message-meta"><span>{message.sender === 'miles' ? 'Miles' : 'Yun'}</span><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleTimeString(language === 'zh' ? 'zh-CN' : 'en', { hour: '2-digit', minute: '2-digit' })}</time>{message.pinned && <span>✦</span>}</div>
              <div className="bubble">{message.replyTo && <a href={'#message-' + message.replyTo} onClick={e => { e.preventDefault(); document.getElementById('message-' + message.replyTo)?.scrollIntoView({ behavior: 'smooth' }) }}>↳ #{message.replyTo}</a>}
                {message.deleted ? <i>Message withdrawn</i> : <><span>{message.body}</span>{message.mediaId && <Media id={message.mediaId} kind={message.kind} />}</>}
              </div>
              <div className="message-tools"><button title="Reply" aria-label={`Reply to message ${message.seq}`} onClick={() => setReplyTo(message.seq)}>↩</button>
                {!message.deleted && <button title="React" aria-label={`React to message ${message.seq}`} onClick={() => perform(() => api(`messages/${message.seq}/reaction`, 'POST', { emoji: '♥' }))}>♡</button>}
                {!message.deleted && <button title={message.pinned ? 'Unpin' : 'Pin'} aria-label={`${message.pinned ? 'Unpin' : 'Pin'} message ${message.seq}`} onClick={() => perform(() => api(`messages/${message.seq}/pin`, message.pinned ? 'DELETE' : 'POST'))}>✦</button>}
                <button title="Bookmark" aria-label={`Bookmark message ${message.seq}`} onClick={() => perform(() => api(`messages/${message.seq}/bookmark`, 'POST', { hidden: false }))}>♧</button>
                <button title="Hide for me" aria-label={`Hide message ${message.seq} for me`} onClick={() => { if (confirm('Hide this message only for you?')) perform(() => api(`messages/${message.seq}/bookmark`, 'POST', { hidden: true })) }}>◌</button>
                {message.sender === identity.person && message.kind === 'text' && !message.deleted && <button title="Edit message" aria-label={`Edit message ${message.seq}`} onClick={() => {
                  const updated = prompt('Edit your message', message.body)
                  if (updated && updated !== message.body) perform(() => api(`messages/${message.seq}`, 'PATCH', { body: updated }))
                }}>✎</button>}
                {message.sender === identity.person && !message.deleted && <button title="Withdraw for both" aria-label={`Withdraw message ${message.seq} for both`} onClick={() => { if (confirm('Withdraw this message for both people?')) perform(() => api(`messages/${message.seq}`, 'DELETE')) }}>×</button>}
                {!message.deleted && <button title="Save to Memories" aria-label={`Save message ${message.seq} to Memories`} onClick={() => { setSourceSeq(message.seq); setMemoryTitle(message.body.slice(0, 60)); setMemoryDialog(true); select('Memories') }}>▧</button>}</div>
              {message.reactions.length > 0 && <small className="reaction">{message.reactions.map(item => item.emoji).join(' ')}</small>}
              {message.sender === identity.person && <small className="receipt">{message.seq <= (reads[identity.person === 'miles' ? 'yun' : 'miles'] || 0) ? 'Read' : 'Accepted'}</small>}
            </article>)}
          {partnerTyping && <p className="typing">{identity.person === 'miles' ? 'Yun' : 'Miles'} is writing…</p>}
          <div ref={chatEnd} />
        </div>
        <div className="composer">
          {replyTo && <div className="replying">Replying to #{replyTo}<button onClick={() => setReplyTo(null)}>×</button></div>}
          {mediaPreview && <div className="attachment-preview">
            {mediaPreview.name} ({(mediaPreview.size / 1024).toFixed(0)} KB)
            {mediaPreview.type.startsWith('audio/') && <audio controls src={filePreviewUrl} />}
            {mediaPreview.type.startsWith('image/') && <img alt="Unsent preview" src={filePreviewUrl} />}
            <button disabled={pending} onClick={() => { setMediaPreview(null); pendingAttempt.current = null; setRetryAvailable(false) }}>Remove</button></div>}
          {retryAvailable && <div className="retry"><span>Delivery uncertain; retry uses the same message ID.</span><button disabled={pending} onClick={() => void send()}>Retry</button><button disabled={pending} onClick={() => { pendingAttempt.current = null; setRetryAvailable(false) }}>Discard retry</button></div>}
          {stickersOpen && <div className="stickers" aria-label="Text sticker placeholders">
            {sampleStickers.map(([label, sticker]) => <button key={label} title={label} onClick={() => {
              setDraft(value => value + (value ? ' ' : '') + sticker); setStickersOpen(false)
            }}>{sticker}</button>)}
            <small>Character sticker artwork awaits Miles and Yun’s approval.</small>
          </div>}
          <div className="composer-row"><label className="attach">+<span className="sr-only">Attach file</span><input type="file" disabled={pending} accept="image/png,image/jpeg,image/webp,video/mp4,audio/webm" onChange={e => {
            pendingAttempt.current = null; setRetryAvailable(false); setMediaPreview(e.target.files?.[0] || null)
          }} /></label>
            <button className="voice" disabled={pending} title="Add emoji" onClick={() => setDraft(value => value + ' ♥')}>☺</button>
            <button className="voice" disabled={pending} title="Text sticker placeholders" aria-expanded={stickersOpen} onClick={() => setStickersOpen(value => !value)}>▤</button>
            <textarea aria-label={t.write} placeholder={t.write} rows={2} value={draft}
              disabled={pending}
              onChange={e => { setDraft(e.target.value); socket.current?.emit('typing') }}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); void send() } }} />
            <button className="voice" disabled={pending} title={recording ? 'Finish voice note' : 'Record voice note'} onClick={recording ? endRecord : startRecord}>{recording ? '■' : '◉'}</button>
            <button className="primary" disabled={pending || (!draft.trim() && !mediaPreview)} onClick={() => void send()}>{pending ? '…' : t.send} ↗</button></div>
          <small>Enter to send · Shift+Enter for a new line · This local preview cannot send push alerts.</small>
        </div>
      </main>}
      {page === 'Memories' && <main className="memories-page">
        <div className="section-top"><div><span className="eyebrow">THE THINGS WE KEEP</span><h1>Our Memories</h1><p>Small moments become a place to return to.</p></div><button className="primary" onClick={() => setMemoryDialog(true)}>+ {t.newMemory}</button></div>
        <div className="memory-controls"><input aria-label="Search memories" placeholder="Search memories" value={memorySearch} onChange={e => setMemorySearch(e.target.value)} />
          <form onSubmit={e => { e.preventDefault(); perform(async () => { await api('albums', 'POST', { title: albumName }); setAlbumName('') }) }}>
            <input aria-label="New album name" placeholder="New album name" value={albumName} onChange={e => setAlbumName(e.target.value)} /><button className="outline">Create album</button></form></div>
        <div className="album-list"><span>All moments</span>{albums.map(album => <span key={album.id}>{album.title}</span>)}</div>
        <div className="memory-grid">{memories.filter(memory => !memorySearch || (memory.title + memory.description).toLowerCase().includes(memorySearch.toLowerCase())).map(memory =>
          <article className="memory-card" key={memory.id}>
            <div className="memory-picture">{memory.mediaId ? <Media id={memory.mediaId} /> : <span>✦</span>}</div>
            <div className="memory-body"><time>{memory.day}</time><h2>{memory.title}</h2><p>{memory.description || memory.place || 'A moment worth keeping.'}</p><small>{memory.author === 'miles' ? 'Miles' : 'Yun'}</small>
              {memory.author === identity.person && <button onClick={() => { if (confirm('Remove this memory? Shared messages remain.')) perform(() => api(`memories/${memory.id}`, 'DELETE')) }}>Remove memory</button>}</div>
          </article>)}</div>
        {!memories.length && <div className="empty-note">{t.empty}</div>}
        {memoryDialog && <div className="dialog-backdrop"><form className="memory-dialog" onSubmit={newMemory}>
          <div className="dialog-title"><h2>Keep this moment</h2><button type="button" onClick={() => setMemoryDialog(false)}>×</button></div>
          <label>Title<input required maxLength={120} value={memoryTitle} onChange={e => setMemoryTitle(e.target.value)} /></label>
          <label>Day<input type="date" required value={memoryDay} onChange={e => setMemoryDay(e.target.value)} /></label>
          <label>Your words<textarea maxLength={2000} value={memoryDescription} onChange={e => setMemoryDescription(e.target.value)} /></label>
          <label>Place, if you want<input maxLength={120} value={memoryPlace} onChange={e => setMemoryPlace(e.target.value)} /></label>
          <label>Album<select value={albumId} onChange={e => setAlbumId(e.target.value)}><option value="">Our timeline</option>{albums.map(album => <option key={album.id} value={album.id}>{album.title}</option>)}</select></label>
          <label>Photograph (optional)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => setMemoryFile(e.target.files?.[0] || null)} /></label>
          <p>Shared with Miles and Yun. Original images remain private behind your accounts.</p>
          <button className="primary" disabled={memoryPending}>{memoryPending ? 'Saving…' : 'Keep this moment'}</button>
        </form></div>}
      </main>}
      {page === 'Us' && <main className="us-page"><div className="section-top"><div><span className="eyebrow">TWO PEOPLE, ONE HOME</span><h1>Us</h1><p>Signed in as {identity.person === 'miles' ? 'Miles' : 'Yun'}.</p></div></div>
        <section><h2>Trusted local sessions</h2><p>These are synthetic test accounts. Real account recovery remains a later security decision.</p>
          {devices.map(device => <div className="device" key={device.id}><span>{device.label} {device.id === identity.deviceId && '(this browser)'}</span><button onClick={async () => {
            try {
              await api(`devices/${device.id}`, 'DELETE')
              if (device.id === identity.deviceId) { clearPrivateState(); setIdentity(null) }
              else await refresh()
            } catch (e) { setError(e instanceof Error ? e.message : 'Device revocation failed') }
          }}>Revoke</button></div>)}</section>
        <section><h2>Your data</h2><p>Download a local ZIP with shared messages, memories, media originals and a checksum manifest. This is not an encrypted production backup.</p>
          <button className="outline" onClick={() => perform(async () => {
            const revision = identityRevision.current
            const controller = new AbortController()
            exportAbort.current = controller
            try {
              const response = await fetch('/api/export.zip', { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
              if (revision !== identityRevision.current) return
              if (!response.ok) throw new Error('Export could not be prepared')
              const blob = await response.blob()
              if (revision !== identityRevision.current) return
              const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'our-universe-synthetic-export.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
            } finally {
              if (exportAbort.current === controller) exportAbort.current = null
            }
          })}>Download synthetic archive</button></section>
        <button className="outline" onClick={async () => {
          try { await api('logout', 'POST') } catch (e) { setError(e instanceof Error ? e.message : 'Sign out failed'); return }
          clearPrivateState(); setIdentity(null)
        }}>{t.logout}</button>
      </main>}
    </div>
    <nav className="mobile-nav" aria-label="Mobile navigation">{pages.map((item, index) =>
      <button key={item} className={page === item ? 'current' : ''} onClick={() => select(item)}><span aria-hidden>{['⌂', '✧', '✉', '▧', '♡'][index]}</span>{t[item]}</button>)}</nav>
  </div>
}
