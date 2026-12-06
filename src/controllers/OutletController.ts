import { Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import OutletModel from '../models/OutletModel'
import FoodItemModel from '../models/FoodItemModel'

const validationMessage = (error: any): string | null => {
    if (error?.name === 'ValidationError') {
        return Object.values(error.errors)
            .map((e: any) => e.message)
            .join(', ')
    }
    return null
}

//Create Outlet
export const createOutlet = async (req: Request, res: Response) => {
    try {
        const { outletName, outletType, district, address } = req.body
        if (!outletName || !outletType || !district || !address) {
            return res.status(400).json({
                message: 'Please Fill All Fields',
            })
        }

        const outlet = await OutletModel.create({ outletName, outletType, district, address })

        return res.status(201).json({
            message: 'Outlet Created Successfully',
            body: outlet
        })

    } catch (error: any) {
        const message = validationMessage(error)
        if (message) {
            return res.status(400).json({ message })
        }
        return res.status(500).json({
            message: 'Failed To Create Outlet',
            error
        })
    }
}

//Update Outlet 
export const updateOutlet = async (req: Request, res: Response) => {
    try {
        if (!isValidObjectId(req.params.outletId)) {
            return res.status(400).json({
                message: 'Invalid Outlet Id'
            })
        }

        const { outletName, outletType, district, address } = req.body
        if (!outletName || !outletType || !district || !address) {
            return res.status(400).json({
                message: 'Please Fill All Fields',
            })
        }

        const outlet = await OutletModel.findByIdAndUpdate(
            req.params.outletId,
            { outletName, outletType, district, address },
            { new: true, runValidators: true }
        )
        if (!outlet) {
            return res.status(404).json({
                message: 'Outlet Not Found',
            })
        }
        return res.status(200).json({
            message: 'Outlet Updated Successfully',
            body: outlet
        })
    } catch (error: any) {
        const message = validationMessage(error)
        if (message) {
            return res.status(400).json({ message })
        }
        return res.status(500).json({
            message: 'Failed To Update Outlet',
            error
        })
    }
}

//Delete Outlet 
export const deleteOutlet = async (req: Request, res: Response) => {
    try {
        if (!isValidObjectId(req.params.outletId)) {
            return res.status(400).json({
                message: 'Invalid Outlet Id'
            })
        }

        // Me outlet ekata food items thiyenawanam delete karanna denne naha
        const hasFoodItems = await FoodItemModel.exists({ outletId: req.params.outletId })
        if (hasFoodItems) {
            return res.status(409).json({
                message: 'Cannot Delete. This Outlet Has Food Items. Delete Them First'
            })
        }

        const outlet = await OutletModel.findByIdAndDelete(req.params.outletId)
        if (!outlet) {
            return res.status(404).json({
                message: 'Outlet Not Found',
            })
        }
        return res.status(200).json({
            message: 'Outlet Deleted Successfully',
        })
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Delete Outlet',
            error
        })
    }
}

//Get Outlets 
export const getOutlets = async (_req: Request, res: Response) => {
    try {
        const outlets = await OutletModel.find().sort({
            createdAt: -1
        })
        return res.status(200).json(outlets)
    } catch (error) {
        return res.status(500).json({
            message: 'Failed To Get Outlets',
            error
        })
    }
}