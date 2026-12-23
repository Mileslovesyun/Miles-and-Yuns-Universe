import { io, type Socket } from 'socket.io-client'

export type Identity = { person: 'miles' | 'yun'; deviceId: string }
export type Message = {
  seq: number; id: string; sender: string; kind: string; body: string;
  mediaId: string | null; replyTo: number | null; createdAt: string;
  deleted: boolean; editedAt: string | null; pinned: boolean; bookmarked: boolean;
  reactions: { person: string; emoji: string }[]
}
export type Memory = {
  id: string; author: string; albumId: string | null; mediaId: string | null;
  sourceSeq: number | null; title: string; description: string; place: string; day: string
}
export type Album = { id: string; owner: string; title: string }

export async function api<T>(path: string, method = 'GET', value?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/' + path, {
    method, credentials: 'same-origin', cache: 'no-store', signal,
    headers: { ...(method !== 'GET' ? { 'X-OLU-CSRF': '1', 'Content-Type': 'application/json' } : {}) },
    body: method !== 'GET' ? JSON.stringify(value ?? {}) : undefined,
  })
  const text = await response.text()
  let data: { error?: string } = {}
  try { data = text ? JSON.parse(text) : {} }
  catch { throw new Error(response.ok ? 'Server returned an unreadable response' : 'Server unavailable') }
  if (!response.ok) throw new Error(data.error || 'Request failed')
  return data as T
}

export const connect = (onChange: (kind: string) => void, onTyping: () => void): Socket => {
  const socket = io({ transports: ['websocket', 'polling'], withCredentials: true, autoConnect: false })
  socket.on('changed', ({ kind }: { kind: string }) => onChange(kind))
  socket.on('typing', onTyping)
  socket.connect()
  return socket
}
