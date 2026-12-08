"use client"

import { Globe, Shield } from "lucide-react"
import { useLanguage, LANGUAGE_LABELS, type AppLanguage } from "@/components/language-context"

interface GovernmentHeaderProps {
  title?: string
  subtitle?: string
}

export function GovernmentHeader({ title, subtitle }: GovernmentHeaderProps) {
  const { language, setLanguage, t } = useLanguage()

  return (
    <header className="bg-white border-b-4 border-orange-500 shadow-sm">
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
