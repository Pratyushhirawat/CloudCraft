import express from 'express';
import dotenv from "dotenv"
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import authRouter from './routes/authRoute.js';
dotenv.config()

const app = express()

app.use(express.json())
app.use(cookieParser())

const PORT  = process.env.PORT || 8001

app.use("/",authRouter)

app.listen(PORT,() => {
    console.log(`Auth service is running on ${PORT}`)
    connectDB()
})