import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthenticatedRequest extends Request {
    user?: {
        userId: string
        role: 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN'
    }
}

export const authenticateToken = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                message: 'Access Token Required'
            })
            return
        }

        const token = authHeader.split(' ')[1]
        const jwtSecret = process.env.JWT_SECRET

        if (!token || !jwtSecret) {
            res.status(401).json({
                message: 'Invalid Authentication'
            })
            return
        }

        const decoded = jwt.verify(token, jwtSecret)

        if (
            typeof decoded === 'string' ||
            !('userId' in decoded) ||
            !('role' in decoded) ||
            typeof decoded.userId !== 'string' ||
            !['CUSTOMER', 'EMPLOYEE', 'ADMIN'].includes(decoded.role as string)
        ) {
            res.status(401).json({
                message: 'Invalid Token'
            })
            return
        }

        const authenticatedReq = req as AuthenticatedRequest

        authenticatedReq.user = {
            userId: decoded.userId,
            role: decoded.role as 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN'
        }

        next()

    } catch {
        res.status(401).json({
            message: 'Invalid or Expired Token'
        })
    }
}
