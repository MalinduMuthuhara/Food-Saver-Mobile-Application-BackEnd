import{Request,Response} from 'express'
import FoodItemModel from '../models/FoodItemModel'

//Create FoodItem
export const createFoodItem = async(req:Request,res:Response)=>{
    try{
        const{outletId,foodName,originalPrice,discountPrice,quantity,expireDate}=req.body
        if(!outletId || !foodName || !quantity|| !expireDate ||originalPrice===null || originalPrice===undefined || originalPrice<=0 || discountPrice===undefined || discountPrice<0){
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