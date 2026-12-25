import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { requestUrl } from '../server/vercel-handler.mjs'

const apiRoot = fileURLToPath(new URL('../api', import.meta.url))

async function apiFiles(dir = apiRoot) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...await apiFiles(path))
    else if (entry.name.endsWith('.mjs') || entry.name.endsWith('.js')) files.push(path)
  }
  return files
}

test('requestUrl rebuilds nested API paths from headers or rewrite query', () => {
  assert.equal(requestUrl({
    url: '/api/[...path]?preview=1',
    query: { path: ['media', 'abc123', 'content'] },
    headers: {}
  }), '/api/media/abc123/content?preview=1')
  assert.equal(requestUrl({
    url: '/api/[...path]',
    query: { path: 'profile/photo' },
    headers: {}
  }), '/api/profile/photo')
  assert.equal(requestUrl({
    url: '/api/push/key',
    query: {},
    headers: { 'x-forwarded-uri': '/api/push/key' }
  }), '/api/push/key')
  assert.equal(requestUrl({
    url: '/api',
    query: {},
    headers: { 'x-forwarded-uri': '/api/media/abc123/content?preview=1' }
  }), '/api/media/abc123/content?preview=1')
  assert.equal(requestUrl({
    url: '/api?path=media/abc123/content&preview=1',
    query: { path: 'media/abc123/content', preview: '1' },
    headers: {}
  }), '/api/media/abc123/content?preview=1')
  assert.equal(requestUrl({
    url: '/api?path=media/parts',
    query: {},
    headers: { 'x-invoke-path': '/api/index' }
  }), '/api/media/parts')
  assert.equal(requestUrl({
    url: '/api?path=media%2Fabc123%2Fcontent&preview=1',
    query: { path: 'media%2Fabc123%2Fcontent', preview: '1' },
    headers: {}
  }), '/api/media/abc123/content?preview=1')
})

test('vercel.json rewrites nested API paths onto the shared handler', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
  assert.deepEqual(config.rewrites[0], { source: '/api/:path*', destination: '/api?path=:path*' })
})

test('phase-ii/api stays at four Vercel function files', async () => {
  const files = (await apiFiles()).map(path => path.replaceAll('\\', '/'))
  assert.equal(files.length, 4, files.join('\n'))
  assert.equal(files.some(path => path.endsWith('/api/index.mjs')), true)
  assert.equal(files.some(path => path.endsWith('/api/[...path].mjs')), true)
  assert.equal(files.some(path => path.endsWith('/api/characters/[id].mjs')), true)
  assert.equal(files.some(path => path.endsWith('/api/world/[action].mjs')), true)
})
