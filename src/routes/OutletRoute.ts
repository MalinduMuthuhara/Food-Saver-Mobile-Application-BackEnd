import{Router}from'express'

import{
    createOutlet,
    updateOutlet,
    deleteOutlet,
    getOutlets
}from'../controllers/OutletController'

import { authenticateToken } from '../middleware/AuthMiddleware'
import { authorizeRoles } from '../middleware/RoleMiddleware'

const router = Router()

router.post('/',authenticateToken,authorizeRoles('ADMIN'),createOutlet)
router.put('/:outletId',authenticateToken,authorizeRoles('ADMIN'),updateOutlet)
router.delete('/:outletId',authenticateToken,authorizeRoles('ADMIN'),deleteOutlet)
router.get('/',authenticateToken,authorizeRoles('ADMIN','CUSTOMER'),getOutlets)

export default router
