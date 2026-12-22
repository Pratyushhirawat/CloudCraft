import express from "express";
import { createOrder, getAllOrder, verifyPayment } from "../controllers/orderController.js";

export const orderRouter = express.Router()

orderRouter.post('/create', createOrder)
orderRouter.post('/verify', verifyPayment)
orderRouter.get('/all', getAllOrder)
