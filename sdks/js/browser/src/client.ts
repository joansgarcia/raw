import type { ClientOptions } from '@trcjs/core'
import type { AutoBreadcrumbs } from './breadcrumbs.ts'
import { BaseClient } from '@trcjs/core'
import pkg from '../package.json' with { type: 'json' }
import { installBreadcrumbs } from './breadcrumbs.ts'
import { installErrorHandlers } from './handlers.ts'
import { createBrowserTransport } from './transport.ts'

export interface BrowserClientOptions extends ClientOptions {
  autoCapture?: boolean
  ignoreScriptErrors?: boolean
  breadcrumbs?: AutoBreadcrumbs
}

export class TraceClient extends BaseClient {
  private readonly uninstallers: (() => void)[] = []

  constructor(options: BrowserClientOptions) {
    super(
      options,
      {
        platform: 'browser',
        sdk: { name: 'trace.javascript.browser', version: pkg.version },
        origin: location.origin,
      },
      createBrowserTransport(options),
    )

    // Becoming hidden is the last thing a page is sure to see before it goes away.
    const onVisibilityChange = (): void => {
      if (document.visibilityState === 'hidden') this.beacon()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    this.uninstallers.push(() =>
      document.removeEventListener('visibilitychange', onVisibilityChange),
    )

    this.uninstallers.push(
      installBreadcrumbs({
        add: (breadcrumb) => this.addBreadcrumb(breadcrumb),
        debug: (message, err) => this.debug(message, err),
        types: options.breadcrumbs,
      }),
    )
    if (options.autoCapture !== false) {
      this.uninstallers.push(
        installErrorHandlers({
          capture: (error, mechanism) =>
            this.captureUnhandled(error, mechanism, 'error'),
          ignoreScriptErrors: options.ignoreScriptErrors,
        }),
      )
    }
  }

  override close(timeoutMs?: number): Promise<boolean> {
    for (const uninstall of this.uninstallers.splice(0)) uninstall()
    return super.close(timeoutMs)
  }
}
