import{Router}from'express'
import{
    createFoodOrder,
    updateFoodOrder,
    deleteFoodOrder,
    getFoodOrders
}from'../controllers/FoodOrderController'

const router = Router()

router.post('/',createFoodOrder)
router.put('/:foodOrderId',updateFoodOrder)
router.delete('/:foodOrderId',deleteFoodOrder)
router.get('/',getFoodOrders)

export default router