import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from './AuthMiddleware'

export const authorizeRoles = (
    ...allowedRoles: ('CUSTOMER' | 'EMPLOYEE' | 'ADMIN')[]
) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {

        const authenticatedReq = req as AuthenticatedRequest

        if (!authenticatedReq.user) {
            res.status(401).json({
                message: 'Please Login First'
            })
            return
        }

        if (!allowedRoles.includes(authenticatedReq.user.role)) {
            res.status(403).json({
                message: 'You Do Not Have Permission'
            })
            return
        }

        next()
    }
}
