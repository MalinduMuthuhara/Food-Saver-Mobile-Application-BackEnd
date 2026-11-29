import {Request,Response,NextFunction } from 'express'
import jwt from 'jsonwebtoken'

// Authenticate User
export const authenticateToken = (req: Request,res: Response,next: NextFunction): void => {
    try {
        const authHeader = req.headers['authorization']

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                message: 'Access Token Required'
            })
            return
        }

        const token = authHeader.split(' ')[1]
        const secret = process.env.JWT_SECRET

        if (!token || !secret) {
            res.status(500).json({
                message: 'JWT Secret Not Configured'
            })
            return
        }

        const decoded = jwt.verify(token, secret)

        if (
            typeof decoded === 'string' ||
            !decoded.userId ||
            !decoded.role
        ) {
            res.status(401).json({
                message: 'Invalid Token'
            })
            return
        }

        ;(req as any).user = {
            userId: decoded.userId,
            role: decoded.role
        }

        next()

    } catch (error) {
        res.status(401).json({
            message: 'Invalid Or Expired Token'
        })
        return
    }
}
