import{Request,Response}from'express'
import UserModel from'../models/UserModel'

//Crete User
export const createUser = async(req:Request,res:Response)=>{
    try{
        const{userName,phoneNumber,email,password}=req.body
        if(!userName || !phoneNumber || !email || !password){
            return res.status(404).json({
                message:'Please Fill All Fields',
            })
        }
        const user = UserModel.create({userName,phoneNumber,email,password})

        return res.status(201).json({
            message:'User Created Successfully',
            body:user
        })
    }catch(error){
        return res.status(500).json({
            message:'Failed To Create User',
            error
        })
    }
}

//Update User
export const updateUser = async(req:Request,res:Response)=>{
    try{
        const{userName,phoneNumber,email,password}=req.body
        if(!userName || !phoneNumber || !email || !password){
            return res.status(404).json({
                message:'Please Fill All Fields',
            })
        }
        const user = UserModel.findByIdAndUpdate(
            req.params.userId,
            {userName,phoneNumber,email,password},
            {new:true,runValidators:true,}

        )

        return res.status(200).json({
            message:'User Updated Successfully',
            body:user
        })

    }catch(error){
        return res.status(500).json({
            message:'Failed To Update Customer',
            error
        })
    }
}