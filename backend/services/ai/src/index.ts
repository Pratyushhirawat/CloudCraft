import express from 'express';
import dotenv from "dotenv"
import { aiRouter } from './routes/aiRoute.js';
dotenv.config()

const app = express()

app.use(express.json())

const PORT  = process.env.PORT || 8004

app.use("/", aiRouter)

app.listen(PORT,() => {
    console.log(`AI service is running on ${PORT}`)
})