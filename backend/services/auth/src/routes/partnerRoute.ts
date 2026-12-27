import express from "express";
import { getAllPublicPartner, getPartner, resetRevenue, togglePartnerStatus, updatePartner, updatePartnerSales } from "../controllers/partnerController.js";

const partnerRouter = express.Router()

partnerRouter.get("/get",getPartner)
partnerRouter.patch("/update", updatePartner)
partnerRouter.get("/all", getAllPublicPartner)
partnerRouter.post("/update-sale", updatePartnerSales)
partnerRouter.get("/:partnerId/status", togglePartnerStatus)
partnerRouter.get("/:partnerId/reset-revenue", resetRevenue)

export default partnerRouter