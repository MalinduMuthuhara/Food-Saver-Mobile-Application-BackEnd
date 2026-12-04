import{Request,Response}from'express'
import UserModel from'../models/UserModel'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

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
    }catch(error:any){
        if(error.code === 11000){
            return res.status(409).json({
                message:'Email Already Registered'
            })
        }
        return res.status(500).json({
            message:'Failed To Create User',
            error
        })
    }
}

//Login User
export const loginUser = async(req:Request,res:Response)=>{
    try{
        const{email,password} = req.body
        if(!email || !password){
            return res.status(400).json({
                message:'Please Fill Email And Password',
            })
        }

        const user = await UserModel.findOne({email})
        if(!user){
            return res.status(404).json({
                message:'User Not Found',
            })
        }

        const isPasswordValid = await bcrypt.compare(password,user.password)
        if(!isPasswordValid){
            return res.status(401).json({
                message:'Invalid Email Or Password',
            })
        }

        const secret = await process.env.JWT_SECRET
        if(!secret){
            return res.status(500).json({
                message:'JWT Secret Not Configured'
            })
        }

        const token = jwt.sign(
            {
                userId:user._id.toString(),
                role:user.role
            },
            secret,
            {expiresIn:'1d'}
        )

        return res.status(200).json({
            message:'Login Success',
            token,
            user:{
                userId:user._id,
                userName:user.userName,
                phoneNumber:user.phoneNumber,
                email:user.email,
                role:user.role
            }
        })
    }catch(error){
        return res.status(500).json({
            message:'Login Failed',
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