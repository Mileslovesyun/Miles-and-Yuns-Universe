import { makeApp } from './app.mjs'

const { app } = await makeApp()
await app.listen({ host: '127.0.0.1', port: 4174 })
console.log('Our Little Universe local API listening on 127.0.0.1:4174. Synthetic data only.')
