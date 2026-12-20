import type { IngestServer } from './support/ingest-server.ts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { trace } from '../src/index.ts'
import { startIngestServer } from './support/ingest-server.ts'

type SentEvent = Record<string, any>

interface Gate {
  opened: Promise<void>
  open: () => void
}

let server: IngestServer

beforeEach(async () => {
  server = await startIngestServer()
})

afterEach(async () => {
  trace.init({ endpoint: server.endpoint, ingestKey: 'k', enabled: false })
  await server.close()
})

async function eventsByMessage(): Promise<Record<string, SentEvent>> {
  await trace.flush()
  const request = await server.next()
  expect(request.schemaErrors).toEqual([])
  return Object.fromEntries(
    request.events.map((event) => [event.exceptions[0].message, event]),
  )
}

function breadcrumbMessages(event: SentEvent): string[] {
  return event.breadcrumbs.map(
    (breadcrumb: { message: string }) => breadcrumb.message,
  )
}

function gate(): Gate {
  let open!: () => void
  const opened = new Promise<void>((resolve) => {
    open = resolve
  })
  return { opened, open }
}

describe('withScope', () => {
  it('keeps the context of two concurrent requests apart', async () => {
    trace.init({ endpoint: server.endpoint, ingestKey: 'k' })
    const identified = gate()
    const queried = gate()
    const handle = (name: string): Promise<void> =>
      trace.withScope(async () => {
        trace.setUser({ id: name })
        trace.setTag('request', name)
        await identified.opened
        trace.addBreadcrumb({ message: `${name} queried` })
        await queried.opened
        trace.captureException(new Error(name))
      })

    const handled = Promise.all([handle('a'), handle('b')])
    identified.open()
    queried.open()
    await handled
    const events = await eventsByMessage()

    for (const name of ['a', 'b']) {
      expect(events[name]).toMatchObject({
        user: { id: name },
        tags: { request: name },
        breadcrumbs: [{ message: `${name} queried` }],
      })
    }
  })

  it('inherits the request of the outer scope, and replaces it only inside', async () => {
    trace.init({ endpoint: server.endpoint, ingestKey: 'k' })

    trace.withScope(() => {
      trace.setRequest({ method: 'GET', url: '/outer' })
      trace.withScope(() => {
        trace.captureException(new Error('inherited'))
        trace.setRequest({ method: 'POST', url: '/inner' })
        trace.captureException(new Error('replaced'))
      })
      trace.captureException(new Error('after'))
    })
    const events = await eventsByMessage()

    expect(events.inherited!.request).toEqual({ method: 'GET', url: '/outer' })
    expect(events.replaced!.request).toEqual({ method: 'POST', url: '/inner' })
    expect(events.after!.request).toEqual({ method: 'GET', url: '/outer' })
  })

  it('starts from the global context and leaves it as it was', async () => {
    trace.init({ endpoint: server.endpoint, ingestKey: 'k' })
    trace.setTag('region', 'eu')
    trace.addBreadcrumb({ message: 'booted' })

    trace.withScope(() => {
      trace.setTag('request', 'r1')
      trace.addBreadcrumb({ message: 'handled' })
      trace.captureException(new Error('inside'))
    })
    trace.captureException(new Error('outside'))
    const events = await eventsByMessage()

    expect(events.inside!.tags).toEqual({ region: 'eu', request: 'r1' })
    expect(breadcrumbMessages(events.inside!)).toEqual(['booted', 'handled'])
    expect(events.outside!.tags).toEqual({ region: 'eu' })
    expect(breadcrumbMessages(events.outside!)).toEqual(['booted'])
  })

  it('still runs the callback before init', async () => {
    vi.resetModules()
    const fresh = await import('../src/index.ts')

    expect(fresh.trace.withScope(() => 'ran')).toBe('ran')
  })
})
