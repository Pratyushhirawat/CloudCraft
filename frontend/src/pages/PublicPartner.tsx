import { getAllPublicData } from "@/hooks/useGetAllPublicData"
import type { RootState } from "@/redux/store"
import { useSelector } from "react-redux"
import { useParams } from "react-router-dom"

function PublicPartner() {

    const {slug} = useParams<{slug: string}>()
    getAllPublicData()

    const {allPublicPartners, allPublicProduct} = useSelector((state: RootState) => state.public)

    const partner = allPublicPartners.find((p) => p.partnerProfile.slug === slug && p.isActive === true)

    const products = partner ? allPublicProduct.filter((product) =>product.partnerId === partner._id) : []
  return (
    <div>PublicPartner</div>
  )
}

export default PublicPartner