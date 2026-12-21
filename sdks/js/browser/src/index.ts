import type { Enabled } from '@trcjs/core'
import type { BrowserClientOptions } from './client.ts'
import { defineTrace } from '@trcjs/core'
import { TraceClient } from './client.ts'

export type InitOptions = BrowserClientOptions & Enabled

export const trace = /* @__PURE__ */ defineTrace(
  (options: BrowserClientOptions) => new TraceClient(options),
)

export { TraceClient } from './client.ts'
export type { BrowserClientOptions } from './client.ts'
export type {
  BeforeSend,
  BreadcrumbInput,
  CaptureContext,
  Context,
  ContextName,
  EventHint,
  Level,
  RawEvent,
  RequestInput,
  User,
} from '@trcjs/core'
