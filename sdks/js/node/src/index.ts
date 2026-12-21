import type {
  BeforeSend,
  BreadcrumbInput,
  CaptureContext,
  Context,
  ContextName,
  Enabled,
  EventHint,
  Level,
  RawEvent,
  RequestInput,
  User,
} from '@trcjs/core'
import type { NodeClientOptions } from './client.ts'
import { defineTrace } from '@trcjs/core'
import { TraceClient } from './client.ts'

export type InitOptions = NodeClientOptions & Enabled

const base = defineTrace(
  (options: NodeClientOptions) => new TraceClient(options),
)

export const trace = {
  ...base,
  withScope<T>(fn: () => T): T {
    const client = base.client()
    return client ? client.withScope(fn) : fn()
  },
}

export { TraceClient }
export type {
  BeforeSend,
  BreadcrumbInput,
  CaptureContext,
  Context,
  ContextName,
  EventHint,
  Level,
  NodeClientOptions,
  RawEvent,
  RequestInput,
  User,
}
