import express from "express";
import { getAdmin } from "../controllers/adminController.js";

const adminRouter = express.Router()

adminRouter.get("/",getAdmin)

export default adminRouter