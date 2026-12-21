import process from 'node:process'
import { trace } from '../../src/index.ts'

const NON_ERROR_REASON = 'boom'

const {
  TRACE_ENDPOINT,
  TRACE_FAILURE,
  TRACE_OWN_LISTENER,
  TRACE_ON_FATAL_ERROR,
  TRACE_AUTO_CAPTURE,
} = process.env

trace.init({
  endpoint: TRACE_ENDPOINT!,
  ingestKey: 'k',
  autoCapture: TRACE_AUTO_CAPTURE !== 'false',
  ...(TRACE_ON_FATAL_ERROR && {
    onFatalError: (error) => {
      process.stderr.write(`onFatalError: ${(error as Error).message}\n`)
      process.exit(7)
    },
  }),
})

if (TRACE_OWN_LISTENER) {
  process.on(TRACE_OWN_LISTENER, (error: Error) => {
    process.stderr.write(`own listener: ${error.message}\n`)
  })
}

setTimeout(() => {
  if (TRACE_FAILURE === 'reject') Promise.reject(new Error('boom'))
  else if (TRACE_FAILURE === 'reject-string') Promise.reject(NON_ERROR_REASON)
  else throw new Error('boom')
}, 1)
