import process from 'node:process'
import { trace } from '../../src/index.ts'

trace.init({ endpoint: process.env.TRACE_ENDPOINT!, ingestKey: 'k' })
for (let i = 0; i < Number(process.env.TRACE_EVENTS); i++)
  trace.captureException(new Error(`e${i}`))
