// Load the same graph, measured plates and TS modules used by Vite for Node 24 audits.
import { registerHooks, stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
registerHooks({
  resolve(id, ctx, next) {
    if (
      id.startsWith('.') &&
      ctx.parentURL?.endsWith('.ts') &&
      !id.includes('.json')
    )
      id += '.ts'
    return next(id, ctx)
  },
  load(url, ctx, next) {
    if (url.endsWith('/plates.json'))
      return {
        format: 'module',
        shortCircuit: true,
        source: 'export default ' + readFileSync(new URL(url), 'utf8'),
      }
    if (!url.endsWith('.ts')) return next(url, ctx)
    return {
      format: 'module',
      shortCircuit: true,
      source: stripTypeScriptTypes(readFileSync(new URL(url), 'utf8'), {
        mode: 'transform',
      }),
    }
  },
})
