"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, Menu, X, Globe, LogOut, User, Settings } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
// import { useAuth } from "@/hooks/use-auth" // uncomment and use your real auth logic

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  // TODO: Replace this with your real auth/user context
  // const { doctor } = useAuth()
  // For demo, try to read from localStorage:
  const doctor = typeof window !== "undefined"
  ? (() => {
      const item = localStorage.getItem("doctorProfile")
      if (!item || item === "undefined") return null
      try {
        return JSON.parse(item)
      } catch {
        return null
      }
    })()
  : null

  const navigation = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Queue", href: "/queue" },
    { name: "Appointments", href: "/appointments" },
    { name: "Prescriptions", href: "/prescriptions" },
    { name: "Notes", href: "/notes" },
    { name: "Profile", href: "/profile" },
    { name: "Availability", href: "/availability" },
  ]

  const isActive = (href: string) => pathname === href

  return (
    <header className="bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Government Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">{"🩺"}</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-primary">{"Sehat Sarathi"}</h1>
                <p className="text-xs text-muted-foreground">{"Government of India"}</p>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href}>
                <Button variant={isActive(item.href) ? "default" : "ghost"} className="text-sm font-medium">
                  {item.name}
                </Button>
              </Link>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center space-x-3">
            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="hidden sm:flex">
                  <Globe className="h-4 w-4 mr-1" />
                  {"EN"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>{"English"}</DropdownMenuItem>
                <DropdownMenuItem>{"हिंदी"}</DropdownMenuItem>
                <DropdownMenuItem>{"বাংলা"}</DropdownMenuItem>
                <DropdownMenuItem>{"தமிழ்"}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Notifications (show only if logged in) */}
            {doctor && (
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-4 w-4" />
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                  {"3"}
                </Badge>
              </Button>
            )}

            {/* User Menu (only if logged in) */}
            {doctor && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                      <User className="h-4 w-4" />
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {doctor?.name ? `Dr. ${doctor.name}` : "Doctor"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    {"Profile"}
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    {"Settings"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    {"Sign Out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <nav className="flex flex-col space-y-2">
              {navigation.map((item) => (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive(item.href) ? "default" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}