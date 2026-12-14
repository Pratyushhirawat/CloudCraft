import express from 'express';
import dotenv from "dotenv"
import { connectDB } from './configs/db.js';
import productRouter from './routes/productRoute.js';
dotenv.config()

const app = express()

app.use(express.json())

const PORT  = process.env.PORT || 8002

app.use("/", productRouter)

app.listen(PORT,() => {
    console.log(`Product service is running on ${PORT}`)
    connectDB()
})