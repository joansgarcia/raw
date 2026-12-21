# @trcjs/express

Captura los errores de tus rutas de Express 4 y 5 con Trace.

## Instalación

```sh
npm install @trcjs/express @trcjs/node
```

## Uso

El orden importa: `setup` va antes de las rutas y `traceErrorHandler` después de ellas.

```ts
import { traceErrorHandler, setup } from '@trcjs/express'
import { trace } from '@trcjs/node'
import express from 'express'

trace.init({ endpoint: '...', ingestKey: '...' })

const app = express()

setup(app)

app.get('/orders/:id', (req, res) => {
  throw new Error('boom')
})

app.use(traceErrorHandler())
```

`traceErrorHandler` captura el error y llama a `next(err)`, así que tu propio error handler debe ir después.

### `shouldCapture`

Por defecto no se capturan los errores 4xx. `shouldCapture` acepta `true` (todo), `false` (nada) o un array de estados 4xx a capturar además de los demás.

```ts
app.use(
  traceErrorHandler({
    shouldCapture: [400, 409],
  }),
)
```

## Rutas `async`

Express 5 envía a `next` lo que rechaza una ruta `async`: no necesitas nada más.

Express 4 no lo hace, y el error nunca llega a `traceErrorHandler`. Envuelve cada ruta `async` con `asyncHandler`:

```ts
import { asyncHandler } from '@trcjs/express'

app.get(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    res.json(await loadOrder(req.params.id))
  }),
)
```
