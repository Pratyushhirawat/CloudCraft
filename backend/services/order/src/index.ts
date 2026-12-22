import express from 'express';
import dotenv from "dotenv"
import { connectDB } from './config/db.js';
import { orderRouter } from './routes/orderRoute.js';
dotenv.config()

const app = express()

app.use(express.json())

const PORT  = process.env.PORT || 8003

app.use('/', orderRouter)


app.listen(PORT,() => {
    console.log(`Order service is running on ${PORT}`)
    connectDB()
})