import {Request,Response,NextFunction} from 'express'

interface AuthRequest extends Request {
    user?: {
        role: 'ADMIN' | 'CUSTOMER'
    }
}

// Check User Role
export const authorizeRoles = (...allowedRoles: ('ADMIN' | 'CUSTOMER')[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {

        if (!req.user) {
            return res.status(401).json({
                message: 'Authentication Required! Please Log In To The System'
            })
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'You Do Not Have Permission To See This'
            })
        }

        next()
    }
}
