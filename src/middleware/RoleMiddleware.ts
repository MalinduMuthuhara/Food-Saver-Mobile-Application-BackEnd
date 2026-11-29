import {Request,Response,NextFunction } from 'express'

interface AuthRequest extends Request {
    user?: {
        role: 'ADMIN' | 'CUSTOMER'
    }
}

// Check User Role
export const authorizeRoles = (...allowedRoles: ('ADMIN' | 'CUSTOMER')[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {

        if (!req.user) {
            res.status(401).json({
                message: 'Authentication Required! Please Login To The System'
            })
            return
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                message: 'You Do Not Have Permission To See This'
            })
            return
        }

        next()
    }
}
