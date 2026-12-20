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
} from '@rwhq/core'
import type { NodeClientOptions } from './client.ts'
import { defineRaw } from '@rwhq/core'
import { RawClient } from './client.ts'

export type InitOptions = NodeClientOptions & Enabled

const base = defineRaw((options: NodeClientOptions) => new RawClient(options))

export const raw = {
  ...base,
  withScope<T>(fn: () => T): T {
    const client = base.client()
    return client ? client.withScope(fn) : fn()
  },
}

export { RawClient }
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
