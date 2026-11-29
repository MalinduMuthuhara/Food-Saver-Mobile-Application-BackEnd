import{Request,Response}from 'express'
import FoodOrderModel from'../models/FoodOrderModel'

//Save FoodOrder
export const createFoodOrder = async(req:Request,res:Response)=>{
    try{
        const{userId,itemId,quantity,status} = req.body
        if(!userId || !itemId || quantity===undefined || quantity===null || !status){
            return res.status(400).json({
                message:'Please Fill All the Feilds',
            })
        }
        const foodOrder = await FoodOrderModel.create({userId,itemId,quantity,status})
        return res.status(201).json({
            message:'Food Order Created Successfully',
            body:foodOrder
        })
    }catch(error){
        return res.status(500).json({
            message:'Failed To Save FoodOrder',
            error
        })
    }
}

//Update FoodOrder
export const updateFoodOrder = async(req:Request,res:Response)=>{
    try{
        const{userId,itemId,quantity,status} = req.body
        if(!userId || !itemId || quantity===undefined || quantity===null || !status){
            return res.status(400).json({
                message:'Please Fill All the Feilds',
            })
        }
        const foodOrder = await FoodOrderModel.findByIdAndUpdate(
            req.params.foodOrderId,
            {userId,itemId,quantity,status},
            {new:true,runValidators:true}

        )
        if(!foodOrder){
            return res.status(404).json({
                message:'Food Order Not Found',
            })
        }
        return res.status(200).json({
            message:'Food Order Updated Successfully',
            body:foodOrder
        })

    }catch(error){
        return res.status(500).json({
            message:'Failed To Update FoodOrder',
            error
        })
    }
}

//Dlete FoodOrder
export const deleteFoodOrder = async(req:Request,res:Response)=>{
    try{
        const foodOrder = await FoodOrderModel.findByIdAndDelete(req.params.foodOrderId)
        if(!foodOrder){
            return res.status(404).json({
                message:'Failed To Find Food Order'
            })
        }

        return res.status(200).json({
            message:'Food Order Deleted Successfully',

        })
    }catch(error){
        return res.status(500).json({
            message:'Failed To Delete Food Order',
            error
        })
    }
}

//Get Food Orders
export const getFoodOrders = async(_req:Request,res:Response)=>{
    try{
        const foodOrders = await FoodOrderModel.find().sort({
            createdAt:-1
        })

        return res.status(200).json(foodOrders)

    }catch(error){
        return res.status(500).json({
            message:'Failed To Fetch Food Order Data',
            error
        })
    }
}