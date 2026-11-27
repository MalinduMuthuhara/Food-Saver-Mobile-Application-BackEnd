import {Schema,model,Document}from 'mongoose'

interface IUser extends Document{
    userName:string
    phoneNumber:string
    email:string
    password:string
    role:'ADMIN'|'CUSTOMER'
}

const userSchema = new Schema<IUser>(
    {
        userName:{
            type:String,
            required:true,
            trim:true
        },
        phoneNumber:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true

        },
        password:{
            type:String,
            required:true
        },
        role:{
            type:String,
            enum:['ADMIN','CUSTOMER'],
            required:true,
            default:'CUSTOMER'
        }
    },{
        timestamps:true
    }
)

const UserModel = model<IUser>('User',userSchema)
export default UserModel
