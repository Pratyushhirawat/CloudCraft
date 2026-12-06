import { Button } from "@/components/ui/button"
import logo from "../assets/logo.png"
import { useState } from "react"

function Home() {
    const [openMenu, setOpenMenu] = useState(false)
  return (
    <div className="min-h-screen w-full bg-white text-slate-900">
        <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                <div className="flex items-center gap-2">
        <img src={logo} alt="logo" className="h-6 w-6 rounded-sm object-contain"  />

        <span className="text-lg font-semibold tracking-tight">CloudCraft AI</span>
                </div>

                <div className="hidden items-center gap-3 md:flex">
                    <Button className="bg-indigo-500 hover:bg-indigo-600">
                        Sign in

                    </Button>
                </div>

            </div>

        </header>
        
    </div>
  )
}

export default Home