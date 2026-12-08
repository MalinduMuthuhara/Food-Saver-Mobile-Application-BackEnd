import{Request,Response}from'express'
import crypto from 'crypto'
import UserModel from'../models/UserModel'
import PasswordResetModel from '../models/PasswordResetModel'
import { sendPasswordResetEmail } from '../utils/mailer'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const OTP_EXPIRE_MINUTES = 10 
const OTP_RESEND_SECONDS = 60   
const OTP_MAX_ATTEMPTS = 5      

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

//Forgot Password Send
export const forgotPassword = async(req:Request,res:Response)=>{
    try{
        const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
        if(!email || !/^\S+@\S+\.\S+$/.test(email)){
            return res.status(400).json({
                message:'Please Enter A Valid Email'
            })
        }

        // Email eka register wela thiyenawada naththada kiyala response eken kiyanne naha (kawuruth email hoyaganna eka nawaththanna)
        const genericResponse = {
            message:'If This Email Is Registered, A Reset Code Has Been Sent'
        }

        const user = await UserModel.findOne({email})
        if(!user){
            return res.status(200).json(genericResponse)
        }

        // Thappara 60kata kalin aluth code ekak yawanne naha (email spam wenna epa)
        const existing = await PasswordResetModel.findOne({userId:user._id})
        if(existing && Date.now() - existing.sentAt.getTime() < OTP_RESEND_SECONDS * 1000){
            return res.status(200).json(genericResponse)
        }

        const otp = String(crypto.randomInt(0,1_000_000)).padStart(6,'0')
        const otpHash = await bcrypt.hash(otp,10)
        const now = Date.now()

        await PasswordResetModel.findOneAndUpdate(
            {userId:user._id},
            {
                otpHash,
                attempts:0,
                sentAt:new Date(now),
                expiresAt:new Date(now + OTP_EXPIRE_MINUTES * 60 * 1000)
            },
            {upsert:true}
        )

        // Email eka yawanna welawa balan inna one naha. Waradinam server terminal eke pennanawa
        sendPasswordResetEmail(email,otp,OTP_EXPIRE_MINUTES).catch((error)=>{
            console.error('Failed To Send Password Reset Email : ',error)
        })

        return res.status(200).json(genericResponse)
    }catch(error){
        return res.status(500).json({
            message:'Failed To Process Forgot Password Request'
        })
    }
}

//Reset Password: email + code + aluth password
export const resetPassword = async(req:Request,res:Response)=>{
    try{
        const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
        const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : ''
        const newPassword = req.body.newPassword

        if(!email || !otp || !newPassword){
            return res.status(400).json({
                message:'Please Fill All Fields'
            })
        }
        if(!/^\d{6}$/.test(otp)){
            return res.status(400).json({
                message:'Code Must Be 6 Digits'
            })
        }
        if(typeof newPassword !== 'string' || newPassword.length < 8){
            return res.status(400).json({
                message:'Password Should Be At Least 8 Characters'
            })
        }
        // bcrypt eka bytes 72 ta wada wadi ewa balanne naha
        if(Buffer.byteLength(newPassword) > 72){
            return res.status(400).json({
                message:'Password Is Too Long (Maximum 72 Characters)'
            })
        }

        // Email eka waradida, code eka waradida, expire unada kiyala wenas wenne naha. Okkotama ekama message eka
        const invalidCode = () => res.status(400).json({
            message:'Invalid Or Expired Code'
        })

        const user = await UserModel.findOne({email})
        if(!user){
            return invalidCode()
        }

        // Try karana ekak 1k widihata ganna eka ekama welawe (kenek dennek ekama welawe try kalath 5 ta wada try karanna bari wenna)
        const reset = await PasswordResetModel.findOneAndUpdate(
            {
                userId:user._id,
                expiresAt:{$gt:new Date()},
                attempts:{$lt:OTP_MAX_ATTEMPTS}
            },
            {$inc:{attempts:1}},
            {new:true}
        )
        if(!reset){
            return invalidCode()
        }

        const isCodeValid = await bcrypt.compare(otp,reset.otpHash)
        if(!isCodeValid){
            return invalidCode()
        }

        // Code eka ekapaw witharai use karanna puluwan (delete wenne ekama welawe)
        const consumed = await PasswordResetModel.findOneAndDelete({_id:reset._id})
        if(!consumed){
            return invalidCode()
        }

        user.password = await bcrypt.hash(newPassword,12)
        await user.save()

        return res.status(200).json({
            message:'Password Reset Successfully'
        })
    }catch(error){
        return res.status(500).json({
            message:'Failed To Reset Password'
        })
    }
}