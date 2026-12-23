import express from "express"
import { getAIAnalytics } from "../controllers/aiController.js"

export const aiRouter = express.Router()

aiRouter.post("/analytics", getAIAnalytics)