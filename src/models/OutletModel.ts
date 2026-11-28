import{Schema,model,Document}from'mongoose'

interface IOutlet extends Document{
    outletName:string
    outletType:'FOOD_CITY'|'GROCERY'|'BAKERY'
    district:
        |'Ampara'
        | 'Anuradhapura'
        | 'Badulla'
        | 'Batticaloa'
        | 'Colombo'
        | 'Galle'
        | 'Gampaha'
        | 'Hambantota'
        | 'Jaffna'
        | 'Kalutara'
        | 'Kandy'
        | 'Kegalle'
        | 'Kilinochchi'
        | 'Kurunegala'
        | 'Mannar'
        | 'Matale'
        | 'Matara'
        | 'Monaragala'
        | 'Mullaitivu'
        | 'Nuwara Eliya'
        | 'Polonnaruwa'
        | 'Puttalam'
        | 'Ratnapura'
        | 'Trincomalee'
        | 'Vavuniya'
    address:string    
}

const outletSchema = new Schema<IOutlet>(
    {
        outletName:{
            type:String,
            required:true,
            trim:true,
        },
        outletType:{
            type:String,
            enum:['FOOD_CITY','GROCERY','BAKERY'],
            required:true

        },
        district:{
            type:String,
            required:true ,
            enum:[
                    'Ampara',
                    'Anuradhapura',
                    'Badulla',
                    'Batticaloa',
                    'Colombo',
                    'Galle',
                    'Gampaha',
                    'Hambantota',
                    'Jaffna',
                    'Kalutara',
                    'Kandy',
                    'Kegalle',
                    'Kilinochchi',
                    'Kurunegala',
                    'Mannar',
                    'Matale',
                    'Matara',
                    'Monaragala',
                    'Mullaitivu',
                    'Nuwara Eliya',
                    'Polonnaruwa',
                    'Puttalam',
                    'Ratnapura',
                    'Trincomalee',
                    'Vavuniya'
                ],

               
        },
        address:{
            type:String,
            requred:true,
            trim:true
        }

    },{
        timestamps:true
    }
)
const OutletModel = model<IOutlet>('Outlet',outletSchema)
export default OutletModel