import process from 'node:process'
import { raw } from '../../src/index.ts'

const NON_ERROR_REASON = 'boom'

const {
  RAW_ENDPOINT,
  RAW_FAILURE,
  RAW_OWN_LISTENER,
  RAW_ON_FATAL_ERROR,
  RAW_AUTO_CAPTURE,
} = process.env

raw.init({
  endpoint: RAW_ENDPOINT!,
  ingestKey: 'k',
  autoCapture: RAW_AUTO_CAPTURE !== 'false',
  ...(RAW_ON_FATAL_ERROR && {
    onFatalError: (error) => {
      process.stderr.write(`onFatalError: ${(error as Error).message}\n`)
      process.exit(7)
    },
  }),
})

if (RAW_OWN_LISTENER) {
  process.on(RAW_OWN_LISTENER, (error: Error) => {
    process.stderr.write(`own listener: ${error.message}\n`)
  })
}

setTimeout(() => {
  if (RAW_FAILURE === 'reject') Promise.reject(new Error('boom'))
  else if (RAW_FAILURE === 'reject-string') Promise.reject(NON_ERROR_REASON)
  else throw new Error('boom')
}, 1)
