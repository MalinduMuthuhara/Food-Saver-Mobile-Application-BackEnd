import 'dotenv/config'
import app from './app'
import connectDB from './config/db'

const PORT = Number(process.env.PORT) || 5000

const startServer = async () => {
    try {
        await connectDB()
        console.log('MongoDB Connected Successfully')

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server Running On Port ${PORT}`)
        })
    } catch (error) {
        console.error('Server Startup Failed:', error)
        process.exit(1)
    }
}

startServer()
