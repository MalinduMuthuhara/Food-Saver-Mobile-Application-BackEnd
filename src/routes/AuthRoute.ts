import{Router}from 'express'
import {loginUser} from'../controllers/AuthController'

const router = Router()

router.post('/',loginUser)

export default router

