import express from "express";
import { getPartner } from "../controllers/partnerController.js";

const partnerRouter = express.Router()

partnerRouter.get("/get",getPartner)

export default partnerRouter