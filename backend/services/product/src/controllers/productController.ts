import { Request, Response } from "express";
import Product from "../models/productModel.js";
import redis from "../../../../shared/redis/redis.js"

export const createProduct = async (req:Request, res: Response) => {
    try {
        const partnerId = req.headers["x-user-id"] as string;
        if (!partnerId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            })
        }

        const { title, slug, description, types, price, links, status } = req.body

        if (!slug || !slug.trim()) {
            return res.status(400).json({
                success: false,
                message: "Product slug is required"
            })
        }

        const clearSlug = slug.trim().toLowerCase()

        const exisitingProduct = await Product.findOne({
            slug: clearSlug
        })

        if (exisitingProduct) {
            return res.status(409).json({
                success: false,
                field: "slug",
                message: "This product slug is already taken."
            })
        }

        const product = await Product.create({
            partnerId,
            title: title?.trim(), 
            slug: clearSlug,
            description: description?.trim(),
            types, 
            price, 
            links, 
            status: status || "draft" 
        })

        await redis.del(`product:${partnerId}`)

        if (product.status === "published") {
            await redis.del("public:products")
        }

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        })
    } catch (error: any) {
        if (error?.code === 11000) {
            return res.status(409).json({
                success: false,
                field: "slug",
                message: "This product slug is already taken."
            })
        }

        return res.status(500).json({
            success: false,
            message: "Create product failed"
        })
    }
}

export const getAllPartnerProduct = async (req:Request, res:Response) => {
    try {
        const partnerId = req.headers["x-user-id"] as string;
        if (!partnerId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            })
        }

        const cachedProducts = await redis.get(`product:${partnerId}`);

        if (cachedProducts) {
            return res.status(200).json({
            success: true,
            source: "redis",
            products: JSON.parse(cachedProducts)
        })
        }

        const products = await Product.find({
            partnerId: partnerId
        }).sort({ createdAt: -1 })

        await redis.set(`product:${partnerId}`,
            JSON.stringify(products) , "EX", 60*10
        )
        return res.status(200).json({
            success: true,
            source: "mongodb",
            products
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to get partner's products"
        })
    }
}


export const updateProduct = async (req:Request, res: Response) => {
    try {
        const partnerId = req.headers["x-user-id"] as string;

        const product = await Product.findOne({
            _id: req.params.id,
            partnerId: partnerId
        })

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            })
        }

        const { title, description, types, price, status, links } = req.body

        product.title = title ?? product.title
        product.description = description ?? product.description
        product.types = types ?? product.types
        product.price = price ?? product.price
        product.links = links ?? product.links
        product.status = status ?? product.status

        await product.save()

        await redis.del(`product:${partnerId}`)

        if (product.status === "published") {
            await redis.del("public:products")
        }

        return res.status(200).json({
            success: true,
            message: "Product updated",
            product
        })


    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update products"
        })
    }
}

export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const partnerId = req.headers["x-user-id"] as string;

        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            partnerId: partnerId
        })

        await redis.del(`product:${partnerId}`)

        await redis.del("public:products")

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Product deleted"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete products"
        })
    }
}

export const getAllPublicProducts = async (req: Request, res: Response) => {
try {

    const cachedProducts = await redis.get("public:products")

    if (cachedProducts) {
        const products = JSON.parse(cachedProducts)
        return res.status(200).json({
        success: true,
        products,
        source: "redis"
    })
    }

    const products = await Product.find({
        status: "published"
    }).sort({ createdAt: -1})

    await redis.set("public:products",JSON.stringify(products),"EX",60*10)

    return res.status(200).json({
        success: true,
        products,
        source: "Mongodb"
    })
} catch (error) {
    return res.status(500).json({
            success: false,
            message: "Failed to fetch products"
        })
}
}

export const updateProductSale = async (req: Request, res: Response) => {
    try {
        const { productId, amount } = req.body;

        if (!productId || !amount) {
            return res.status(400).json({
                success: false,
                message: "Product Id and amount required"
            })
        }

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            })
        }

        const partnerRevenue = amount * 0.95;

        product.totalSales += 1;

        product.totalRevenue += partnerRevenue;

        await product.save();
        await redis.del(`product:${product.partnerId}`)

        await redis.del("public:products")

        return res.status(200).json({
            success: true,
            message: "Product sale updated",
            product
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update product sale"
        })
    }
}

export const handleDownload = async (req: Request, res: Response) => {
    try {
        const {url} = req.body;

        if (!url) {
            return res.status(400).json({
                success: false,
                message: "File Url is required"
            })
        }

        const response = await fetch(url);

        if (!response.ok) {
            return res.status(response.status).json({
                message: "Unable to fetch file"
            })
        }

        const contentType = response.headers.get("content-type") || "application/octet-stream"

        const contentLength = response.headers.get("content-length")

        res.setHeader('Content-type', contentType)

        if (contentLength) {
            res.setHeader("Content-Length", contentLength)
        }

        res.setHeader("Content-Disposition", "attachment; filename='product'")

        if (!response.body) {
            return res.status(500).json({
                message: "File stream unavailable"
            })
        }

        for await (const chunk of response.body as any) {
            res.write(chunk)
        }

        res.end()
    } catch (error) {
        console.error("Download product error", error)

        if (!res.headersSent) {
            return res.status(500).json({
                message: "Download failed"
            })
        }

        res.end();
    }
}