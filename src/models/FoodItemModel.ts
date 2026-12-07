import{Schema,model,Document,Types} from 'mongoose'

interface IFoodItem extends Document{
    outletId: Types.ObjectId
    foodName:string
    originalPrice:number
    discountPrice:number
    quantity:number
    expireDate:Date
    image?:string
}

const foodItemSchema = new Schema<IFoodItem>(
    {
        outletId:{
            type:Schema.Types.ObjectId,
            ref:'Outlet',
            required:true
        },
        foodName:{
            type:String,
            required:true,
            trim:true
        },
        originalPrice:{
            type:Number,
            required:true,
            min:0

        },
        discountPrice:{
            type:Number,
            required:true,
            min:0

        },
        quantity:{
            type:Number,
            required:true,
            min:0,
            validate:{
                validator:Number.isInteger,
                message:'Quantity Must Be a Number'
            }
        },
        expireDate:{
            type:Date,
            required:true
        },
        image:{
            type:String
        }


    },{
        timestamps:true
    }

)

const FoodItemModel = model<IFoodItem>('FoodItem',foodItemSchema)
export default FoodItemModel