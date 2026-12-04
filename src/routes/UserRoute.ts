import{Router}from 'express'

import{
    createUser,
    updateUser,
    deleteUser,
    getUsers
}from'../controllers/UserController'


import {authenticateToken} from '../middleware/AuthMiddleware'
import {authorizeRoles} from '../middleware/RoleMiddleware'

const router = Router()

router.post('/',createUser)
router.put('/:userId',updateUser)
router.delete('/:userId',deleteUser)
router.get('/',authenticateToken,authorizeRoles('ADMIN'),getUsers)

export default router
