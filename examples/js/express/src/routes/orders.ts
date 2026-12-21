import { trace } from '@trcjs/node'
import { Router } from 'express'

export const ordersRouter: Router = Router()

ordersRouter.get('/orders/:id', (req) => {
  trace.setUser({
    id: String(req.query.user ?? 'anonymous'),
  })
  throw new Error(`order ${req.params.id} is corrupted`)
})
