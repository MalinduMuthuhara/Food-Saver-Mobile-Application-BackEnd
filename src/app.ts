import express from 'express'
import cors from 'cors'

//import userRoutes from './routes/UserRoutes'


const app = express()

app.use(cors())
app.use(express.json())


app.get('/', (_req, res) => {
    res.json({
        message: 'Food Saver  API is Running'
    })
})




export default app
