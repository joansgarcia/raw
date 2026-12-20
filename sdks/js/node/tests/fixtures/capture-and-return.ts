import process from 'node:process'
import { raw } from '../../src/index.ts'

raw.init({ endpoint: process.env.RAW_ENDPOINT!, ingestKey: 'k' })
for (let i = 0; i < Number(process.env.RAW_EVENTS); i++)
  raw.captureException(new Error(`e${i}`))
