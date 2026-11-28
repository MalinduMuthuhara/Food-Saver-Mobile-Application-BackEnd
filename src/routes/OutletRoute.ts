import{Router}from'express'

import{
    createOutlet,
    updateOutlet,
    deleteOutlet,
    getOutlets
}from'../controllers/OutletController'

const router = Router()

router.post('/',createOutlet)
router.put('/:outletId',updateOutlet)
router.delete('/:outletId',deleteOutlet)
router.get('/',getOutlets)

export default router
