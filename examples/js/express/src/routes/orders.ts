import { raw } from '@rwhq/node'
import { Router } from 'express'

export const ordersRouter: Router = Router()

ordersRouter.get('/orders/:id', (req) => {
  raw.setUser({
    id: String(req.query.user ?? 'anonymous'),
  })
  throw new Error(`order ${req.params.id} is corrupted`)
})
