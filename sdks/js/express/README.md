# @rwhq/express

Captura los errores de tus rutas de Express 4 y 5 con raw.

## Instalación

```sh
npm install @rwhq/express @rwhq/node
```

## Uso

El orden importa: `setup` va antes de las rutas y `rawErrorHandler` después de ellas.

```ts
import { rawErrorHandler, setup } from '@rwhq/express'
import { raw } from '@rwhq/node'
import express from 'express'

raw.init({ endpoint: '...', ingestKey: '...' })

const app = express()

setup(app)

app.get('/orders/:id', (req, res) => {
  throw new Error('boom')
})

app.use(rawErrorHandler())
```

`rawErrorHandler` captura el error y llama a `next(err)`, así que tu propio error handler debe ir después.

### `shouldCapture`

Por defecto no se capturan los errores 4xx. `shouldCapture` acepta `true` (todo), `false` (nada) o un array de estados 4xx a capturar además de los demás.

```ts
app.use(
  rawErrorHandler({
    shouldCapture: [400, 409],
  }),
)
```

## Rutas `async`

Express 5 envía a `next` lo que rechaza una ruta `async`: no necesitas nada más.

Express 4 no lo hace, y el error nunca llega a `rawErrorHandler`. Envuelve cada ruta `async` con `asyncHandler`:

```ts
import { asyncHandler } from '@rwhq/express'

app.get(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    res.json(await loadOrder(req.params.id))
  }),
)
```
