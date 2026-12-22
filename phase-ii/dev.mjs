import { spawn } from 'node:child_process'

const run = (executable, args) => spawn(executable, args, { stdio: 'inherit' })
const api = run('node', ['server/index.mjs'])
const world = run('node', ['server/world.mjs'])
const web = run(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5174', '--strictPort'])
const stop = () => {
  api.kill()
  world.kill()
  web.kill()
}
for (const event of ['SIGINT', 'SIGTERM']) process.on(event, stop)
for (const child of [api, world, web]) child.on('exit', code => {
  if (code && code !== 0) console.error('Local process exited:', code)
  stop()
})
