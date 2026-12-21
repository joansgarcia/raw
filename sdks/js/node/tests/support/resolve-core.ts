import { registerHooks } from 'node:module'

const CORE_SOURCE = new URL('../../../core/src/index.ts', import.meta.url).href

registerHooks({
  resolve: (specifier, context, nextResolve) =>
    specifier === '@trcjs/core'
      ? { url: CORE_SOURCE, shortCircuit: true }
      : nextResolve(specifier, context),
})
