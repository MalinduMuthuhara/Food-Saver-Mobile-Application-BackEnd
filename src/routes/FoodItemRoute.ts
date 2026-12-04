import{Router}from'express'
import{
    createFoodItem,
    updateFoodItem,
    deleteFoodItem,
    getFoodItems
}from'../controllers/FoodItemController'

import { authenticateToken } from '../middleware/AuthMiddleware'
import { authorizeRoles } from '../middleware/RoleMiddleware'



const router = Router()

router.post('/',authenticateToken,authorizeRoles('ADMIN'),createFoodItem)
router.put('/:foodItemId',authenticateToken,authorizeRoles('ADMIN','CUSTOMER'),updateFoodItem)
router.delete('/:foodItemId',authenticateToken,authorizeRoles('ADMIN'),deleteFoodItem)
router.get('/',authenticateToken,authorizeRoles('ADMIN','CUSTOMER'),getFoodItems)

export default router
