import { Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import FoodItemModel from '../models/FoodItemModel'
import OutletModel from '../models/OutletModel'
import FoodOrderModel from '../models/FoodOrderModel'
import { AuthenticatedRequest } from '../middleware/AuthMiddleware'

const validateFoodItemBody = (body: any) => {
    const { outletId, foodName, originalPrice, discountPrice, quantity, expireDate } = body

    if (
        !outletId ||
        !foodName ||
        originalPrice === undefined || originalPrice === null || originalPrice === '' ||
        discountPrice === undefined || discountPrice === null || discountPrice === '' ||
        quantity === undefined || quantity === null || quantity === '' ||
        !expireDate
    ) {
        return { error: 'Please Fill All Fields' }
    }

    if (!isValidObjectId(outletId)) {
        return { error: 'Invalid Outlet' }
    }

    if (typeof foodName !== 'string' || !foodName.trim()) {
        return { error: 'Food Name Is Required' }
    }

    const original = Number(originalPrice)
    const discount = Number(discountPrice)
    const qty = Number(quantity)
    const expire = new Date(expireDate)

    if (Number.isNaN(original) || original <= 0) {
        return { error: 'Original Price Must Be Greater Than 0' }
    }

    if (Number.isNaN(discount) || discount < 0) {
        return { error: 'Discount Price Cannot Be Negative' }
    }

    
    if (discount > original) {
        return { error: 'Discount Price Cannot Be Greater Than Original Price' }
    }

    if (!Number.isInteger(qty) || qty < 0) {
        return { error: 'Quantity Must Be A Whole Number' }
    }

    if (Number.isNaN(expire.getTime())) {
        return { error: 'Invalid Expire Date' }
    }

    return {
        data: {
            outletId,
            foodName: foodName.trim(),
            originalPrice: original,
            discountPrice: discount,
            quantity: qty,
            expireDate: expire
        }
    }
}

const MAX_IMAGE_LENGTH = 1_500_000
const IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/

const validateImage = (image: unknown): { error?: string; value?: string | null } => {
    if (image === undefined) {
        return {}
    }
    if (image === null || image === '') {
        return { value: null }
    }
    if (typeof image !== 'string') {
        return { error: 'Invalid Image' }
    }
    if (image.length > MAX_IMAGE_LENGTH) {
        return { error: 'Image Is Too Large. Please Use A Smaller Photo' }
    }
    if (!IMAGE_REGEX.test(image)) {
        return { error: 'Invalid Image. Send A JPEG, PNG Or WEBP Base64 Data URI' }
    }
    return { value: image }
}

export const createFoodItem = async (req: Request, res: Response) => {
    try {
        const result = validateFoodItemBody(req.body)
        if (result.error || !result.data) {
            return res.status(400).json({
                message: result.error
            })
        }

        const imageResult = validateImage(req.body.image)
        if (imageResult.error) {
            return res.status(400).json({
                message: imageResult.error
            })
        }

        const outlet = await OutletModel.findById(result.data.outletId)
        if (!outlet) {
            return res.status(404).json({
                message: 'Outlet Not Found'
            })
        }

        const foodItem = await FoodItemModel.create({
            ...result.data,
            ...(typeof imageResult.value === 'string' ? { image: imageResult.value } : {})
        })
        return res.status(201).json({
            message: 'FoodItem Successfully Created',
            body: foodItem
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Create FoodItem',
            error
        })
    }
}

//Update FoodItem 
export const updateFoodItem = async (req: Request, res: Response) => {
    try {
        if (!isValidObjectId(req.params.foodItemId)) {
            return res.status(400).json({
                message: 'Invalid Food Item Id'
            })
        }

        const result = validateFoodItemBody(req.body)
        if (result.error || !result.data) {
            return res.status(400).json({
                message: result.error
            })
        }

        const outlet = await OutletModel.findById(result.data.outletId)
        if (!outlet) {
            return res.status(404).json({
                message: 'Outlet Not Found'
            })
        }

        const imageResult = validateImage(req.body.image)
        if (imageResult.error) {
            return res.status(400).json({
                message: imageResult.error
            })
        }

        const update: Record<string, any> = { ...result.data }
        if (typeof imageResult.value === 'string') {
            update.image = imageResult.value        
        } else if (imageResult.value === null) {
            update.$unset = { image: 1 }            
        }                                           

        const foodItem = await FoodItemModel.findByIdAndUpdate(
            req.params.foodItemId,
            update,
            { new: true, runValidators: true }
        )
        if (!foodItem) {
            return res.status(404).json({
                message: 'Cannot Find Food Item'
            })
        }

        return res.status(200).json({
            message: 'Food Item Updated Successfully',
            body: foodItem
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Update FoodItem',
            error
        })
    }
}

//Delete FoodItem (ADMIN only)
export const deleteFoodItem = async (req: Request, res: Response) => {
    try {
        if (!isValidObjectId(req.params.foodItemId)) {
            return res.status(400).json({
                message: 'Invalid Food Item Id'
            })
        }
        const activeOrder = await FoodOrderModel.findOne()
            .where('itemId')
            .equals(req.params.foodItemId)
            .where('status')
            .equals('RESERVED')
            
        if (activeOrder) {
            return res.status(409).json({
                message: 'Cannot Delete. This Item Has Reserved Orders'
            })
        }

        const foodItem = await FoodItemModel.findByIdAndDelete(req.params.foodItemId)
        if (!foodItem) {
            return res.status(404).json({
                message: 'Cannot Find Food Item'
            })
        }

        return res.status(200).json({
            message: 'Food Item Deleted Successfully'
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Delete Food Item',
            error
        })
    }
}

export const getFoodItems = async (req: Request, res: Response) => {
    try {
        const role = (req as AuthenticatedRequest).user?.role

        const startOfToday = new Date()
        startOfToday.setHours(0, 0, 0, 0)

        const filter = role === 'ADMIN'
            ? {}
            : { quantity: { $gt: 0 }, expireDate: { $gte: startOfToday } }

        const foodItems = await FoodItemModel.find(filter)
            .populate('outletId', 'outletName outletType district address')
            .sort({ createdAt: -1 })

        return res.status(200).json(foodItems)
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Fetch FoodItems Data',
            error
        })
    }
}