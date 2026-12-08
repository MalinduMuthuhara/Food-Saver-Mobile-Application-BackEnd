import{Router}from 'express'
import {loginUser,forgotPassword,resetPassword} from'../controllers/AuthController'

const router = Router()

router.post('/',loginUser)
router.post('/forgot-password',forgotPassword)
router.post('/reset-password',resetPassword)

export default router