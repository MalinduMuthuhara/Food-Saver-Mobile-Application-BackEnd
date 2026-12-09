import express, { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import connectDB from './config/db';

import userRoutes from './routes/UserRoute'
import authRoutes from './routes/AuthRoute'
import outletRoutes from './routes/OutletRoute'
import foodItemRoute from './routes/FoodItemRoute'
import foodOrderRoute from './routes/FoodOrderRoute'


const app = express()

app.use(async (_req, _res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

app.use(cors())
app.use(express.json({ limit: '5mb' }))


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


app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.too.large') {
        return res.status(413).json({
            message: 'Request Is Too Large. Please Use A Smaller Photo'
        })
    }
    if (err instanceof SyntaxError) {
        return res.status(400).json({
            message: 'Invalid JSON'
        })
    }
    return res.status(500).json({
        message: 'Something Went Wrong'
    })
})


export default app