import type { IUser } from "@/App"
import DashboardPanel from "@/components/partner/DashboardPanel"
import DeactivateNote from "@/components/partner/DeactivateNote"
import PartnerNav, { type PartnerTab } from "@/components/partner/PartnerNav"
import ProductPanel from "@/components/partner/ProductPanel"
import Profile from "@/components/partner/Profile"
import { getCurrentUser } from "@/hooks/userGetCurrentUser"
import type { AppDispatch, RootState } from "@/redux/store"
import { setPartner } from "@/redux/userSlice"
import api from "@/utils/axios"
import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "sonner"


function Partner() {
  const [activeTab, setActiveTab] = useState<PartnerTab>("dashboard")
  const [saving, setSaving] = useState(false)
  const dispatch = useDispatch<AppDispatch>()

  getCurrentUser()

  const { partner } = useSelector((state: RootState) => state.user)

  if (!partner) {
    return(
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    )
  }

  if (partner.isActive === false) {
     return <DeactivateNote />
  }

  const handleUpdate = async (data:IUser) => {
    try {
      setSaving(true)
      const response = await api.patch("/api/auth/partner/update",
        {
          name: data.name,
          newPartnerProfile: {
            slug: data.partnerProfile?.slug ?? "",

            bio: data.partnerProfile?.bio ?? "",

            website: data.partnerProfile?.website?? "",

            socialLinks: {
              youtube: data.partnerProfile?.socialLinks?.youtube ?? "",
              instagram: data.partnerProfile?.socialLinks?.instagram ?? "",
              linkedin: data.partnerProfile?.socialLinks?.linkedin ?? "",
              github: data.partnerProfile?.socialLinks?.github ?? "",
            },
          },

          newPaymentDetails: {
            method: data.paymentDetails?.method ?? "upi",
            upiId: data.paymentDetails?.upiId ?? "",
            accountHolderName: data?.paymentDetails?.accountHolderName ?? "",
            accountNumber: data?.paymentDetails?.accountNumber ?? "",
            ifscCode: data?.paymentDetails?.ifscCode ?? ""
          }
        }
      )

      if (response.data.success) {
        const updatedPartner = response.data.partner;
        dispatch(setPartner(updatedPartner))
        setActiveTab("dashboard")
      }
      setSaving(false)
      toast.success("Profile updated.")

    } catch (error: any) {
      console.error(
        "Update partner profile error:",
        error
      )

      setSaving(false)

      if (
        error?.response?.status === 409 &&
        error?.response?.data?.field === "slug"
      ) {
        toast.error(
          error.response.data.message ||
          "This profile slug is already taken."
        );
        return;
      }
      toast.error(
        error?.response?.data?.message || 
        "Failed to update partner profile."
      );
    }
  }
  return (
    <div className="min-h-screen bg-slate-50">
        <PartnerNav
         activeTab={activeTab}
         onTabChange={setActiveTab} />

         {activeTab === "dashboard" ? (
          <DashboardPanel />
         ) : activeTab === "profile" ? (
          <Profile
           partner={partner}
           onSave={handleUpdate}
           onCancel={()=>setActiveTab("dashboard")}
           saving={saving} />
         ) : (
          <ProductPanel />
         )}
    </div>
  )
}

export default Partner