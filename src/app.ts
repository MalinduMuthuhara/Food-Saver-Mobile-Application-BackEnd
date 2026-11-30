import express from 'express'
import cors from 'cors'

import userRoutes from './routes/UserRoute'
import authRoutes from './routes/AuthRoute'
import outletRoutes from './routes/OutletRoute'
import foodItemRoute from './routes/FoodItemRoute'
import foodOrderRoute from './routes/FoodOrderRoute'


const app = express()

app.use(cors())
app.use(express.json())


app.use('/api/users/',userRoutes)
app.use('/api/auth',authRoutes)
app.use('/api/outlet',outletRoutes)
app.use('/api/foodItem',foodItemRoute)
app.use('/api/foodOrder',foodOrderRoute)


app.get('/', (_req, res) => {
    res.json({
        message: 'Food Saver  API is Running'
    })
})




export default app
