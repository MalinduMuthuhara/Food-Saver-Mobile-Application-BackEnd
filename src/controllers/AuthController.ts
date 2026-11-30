import{Request,Response}from'express'
import UserModel from'../models/UserModel'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

//User Login
export const loginUser = async(req:Request,res:Response)=>{
    try{
        const{email,password} = req.body
        if(!email||!password){
            return res.status(400).json({
                message:'Please Enter Email And Password'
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
                message:'Invalid Password Or Email',
            })
        }

        const secret = process.env.JWT_SECRET
        if(!secret){
            return res.status(500).json({
                message:'JWT Secret Not Configured',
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
            message:'Login Failed'
        })
    }
}