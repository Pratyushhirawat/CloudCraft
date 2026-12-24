import express from "express";
import { getAllPublicPartner, getPartner, togglePartnerStatus, updatePartner, updatePartnerSales } from "../controllers/partnerController.js";

const partnerRouter = express.Router()

partnerRouter.get("/get",getPartner)
partnerRouter.patch("/update", updatePartner)
partnerRouter.get("/all", getAllPublicPartner)
partnerRouter.post("/update-sale", updatePartnerSales)
partnerRouter.get("/:partnerId/status", togglePartnerStatus)

export default partnerRouter