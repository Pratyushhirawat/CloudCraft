import express from "express";
import { createProduct, deleteProduct, getAllPartnerProduct, updateProduct } from "../controllers/productController.js";

const productRouter = express.Router()

productRouter.post("/create", createProduct)
productRouter.get("/all", getAllPartnerProduct)
productRouter.patch("/:id/update", updateProduct)
productRouter.delete("/:id/delete", deleteProduct)
productRouter.get("/all-public", deleteProduct)

export default productRouter