import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'

const url = 'http://127.0.0.1:5174/'
const passwords = { miles: process.env.MILES_SYNTHETIC_PASSPHRASE, yun: process.env.YUN_SYNTHETIC_PASSPHRASE }
if (!passwords.miles || !passwords.yun) throw new Error('Supply only synthetic test passphrases via private environment')
const browsers = []
async function open(executable, person) {
  const profile = await mkdtemp(join(tmpdir(), 'olu-profile-'))
  const process = spawn(executable, [
    '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-extensions', '--disable-sync', '--no-proxy-server', '--remote-debugging-port=0',
    '--remote-debugging-address=127.0.0.1', '--user-data-dir=' + profile, 'about:blank'
  ], { stdio: 'ignore' })
  browsers.push({ process, profile })
  let port
  for (let n = 0; n < 100; n++) {
    try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break }
    catch { await delay(100) }
  }
  if (!port) throw new Error('Browser did not start')
  const json = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
  const ws = new WebSocket(json.webSocketDebuggerUrl)
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
  let id = 0
  const waiting = new Map()
  const errors = []
  const requests = []
  ws.onmessage = event => {
    const data = JSON.parse(event.data)
    if (data.id) { waiting.get(data.id)?.(data); waiting.delete(data.id) }
    if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text)
    if (data.method === 'Network.requestWillBeSent') requests.push(data.params.request.url)
  }
  const cmd = (method, params = {}) => new Promise((ok, no) => {
    const next = ++id
    const timeout = setTimeout(() => no(new Error('CDP timed out: ' + method)), 30_000)
    waiting.set(next, data => { clearTimeout(timeout); data.error ? no(new Error(data.error.message)) : ok(data.result) })
    ws.send(JSON.stringify({ id: next, method, params }))
  })
  for (const method of ['Page.enable', 'Runtime.enable', 'Network.enable']) await cmd(method)
  await cmd('Emulation.setDeviceMetricsOverride', {
    width: person === 'miles' ? 1280 : 390, height: person === 'miles' ? 800 : 844, deviceScaleFactor: 1, mobile: person !== 'miles'
  })
  const evalJs = async expression => {
    const data = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (data.exceptionDetails) throw new Error(data.exceptionDetails.text)
    return data.result.value
  }
  const until = async predicate => {
    for (let n = 0; n < 120; n++) {
      if (await evalJs(predicate)) return
      await delay(100)
    }
    throw new Error(`Page not ready: ${person} ${predicate}; errors=${JSON.stringify(errors)}; me=${await evalJs("fetch('/api/me').then(r=>r.status)")}; requests=${await evalJs("performance.getEntriesByType('resource').filter(x=>x.name.includes('/api/me')).map(x=>[x.startTime,x.responseStatus])")}; body=${await evalJs("document.body?.innerText.slice(0,300)")}`)
  }
  await cmd('Page.navigate', { url: url + '#chat' })
  await until("document.querySelector('input[name=password]') !== null")
  const login = await evalJs(`(async()=>{
    const form=document.querySelector('.login-form')
    form.querySelector('select[name=person]').value=${JSON.stringify(person)}
    form.querySelector('input[name=password]').value=${JSON.stringify(passwords[person])}
    form.requestSubmit()
    return true
  })()`)
  assert.equal(login, true)
  await until("document.querySelector('.chat-page') !== null")
  assert.equal(await evalJs("fetch('/api/me').then(r=>r.status)"), 200)
  const screenshot = async file => {
    const result = await cmd('Page.captureScreenshot', { format: 'png' })
    await writeFile(file, Buffer.from(result.data, 'base64'))
  }
  return { person, cmd, evalJs, until, screenshot, requests, errors, ws }
}
try {
  const chrome = await open('C:/Program Files/Google/Chrome/Application/chrome.exe', 'miles')
  const edge = await open('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'yun')
  assert.ok(chrome.requests.every(path => !/assets\/(castle|village|kit)|4320/.test(path)))
  assert.ok(edge.requests.every(path => !/assets\/(castle|village|kit)|4320/.test(path)))
  const sent = await chrome.evalJs(`(async()=>{
    const r=await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json','X-OLU-CSRF':'1'},
    body:JSON.stringify({clientId:crypto.randomUUID(),body:'Synthetic browser journey',kind:'text'})})
    return (await r.json()).seq
  })()`)
  await edge.until(`document.querySelector('.message-list')?.innerText.includes('Synthetic browser journey')`)
  const reply = await edge.evalJs(`(async()=>{
    const r=await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json','X-OLU-CSRF':'1'},
    body:JSON.stringify({clientId:crypto.randomUUID(),body:'A synthetic answer',kind:'text',replyTo:${sent}})})
    return (await r.json()).seq
  })()`)
  await chrome.until(`document.querySelector('.message-list')?.innerText.includes('A synthetic answer')`)
  assert.ok(reply > sent)
  const archive = await edge.evalJs(`(async()=>{
    const r=await fetch('/api/memories',{method:'POST',headers:{'Content-Type':'application/json','X-OLU-CSRF':'1'},
    body:JSON.stringify({title:'A small synthetic memory',day:'2026-12-22',sourceSeq:${sent}})})
    return r.status
  })()`)
  assert.equal(archive, 200)
  await chrome.evalJs("document.querySelector('.nav-link:nth-child(4)').click()")
  await chrome.until("document.querySelector('.memory-card')?.innerText.includes('A small synthetic memory')")
  await mkdir(new URL('../../docs/phase-ii-production/evidence/', import.meta.url), { recursive: true })
  await chrome.screenshot(new URL('../../docs/phase-ii-production/evidence/memories-desktop.png', import.meta.url))
  await edge.screenshot(new URL('../../docs/phase-ii-production/evidence/chat-portrait.png', import.meta.url))
  await chrome.evalJs("document.querySelector('.nav-link:nth-child(2)').click()")
  await chrome.until("document.querySelector('iframe')?.src.startsWith('http://127.0.0.1:4320/')")
  await delay(5000)
  await chrome.screenshot(new URL('../../docs/phase-ii-production/evidence/world-on-demand.png', import.meta.url))
  await chrome.evalJs("document.querySelector('.nav-link:nth-child(3)').click()")
  await chrome.until("document.querySelector('iframe') === null && document.querySelector('.chat-page') !== null")
  assert.equal(await chrome.evalJs("document.querySelector('canvas') === null"), true)
  await chrome.evalJs(`(()=>{
    const field=document.querySelector('textarea[aria-label="Write a message"]')
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(field,'PRIVATE SYNTHETIC DRAFT TO CLEAR')
    field.dispatchEvent(new Event('input',{bubbles:true}))
  })()`)
  await chrome.evalJs("document.querySelector('.nav-link:nth-child(5)').click()")
  await chrome.until("document.querySelector('.us-page') !== null")
  await chrome.evalJs("[...document.querySelectorAll('.us-page button')].find(b=>b.textContent.includes('Sign out')).click()")
  await chrome.until("document.querySelector('.login-form') !== null")
  await chrome.evalJs(`(()=>{
    const form=document.querySelector('.login-form')
    form.querySelector('select[name=person]').value='yun'
    form.querySelector('input[name=password]').value=${JSON.stringify(passwords.yun)}
    form.requestSubmit()
  })()`)
  await chrome.until("document.querySelector('.us-page') !== null")
  await chrome.evalJs("document.querySelector('.nav-link:nth-child(3)').click()")
  await chrome.until("document.querySelector('.chat-page') !== null")
  assert.equal(await chrome.evalJs("document.querySelector('textarea').value"), '', 'prior account draft cleared')
  assert.deepEqual(chrome.errors, [])
  assert.deepEqual(edge.errors, [])
  console.log(`PASS two distinct browser profiles; message ${sent}, reply ${reply}, memory and zero World requests on Chat`)
} finally {
  for (const { process, profile } of browsers) {
    process.kill()
    for (let n = 0; process.exitCode === null && n < 50; n++) await delay(100)
    if (process.exitCode !== null) await rm(profile, { recursive: true, force: true })
  }
}
