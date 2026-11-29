import express from 'express'
import cors from 'cors'

import userRoutes from './routes/UserRoute'


const app = express()

app.use(cors())
app.use(express.json())


app.use('/api/users/',userRoutes)


app.get('/', (_req, res) => {
    res.json({
        message: 'Food Saver  API is Running'
    })
})




export default app
