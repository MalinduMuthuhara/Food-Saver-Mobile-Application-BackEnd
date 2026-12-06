import { Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import FoodOrderModel from '../models/FoodOrderModel'
import FoodItemModel from '../models/FoodItemModel'
import { AuthenticatedRequest } from '../middleware/AuthMiddleware'

const getAuth = (req: Request) => (req as AuthenticatedRequest).user

export const createFoodOrder = async (req: Request, res: Response) => {
    try {
        const auth = getAuth(req)
        if (!auth) {
            return res.status(401).json({
                message: 'Please Login First'
            })
        }

        const { itemId } = req.body
        const quantity = Number(req.body.quantity)

        if (!itemId || req.body.quantity === undefined || req.body.quantity === null || req.body.quantity === '') {
            return res.status(400).json({
                message: 'Please Fill All the Feilds',
            })
        }
        if (!isValidObjectId(itemId)) {
            return res.status(400).json({
                message: 'Invalid Food Item Id'
            })
        }
        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: 'Quantity Must Be At Least 1'
            })
        }

        const startOfToday = new Date()
        startOfToday.setHours(0, 0, 0, 0)

        const item = await FoodItemModel.findOneAndUpdate(
            { _id: itemId, quantity: { $gte: quantity }, expireDate: { $gte: startOfToday } },
            { $inc: { quantity: -quantity } },
            { new: true }
        )

        if (!item) {
        
            const existing = await FoodItemModel.findById(itemId)
            if (!existing) {
                return res.status(404).json({
                    message: 'Food Item Not Found'
                })
            }
            if (existing.expireDate.getTime() < startOfToday.getTime()) {
                return res.status(400).json({
                    message: 'This Item Has Expired'
                })
            }
            if (existing.quantity === 0) {
                return res.status(409).json({
                    message: 'This Item Is Sold Out'
                })
            }
            return res.status(409).json({
                message: `Only ${existing.quantity} Left`
            })
        }

        try {
            const foodOrder = await FoodOrderModel.create({
                userId: auth.userId,
                itemId,
                quantity,
                unitPrice: item.discountPrice,
                status: 'RESERVED'
            })

            return res.status(201).json({
                message: 'Food Order Created Successfully',
                body: foodOrder
            })
        } catch (error) {
            await FoodItemModel.findByIdAndUpdate(itemId, { $inc: { quantity } })
            throw error
        }
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Save FoodOrder',
            error
        })
    }
}

export const getFoodOrders = async (req: Request, res: Response) => {
    try {
        const auth = getAuth(req)
        if (!auth) {
            return res.status(401).json({
                message: 'Please Login First'
            })
        }

        const filter = auth.role === 'ADMIN' ? {} : { userId: auth.userId }

        const foodOrders = await FoodOrderModel.find(filter)
            .populate('userId', 'userName phoneNumber email')
            .populate({
                path: 'itemId',
                select: 'foodName originalPrice discountPrice outletId',
                populate: { path: 'outletId', select: 'outletName district address' }
            })
            .sort({ createdAt: -1 })

        return res.status(200).json(foodOrders)
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Fetch FoodOrders Data',
            error
        })
    }
}

export const updateFoodOrderStatus = async (req: Request, res: Response) => {
    try {
        const auth = getAuth(req)
        if (!auth) {
            return res.status(401).json({
                message: 'Please Login First'
            })
        }

        if (!isValidObjectId(req.params.foodOrderId)) {
            return res.status(400).json({
                message: 'Invalid Food Order Id'
            })
        }

        const { status } = req.body
        if (status !== 'COLLECTED' && status !== 'CANCELLED') {
            return res.status(400).json({
                message: 'Status Must Be COLLECTED Or CANCELLED'
            })
        }

        if (status === 'COLLECTED' && auth.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Only Admin Can Mark An Order As Collected'
            })
        }

        const filter: Record<string, unknown> = { _id: req.params.foodOrderId, status: 'RESERVED' }
        if (auth.role !== 'ADMIN') {
            filter.userId = auth.userId
        }

        const foodOrder = await FoodOrderModel.findOneAndUpdate(
            filter,
            { status },
            { new: true }
        )

        if (!foodOrder) {
            const existing = await FoodOrderModel.findById(req.params.foodOrderId)
            if (!existing || (auth.role !== 'ADMIN' && String(existing.userId) !== auth.userId)) {
                return res.status(404).json({
                    message: 'Food Order Not Found'
                })
            }
            return res.status(409).json({
                message: `Order Is Already ${existing.status}`
            })
        }

        if (status === 'CANCELLED') {
            await FoodItemModel.findByIdAndUpdate(foodOrder.itemId, {
                $inc: { quantity: foodOrder.quantity }
            })
        }

        return res.status(200).json({
            message: `Food Order ${status === 'COLLECTED' ? 'Collected' : 'Cancelled'} Successfully`,
            body: foodOrder
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Update FoodOrder',
            error
        })
    }
}

export const deleteFoodOrder = async (req: Request, res: Response) => {
    try {
        if (!isValidObjectId(req.params.foodOrderId)) {
            return res.status(400).json({
                message: 'Invalid Food Order Id'
            })
        }

        const existing = await FoodOrderModel.findById(req.params.foodOrderId)
        if (!existing) {
            return res.status(404).json({
                message: 'Failed To Find Food Order'
            })
        }
        if (existing.status === 'RESERVED') {
            return res.status(409).json({
                message: 'Cannot Delete A Reserved Order. Collect Or Cancel It First'
            })
        }

        await FoodOrderModel.findByIdAndDelete(req.params.foodOrderId)

        return res.status(200).json({
            message: 'Food Order Deleted Successfully',
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Delete Food Order',
            error
        })
    }
}