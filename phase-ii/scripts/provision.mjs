import { resolve } from 'node:path'
import { openStore } from '../server/store.mjs'
import { hashPassword } from '../server/security.mjs'

const miles = process.env.MILES_SYNTHETIC_PASSPHRASE
const yun = process.env.YUN_SYNTHETIC_PASSPHRASE
if (!miles || !yun || miles === yun) {
  console.error('Provide distinct MILES_SYNTHETIC_PASSPHRASE and YUN_SYNTHETIC_PASSPHRASE via a private local environment, not in a script or shared command history.')
  process.exit(1)
}
const db = await openStore(resolve('.local-data'))
try {
  const count = await db.query('SELECT count(*)::int AS n FROM person')
  if (count.rows[0].n !== 0) throw new Error('Accounts already provisioned; no automatic reset')
  for (const [id, name, password] of [['miles', 'Miles', miles], ['yun', 'Yun', yun]]) {
    await db.query('INSERT INTO person(id,name,password_hash) VALUES ($1,$2,$3)', [id, name, await hashPassword(password)])
    await db.query('INSERT INTO read_state(person) VALUES ($1)', [id])
  }
  console.log('Two synthetic local identities provisioned. Real personal data is prohibited at this gate.')
} finally {
  await db.close()
}
