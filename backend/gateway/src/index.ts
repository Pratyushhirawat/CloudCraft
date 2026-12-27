import express from 'express';
import dotenv from "dotenv"
import cookieParser from 'cookie-parser';
import morgan from 'morgan'
import cors from "cors"
import proxy from 'express-http-proxy';
import { isAuth } from './middleware/isAuth.js';
import { getCurrentUser } from './controller/userController.js';
import { proxyWithHeader } from './config/proxyWithHeader.js';
import { rateLimitng } from './middleware/rateLimiting.js';
dotenv.config()

const app = express()
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())
app.use(morgan('dev'))

app.use(rateLimitng)

const PORT  = process.env.PORT || 8000

app.get("/api/me", isAuth, getCurrentUser)

app.use('/api/auth', proxy(process.env.AUTH_SERVICE_URL as string))

app.use('/api/product',isAuth, proxyWithHeader(process.env.PRODUCT_SERVICE_URL as string))

app.use('/api/ai',isAuth, proxyWithHeader(process.env.AI_SERVICE_URL as string))

app.use('/api/public-product', proxy(process.env.PRODUCT_SERVICE_URL as string))

app.use('/api/order', proxy(process.env.ORDER_SERVICE_URL as string))

app.listen(PORT,() => {
    console.log(`Gateway server is running on ${PORT}`)
})