import process from 'node:process'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { trace } from '../../src/index.ts'

trace.init({
  endpoint: process.env.TRACE_ENDPOINT!,
  ingestKey: 'k',
  onFatalError: () => {},
})

trace.withScope(() => {
  trace.setRequest({ method: 'GET', url: '/throws' })
  setImmediate(() => {
    throw new Error('thrown')
  })
})

trace.withScope(async () => {
  trace.setRequest({ method: 'POST', url: '/rejects' })
  await nextTurn()
  throw new Error('rejected')
})
