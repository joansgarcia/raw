import type { Enabled } from '@rwhq/core'
import type { BrowserClientOptions } from './client.ts'
import { defineRaw } from '@rwhq/core'
import { RawClient } from './client.ts'

export type InitOptions = BrowserClientOptions & Enabled

export const raw = /* @__PURE__ */ defineRaw(
  (options: BrowserClientOptions) => new RawClient(options),
)

export { RawClient } from './client.ts'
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
} from '@rwhq/core'
