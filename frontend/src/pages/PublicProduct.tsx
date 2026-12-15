import { getAllPublicData } from "@/hooks/useGetAllPublicData"

function PublicProduct() {
    getAllPublicData()
  return (
    <div>PublicProduct</div>
  )
}

export default PublicProduct