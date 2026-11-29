import{Request,Response} from 'express'
import FoodItemModel from '../models/FoodItemModel'

//Create FoodItem
export const createFoodItem = async(req:Request,res:Response)=>{
    try{
        const{outletId,foodName,originalPrice,discountPrice,quantity,expireDate}=req.body
        if(!outletId || !foodName || !quantity || quantity<0 ||quantity==null || !expireDate ||originalPrice===null || originalPrice===undefined || originalPrice<=0 || discountPrice===undefined || discountPrice<0 || discountPrice==null){
            return res.status(400).json({
                message:'Please Fill All Feilds',
            })
        }
        if(discountPrice >0 && discountPrice>=originalPrice){
            return res.status(400).json({
                message:'Discount Price Should Less Than Original Price'
            })
        }
        const foodItem = await FoodItemModel.create({outletId,foodName,originalPrice,discountPrice,quantity,expireDate})
        return res.status(201).json({
            message:'FoodItem Successfully Created ',
            body:foodItem
        })
    }catch(error){
        return res.status(500).json({
            message:'Failed To Create FoodItem',
            error
        })
    }
}

//Update FoodItem
export const updateFoodItem = async(req:Request,res:Response)=>{
    try{
        const{outletId,foodName,originalPrice,discountPrice,quantity,expireDate}=req.body

        if(!outletId || !foodName || !quantity|| quantity<0 || quantity==null || !expireDate ||originalPrice===null || originalPrice===undefined || originalPrice<=0 || discountPrice===undefined || discountPrice<0 || discountPrice==null){
            return res.status(400).json({
                message:'Please Fill All Feilds',
            })
        }
        if(discountPrice >0 && discountPrice>=originalPrice){
            return res.status(400).json({
                message:'Discount Price Should Less Than Original Price'
            })
        }


        const foodItem = await FoodItemModel.findByIdAndUpdate(
            req.params.foodItemId,
            {outletId,foodName,originalPrice,discountPrice,quantity,expireDate},
            {new:true,runValidators:true}

        )
        if(!foodItem){
            return res.status(404).json({
                message:'Cannot Find Food Item',
            })
        }

        return res.status(200).json({
            message:'Food Item Updated Successfully',
            body:foodItem
        })

    }catch(error){
        return res.status(500).json({
            message:'Failed To Update FoodItem',
            error
        })
    }
}

//Delete FoodItem
export const deleteFoodItem = async(req:Request,res:Response)=>{
    try{
        const foodItem = await FoodItemModel.findByIdAndDelete(req.params.foodItemId)
        if(!foodItem){
            return res.status(404).json({
                message:'Cannot Find Food Item',
            })
        }
        return res.status(200).json({
            message:'Food Item Deleted Successfully'
        })
    }catch(error){
        return res.status(500).json({
            message:'Failed To Delete Food Item',
            error
        })
    }
}

//Get FoodItems
export const getFoodItems = async(_req:Request,res:Response)=>{
    try{
        const foodItem = await FoodItemModel.find().sort({
            createdAt:-1
        })
        return res.status(200).json(foodItem)
    }catch(error){
        return res.status(500).json({
            message:'Failed To Fetch FoodItems Data',
            error
        })
    }
}