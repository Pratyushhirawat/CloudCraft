import { Request, Response } from "express";

export const getCurrentUser = async (req:Request, res: Response) => {
    try {
        return res.status(200).json({
            success: true,
            user:req.user
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Get Current User Error"
        })
    }
}