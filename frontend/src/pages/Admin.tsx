import { Button } from "@/components/ui/button"
import logo from "../assets/logo.png"
import { useState } from "react"
import { LayoutDashboard, Wallet } from "lucide-react"
import AdminDashboard from "@/components/admin/AdminDashboard"
import PaytoPartner from "@/components/admin/PaytoPartner"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "@/redux/store"
import type { IUser } from "@/App"
import { toast } from "sonner"
import api from "@/utils/axios"
import { setAllPublicPartner } from "@/redux/publicSlice"

function Admin() {
  const [activeBtn, setActiveBtn] = useState<"dashboard" | "payments">("dashboard")

  const { allPublicPartners, allPublicProduct } = useSelector(
      (state: RootState) => state.public,
    );

    const dispatch = useDispatch<AppDispatch>()
  
    const {admin} = useSelector((state:RootState) => state.user)

    const handleToggleStatus = async (partner:IUser) => {
      try {
        const response = await api.get(`/api/auth/partner/${partner._id}/status`)
        if (response.data.success) {
          toast.success(response.data.message)

          const updatedPartner = response.data.partner

          dispatch(setAllPublicPartner(allPublicPartners.map((item) => item._id === updatedPartner._id ? {...item, isActive: updatedPartner.isActive} : item )))
        }
      } catch (error) {
        console.log(error)
        toast.error("Failed to update partner status")
      }
    }

    const payToPartner = async (partner:IUser) => {
      try {
        if (!partner._id) {
          toast.error("Partner ID not found");
          return;
        }

        const response = await api.post("/api/order/pay", {
          partnerId: partner._id,
          partnerName: partner.name,
          partnerEmail: partner.email,
          amount: partner.totalRevenue
        })

        if (response.data.success) {
          const resetRevenue = await api.get(`/api/auth/partner/${partner._id}/reset-revenue`)

          if (resetRevenue.data.success) {
            const updatedPartner = resetRevenue.data.partner

          dispatch(setAllPublicPartner(allPublicPartners.map((item) => item._id === updatedPartner._id ? {...item, totalRevenue: updatedPartner.totalRevenue} : item )))
          }
        }

        toast.success("Partner payment completed successfully")
      } catch (error) {
        console.log(error)
        toast.error("Failed to process partner revenue")
      }
    }
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mt-2 flex items-center flex-wrap gap-1 justify-between h-19 sm:h-15">
            <div className="flex items-center gap-2">
              <img src={logo} alt="logo" className="h-6 w-6 rounded-sm object-contain" />
              <span className="text-lg font-semibold tracking-tight">Admin Panel</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              <Button size="sm" variant={activeBtn === "dashboard" ? "default" : "ghost"} onClick={()=>setActiveBtn("dashboard")}>
                <LayoutDashboard className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <Button size="sm" variant={activeBtn === "payments" ? "default" : "ghost"} onClick={()=>setActiveBtn("payments")}>
                <Wallet className="h-4 w-4 mr-2" />
                Pay to Partner
              </Button>
            </div>
          </div>
        </div>
      </div>

      {
        activeBtn === 'dashboard'
        ? (<AdminDashboard
          partners={allPublicPartners}
          products={allPublicProduct}
          admin={admin}
          onTogglePartner={handleToggleStatus} />)
        : (<PaytoPartner
          partners={allPublicPartners}
          onPaymnetSuccess={payToPartner} />)
      }
    </div>
  )
}

export default Admin