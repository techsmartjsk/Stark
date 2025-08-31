"use client"

import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import Image from "next/image";
import { useRouter } from "next/navigation"
import logo from "@/assets/logo.svg"

export function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.clear()
    router.replace("/login")
  }

  return (
    <nav className="border-b bg-background">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold">
              <Image src={logo} alt="Logo" />
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-transparent"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
