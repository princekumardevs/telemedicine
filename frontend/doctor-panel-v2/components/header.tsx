"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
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
import { useAuth } from "@/components/auth-context"
import { useLanguage, LANGUAGE_LABELS, type AppLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"

interface NotificationItem {
  _id: string
  title: string
  message: string
  read: boolean
  link?: string
  createdAt: string
}

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const pathname = usePathname()
  const router = useRouter()
  const { doctor, token, logout } = useAuth()
  const { language, setLanguage, t } = useLanguage()

  const fetchNotifications = useCallback(async () => {
    if (!token) return
    try {
      const res = await fetch(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
        setUnreadCount(data.unreadCount || 0)
      }
    } catch {
      // ignore transient network error
    }
  }, [token])

  useEffect(() => {
    if (!doctor || !token) return
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [doctor, token, fetchNotifications])

  const markRead = async (item: NotificationItem) => {
    if (token && !item.read) {
      await fetch(`${API_URL}/notifications/${item._id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
      setNotifications((prev) => prev.map((n) => (n._id === item._id ? { ...n, read: true } : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    }
    if (item.link) router.push(item.link)
  }

  const markAllRead = async () => {
    if (!token) return
    await fetch(`${API_URL}/notifications/read-all`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {})
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const navigation = [
    { name: t("navDashboard"), href: "/dashboard" },
    { name: t("navQueue"), href: "/queue" },
    { name: t("navAppointments"), href: "/appointments" },
    { name: t("navPrescriptions"), href: "/prescriptions" },
    { name: t("navNotes"), href: "/notes" },
    { name: t("navProfile"), href: "/profile" },
    { name: t("navAvailability"), href: "/availability" },
  ]

  const isActive = (href: string) => pathname === href

  const handleSignOut = () => {
    logout()
    router.push("/login")
  }

  return (
    <header className="bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href={doctor ? "/dashboard" : "/"} className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">{"🩺"}</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-primary">{t("brandTitle")}</h1>
              <p className="text-xs text-muted-foreground">{t("brandSubtitle")}</p>
            </div>
          </Link>

          <nav className="hidden md:flex space-x-1">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button variant={isActive(item.href) ? "default" : "ghost"} className="text-sm font-medium">
                  {item.name}
                </Button>
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="hidden sm:flex">
                  <Globe className="h-4 w-4 mr-1" />
                  {language.toUpperCase()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((code) => (
                  <DropdownMenuItem key={code} onClick={() => setLanguage(code)}>
                    {LANGUAGE_LABELS[code]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {doctor && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="relative">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                        {unreadCount}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
                  <div className="flex items-center justify-between px-3 py-2 border-b">
                    <span className="text-sm font-semibold">{"Notifications"}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs text-primary hover:underline"
                      >
                        {"Mark all read"}
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-4 text-xs text-muted-foreground text-center">
                      {"No notifications yet."}
                    </div>
                  ) : (
                    notifications.slice(0, 10).map((item) => (
                      <DropdownMenuItem
                        key={item._id}
                        onClick={() => markRead(item)}
                        className={`flex flex-col items-start gap-1 py-2.5 cursor-pointer ${
                          !item.read ? "bg-blue-50/60" : ""
                        }`}
                      >
                        <span className="text-xs font-semibold">{item.title}</span>
                        <span className="text-xs text-muted-foreground">{item.message}</span>
                      </DropdownMenuItem>
                    ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {doctor && (
              <Badge variant="outline" className="hidden sm:inline-flex capitalize">
                {doctor.status || "offline"}
              </Badge>
            )}

            {doctor ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                      <User className="h-4 w-4" />
                    </div>
                    <span className="hidden sm:block text-sm font-medium">
                      {doctor.name ? (doctor.name.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name}`) : "Doctor"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => router.push("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    {t("navProfile")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/availability")}>
                    <Settings className="mr-2 h-4 w-4" />
                    {t("navAvailability")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("signOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login">
                <Button size="sm">{t("doctorLogin")}</Button>
              </Link>
            )}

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

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <nav className="flex flex-col space-y-2">
              {navigation.map((item) => (
                <Link key={item.href} href={item.href}>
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
