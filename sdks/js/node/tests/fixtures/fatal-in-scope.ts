import process from 'node:process'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { raw } from '../../src/index.ts'

raw.init({
  endpoint: process.env.TRACE_ENDPOINT!,
  ingestKey: 'k',
  onFatalError: () => {},
})

raw.withScope(() => {
  raw.setRequest({ method: 'GET', url: '/throws' })
  setImmediate(() => {
    throw new Error('thrown')
  })
})

raw.withScope(async () => {
  raw.setRequest({ method: 'POST', url: '/rejects' })
  await nextTurn()
  throw new Error('rejected')
})
