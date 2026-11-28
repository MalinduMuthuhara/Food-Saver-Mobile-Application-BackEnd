import{Router}from'express'
import{
    createFoodItem,
    updateFoodItem,
    deleteFoodItem,
    getFoodItems
}from'../controllers/FoodItemController'

const router = Router()

router.post('/',createFoodItem)
router.put('/:foodItemId',updateFoodItem)
router.delete('/:foodItemId',deleteFoodItem)
router.get('/',getFoodItems)

export default router
