import{Request,Response}from'express'
import UserModel from'../models/UserModel'
import bcrypt from 'bcrypt'

//Crete User
export const createUser = async(req:Request,res:Response)=>{
    try{
        const{userName,phoneNumber,email,password}=req.body
        if(!userName || !phoneNumber || !email || !password){
            return res.status(400).json({
                message:'Please Fill All Fields',
            })
        }
        const hashedPassword = await bcrypt.hash(password,12)

        const user = await UserModel.create({userName,phoneNumber,email,password:hashedPassword})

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
            return res.status(400).json({
                message:'Please Fill All Fields',
            })
        }

        const hashedPassword = await bcrypt.hash(password,12)

        const user = await UserModel.findByIdAndUpdate(
            req.params.userId,
            {userName,phoneNumber,email,password:hashedPassword},
            {new:true,runValidators:true,}

        )
        if(!user){
            return res.status(404).json({
                message:'User Not Found',
            })
        }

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

//Dlete User
export const deleteUser = async(req:Request,res:Response)=>{
    try{
        const user = await UserModel.findByIdAndDelete(req.params.userId)
        if(!user){
            return res.status(404).json({
                message:'Failed To Find User'
            })
        }
        return res.status(200).json({
            message:'User Deleted Successfully',
        })

    }catch(error){
        return res.status(500).json({
            message:'Failed To Delete User',
            error
        })
    }
}

//Get All Users
export const getUsers = async(_req:Request,res:Response)=>{
    try{
        const users = await UserModel.find().sort({
            createdAt:-1
        })
        return res.status(200).json(users)
    }catch(error){
        return res.status(500).json({
            message:'Failed To Fetch User Data',
            error
        })
    }
}