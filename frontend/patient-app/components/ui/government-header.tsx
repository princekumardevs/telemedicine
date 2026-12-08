"use client"

import { useState, useEffect, useCallback } from "react"
import { Bell, Globe, Shield } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLanguage, LANGUAGE_LABELS, type AppLanguage } from "@/components/language-context"
import { API_BASE_URL } from "@/lib/api"

interface GovernmentHeaderProps {
  title?: string
  subtitle?: string
}

interface NotificationItem {
  _id: string
  title: string
  message: string
  read: boolean
  link?: string
}

export function GovernmentHeader({ title, subtitle }: GovernmentHeaderProps) {
  const { language, setLanguage, t } = useLanguage()
  const router = useRouter()
  const [hasAuth, setHasAuth] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchNotifications = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null
    if (!token) return
    setHasAuth(true)
    try {
      const res = await fetch(`${API_BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
        setUnreadCount(data.unreadCount || 0)
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchNotifications()
    const timer = setInterval(fetchNotifications, 30000)
    return () => clearInterval(timer)
  }, [fetchNotifications])

  const markAllRead = async () => {
    const token = localStorage.getItem("authToken")
    if (!token) return
    await fetch(`${API_BASE_URL}/notifications/read-all`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {})
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const handleClickNotif = async (item: NotificationItem) => {
    const token = localStorage.getItem("authToken")
    if (token && !item.read) {
      await fetch(`${API_BASE_URL}/notifications/${item._id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
      setNotifications((prev) => prev.map((n) => (n._id === item._id ? { ...n, read: true } : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    }
    setNotifOpen(false)
    if (item.link) router.push(item.link)
  }

  return (
    <header className="bg-white border-b-4 border-orange-500 shadow-sm relative z-20">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-900 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-blue-900">{title || t("brandTitle")}</h1>
              <p className="text-sm text-gray-600">{subtitle || t("brandSubtitle")}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {hasAuth && (
              <div className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-2 rounded-md border border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-blue-200 rounded-lg shadow-lg overflow-hidden z-50">
                    <div className="flex items-center justify-between px-3 py-2 bg-blue-50 border-b">
                      <span className="text-xs font-semibold text-blue-900">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-xs text-orange-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-gray-500 text-center">No notifications yet.</p>
                      ) : (
                        notifications.slice(0, 8).map((item) => (
                          <button
                            key={item._id}
                            type="button"
                            onClick={() => handleClickNotif(item)}
                            className={`w-full text-left px-3 py-2.5 hover:bg-blue-50 ${
                              !item.read ? "bg-orange-50/50" : ""
                            }`}
                          >
                            <p className="text-xs font-semibold text-blue-900">{item.title}</p>
                            <p className="text-xs text-gray-600 mt-0.5">{item.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center space-x-1 border border-blue-200 rounded-md px-2 py-1 bg-blue-50">
              <Globe className="w-4 h-4 text-blue-900" />
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                className="bg-transparent text-xs font-medium text-blue-900 focus:outline-none cursor-pointer"
              >
                {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>
            <div className="hidden sm:flex items-center space-x-2">
              <div className="w-6 h-6 bg-orange-500 rounded-full" title="Saffron"></div>
              <div className="w-6 h-6 bg-white border-2 border-blue-900 rounded-full" title="White"></div>
              <div className="w-6 h-6 bg-green-600 rounded-full" title="Green"></div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
