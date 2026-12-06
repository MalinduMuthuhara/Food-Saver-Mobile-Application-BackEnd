import{Router}from'express'
import{
    createFoodOrder,
    updateFoodOrderStatus,
    deleteFoodOrder,
    getFoodOrders
}from'../controllers/FoodOrderController'

import { authenticateToken } from '../middleware/AuthMiddleware'
import { authorizeRoles } from '../middleware/RoleMiddleware'

const router = Router()

router.post('/',authenticateToken,authorizeRoles('CUSTOMER'),createFoodOrder)
router.patch('/:foodOrderId/status',authenticateToken,authorizeRoles('ADMIN','CUSTOMER'),updateFoodOrderStatus)
router.delete('/:foodOrderId',authenticateToken,authorizeRoles('ADMIN'),deleteFoodOrder)
router.get('/',authenticateToken,authorizeRoles('ADMIN','CUSTOMER'),getFoodOrders)

export default router