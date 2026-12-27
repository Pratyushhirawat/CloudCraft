import { Request, Response } from "express";
import redis from "../../../../shared/redis/redis.js";
import User from "../models/userModel.js";

export const getPartner = async (req: Request, res: Response) => {
  try {
    const sessionId = req.cookies?.session;

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const session = await redis.get(`session:${sessionId}`);

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session Expired",
      });
    }

    const sessionData = JSON.parse(session);

    const userId = sessionData.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid Session",
      });
    }

    const cachedPartner = await redis.get(`partner:${userId}`);

    if (cachedPartner) {
      const partner = JSON.parse(cachedPartner);

      return res.status(200).json({
        success: true,
        data: "Cached",
        partner,
      });
    }

    const partner = await User.findById(userId);

    if (!partner) {
      return res.status(401).json({
        success: false,
        message: "Partner not found",
      });
    }

    await redis.set(
      `partner:${userId}`,
      JSON.stringify(partner),
      "EX",
      7 * 24 * 60 * 60,
    );

    return res.status(200).json({
      success: true,
      data: "mongodb",
      partner,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch partner profile",
    });
  }
};

export const updatePartner = async (req: Request, res: Response) => {
  try {
    const sessionId = req.cookies?.session;

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const session = await redis.get(`session:${sessionId}`);

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session Expired",
      });
    }

    const sessionData = JSON.parse(session);

    const userId = sessionData.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid Session",
      });
    }

    // Find User

    const partner = await User.findById(userId);
    if (!partner) {
      return res.status(401).json({
        success: false,
        message: "Partner not found",
      });
    }

    const { name, newPartnerProfile, newPaymentDetails } = req.body;

    if (name !== undefined) {
      partner.name = name.trim();
    }

    if (newPartnerProfile) {
      const currentProfile = partner.partnerProfile;

      const currentSlug = partner?.partnerProfile?.slug?.trim() || "";

      const newSlug = newPartnerProfile?.slug?.trim()?.toLowerCase();

      if (currentSlug) {
        if (newSlug && newSlug !== currentSlug) {
          return res.status(409).json({
            success: false,
            field: "slug",
            message: "Profile slug cannot be changed once created.",
          });
        }
      } else {
        if (!newSlug) {
          return res.status(400).json({
            success: false,
            field: "slug",
            message: "Profile Slug is required",
          });
        }

        const existingPartner = await User.findOne({
          "partnerProfile.slug": newSlug,
          _id: {
            $ne: partner._id,
          },
        });

        if (existingPartner) {
          return res.status(409).json({
            success: false,
            field: "slug",
            message: "This profile slug is already taken.",
          });
        }
      }

      const currentSocialLinks = currentProfile.socialLinks;

      partner.partnerProfile = {
        slug: currentSlug || newSlug || "",

        bio: newPartnerProfile.bio?.trim() ?? currentProfile.bio ?? "",

        website:
          newPartnerProfile.website?.trim() ?? currentProfile.website ?? "",

        socialLinks: {
          youtube:
            newPartnerProfile.socialLinks?.youtube?.trim() ??
            currentSocialLinks?.youtube ??
            "",

          instagram:
            newPartnerProfile.socialLinks?.instagram?.trim() ??
            currentSocialLinks?.instagram ??
            "",

          linkedin:
            newPartnerProfile.socialLinks?.linkedin?.trim() ??
            currentSocialLinks?.linkedin ??
            "",

          github:
            newPartnerProfile.socialLinks?.github?.trim() ??
            currentSocialLinks?.github ??
            "",
        },
      };
    }

    if (newPaymentDetails) {
      const currentPayment = partner.paymentDetails;

      partner.paymentDetails = {
        method: newPaymentDetails.method ?? currentPayment.method ?? "upi",

        upiId: newPaymentDetails.upiId ?? currentPayment.upiId ?? "",

        accountHolderName:
          newPaymentDetails.accountHolderName ??
          currentPayment.accountHolderName ??
          "",

        accountNumber:
          newPaymentDetails.accountNumber ?? currentPayment.accountNumber ?? "",

        ifscCode: newPaymentDetails.ifscCode ?? currentPayment.ifscCode ?? "",
      };
    }

    await partner.save();

    const updatedSession = {
      userId: partner._id,
      name: partner.name,
      email: partner.email,
      role: partner.role,
    };
    await redis.set(
      `session:${sessionId}`,
      JSON.stringify(updatedSession),
      "EX",
      7 * 24 * 60 * 60,
    );

    const updatedPartner = partner.toObject();

    await redis.set(`partner:${partner._id}`, JSON.stringify(updatedPartner));

    await redis.del("public:partners")


    return res.status(200).json({
      success: true,
      message: "Partner profile updated successfully",
      partner: updatedPartner,
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        field: "slug",
        message: "This profile slug is already taken.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update partner profile",
    });
  }
};

export const getAllPublicPartner = async (req: Request, res: Response) => {
  try {
    const cachedPartner = await redis.get("public:partners");

    if (cachedPartner) {
      const partners = JSON.parse(cachedPartner);
      return res.status(200).json({
        success: true,
        partners,
        source: "redis",
      });
    }

    const partners = await User.find({
      role: "partner",
      "partnerProfile.slug": {
        $exists: true,
        $ne: "",
      },
    });

    await redis.set("public:partners", JSON.stringify(partners), "EX", 60 * 10);
    return res.status(200).json({
      success: true,
      partners,
      source: "mongodb",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch partners.S",
    });
  }
};


export const updatePartnerSales = async (req: Request, res: Response) => {
  try {
    const { partnerId, amount } = req.body;

    if (!partnerId || amount === undefined || amount === null) {
      return res.status(400).json({
        success: false,
        message: "Partner id and amount are required",
      });
    }

    const partnerAmount = Number(amount) * 0.95;

    const partner = await User.findOneAndUpdate(
      { _id: partnerId, role: "partner" },
      { $inc: { totalSales: 1, totalRevenue: partnerAmount } },
      { new: true },
    );

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Partner not found",
      });
    }

    partner.totalSales += 1
    partner.totalRevenue += partnerAmount
    await partner.save()

    await redis.del("public:partners");
    await redis.del(`partner:${partnerId}`);

    return res.status(200).json({
      success: true,
      message: "Partner updated",
      totalSales: partner.totalSales,
      totalRevenue: partner.totalRevenue,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update partner sales",
    });
  }
};

export const togglePartnerStatus = async (req: Request, res: Response) => {
  try {
    const {partnerId} = req.params

    if (!partnerId) {
      return res.status(401).json({
        success: false,
        message: "Partner ID is required"
      })
    }

    const partner = await User.findOne({
      _id: partnerId,
      role: "partner"
    })

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Partner not found"
      })
    }

    partner.isActive = !partner.isActive

    await partner.save()

    await redis.del("public:partners");
    await redis.del(`partner:${partnerId}`);

    return res.status(200).json({
      success: true,
      message: partner.isActive
      ? "Partner activated successfully"
      : "Partner deactivated successfully",
      partner: {
        _id: partner._id,
        name: partner.name,
        email: partner.email,
        isActive: partner.isActive
      }
    })
  } catch (error) {
    console.log("Toggle partner status error:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to update partner status"
    })
  }
}

export const resetRevenue = async (req: Request, res: Response) => {
  try {
    const {partnerId} = req.params

    if (!partnerId) {
      return res.status(401).json({
        success: false,
        message: "Partner ID is required"
      })
    }

    const partner = await User.findOne({
      _id: partnerId,
      role: "partner"
    })

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Partner not found"
      })
    }

    partner.totalRevenue = 0
    await partner.save()

    await redis.del("public:partners");
    await redis.del(`partner:${partnerId}`);

    return res.status(200).json({
      success: true,
      message: "Partner revenue reset successfully",
      partner: {
        _id: partner._id,
        totalRevenue: partner.totalRevenue
      }
    })
  } catch (error) {
    console.log("Reset partner revenue error: ", error)
    return res.status(500).json({
      success: false,
      message: "Failed to reset partner revenue"
    })
  }
}