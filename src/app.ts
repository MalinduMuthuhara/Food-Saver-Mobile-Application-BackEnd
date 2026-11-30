import express from 'express'
import cors from 'cors'

import userRoutes from './routes/UserRoute'
import authRoutes from './routes/AuthRoute'


const app = express()

app.use(cors())
app.use(express.json())


app.use('/api/users/',userRoutes)
app.use('/api/auth',authRoutes)


app.get('/', (_req, res) => {
    res.json({
        message: 'Food Saver  API is Running'
    })
})




export default app
