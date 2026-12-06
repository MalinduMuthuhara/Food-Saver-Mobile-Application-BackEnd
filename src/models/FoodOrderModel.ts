import{Schema,model,Document,Types}from 'mongoose'

interface IFoodOrder extends Document{
    userId:Types.ObjectId
    itemId:Types.ObjectId
    quantity:number
    unitPrice:number
    status:'RESERVED' | 'COLLECTED' | 'CANCELLED'
}
const foodOrderSchema = new Schema<IFoodOrder>(
    {
        userId:{
            type:Schema.Types.ObjectId,
            ref:'User',
            required:true,

        },
        itemId:{
            type:Schema.Types.ObjectId,
            ref:'FoodItem',
            required:true
        },
        quantity:{
            type:Number,
            required:true,
            min:[1,'Quantity Must Be At Least 1'],
            validate:{
                validator:Number.isInteger,
                message:'Quantity Must Be A Number'
            }
        },
        unitPrice:{
            type:Number,
            required:true,
            min:0
        },
        status:{
            type:String,
            enum:['RESERVED','COLLECTED','CANCELLED'],
            default:'RESERVED'
        }

    },
    {
        timestamps:true
    }
)

const FoodOrderModel = model<IFoodOrder>('FoodOrder',foodOrderSchema)
export default FoodOrderModel