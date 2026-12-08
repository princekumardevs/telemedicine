"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

export type AppLanguage = "en" | "hi" | "bn" | "ta" | "te" | "mr"

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: "English",
  hi: "हिंदी",
  bn: "বাংলা",
  ta: "தமிழ்",
  te: "తెలుగు",
  mr: "मराठी",
}

const translations: Record<AppLanguage, Record<string, string>> = {
  en: {
    brandTitle: "Sehat Sarathi",
    brandSubtitle: "Government of India",
    navDashboard: "Dashboard",
    navQueue: "Queue",
    navAppointments: "Appointments",
    navPrescriptions: "Prescriptions",
    navNotes: "Notes",
    navProfile: "Profile",
    navAvailability: "Availability",
    welcome: "Welcome",
    quickActions: "Quick Actions",
    currentQueue: "Current Patient Queue",
    recentActivity: "Recent Activity",
    doctorLogin: "Doctor Login",
    signOut: "Sign Out",
  },
  hi: {
    brandTitle: "सेहत सारथी",
    brandSubtitle: "भारत सरकार",
    navDashboard: "डैशबोर्ड",
    navQueue: "कतार",
    navAppointments: "अपॉइंटमेंट्स",
    navPrescriptions: "ई-प्रिस्क्रिप्शन",
    navNotes: "क्लिनिकल नोट्स",
    navProfile: "प्रोफ़ाइल",
    navAvailability: "उपलब्धता",
    welcome: "स्वागत है",
    quickActions: "त्वरित कार्य",
    currentQueue: "वर्तमान रोगी कतार",
    recentActivity: "हाल की गतिविधि",
    doctorLogin: "डॉक्टर लॉगिन",
    signOut: "लॉग आउट",
  },
  bn: {
    brandTitle: "সেহত সারথি",
    brandSubtitle: "ভারত সরকার",
    navDashboard: "ড্যাশবোর্ড",
    navQueue: "কিউ",
    navAppointments: "অ্যাপয়েন্টমেন্ট",
    navPrescriptions: "প্রেসক্রিপশন",
    navNotes: "নোটস",
    navProfile: "প্রোফাইল",
    navAvailability: "উপলভ্যতা",
    welcome: "স্বাগতম",
    quickActions: "দ্রুত পদক্ষেপ",
    currentQueue: "বর্তমান রোগীর কিউ",
    recentActivity: "সাম্প্রতিক কার্যক্রম",
    doctorLogin: "ডাক্তার লগইন",
    signOut: "লগ আউট",
  },
  ta: {
    brandTitle: "செஹத் சாரதி",
    brandSubtitle: "இந்திய அரசு",
    navDashboard: "டாஷ்போர்டு",
    navQueue: "வரிசை",
    navAppointments: "சந்திப்புகள்",
    navPrescriptions: "மருந்துச்சீட்டு",
    navNotes: "குறிப்புகள்",
    navProfile: "சுயவிவரம்",
    navAvailability: "கிடைக்கும் நேரம்",
    welcome: "நல்வரவு",
    quickActions: "விரைவு செயல்கள்",
    currentQueue: "தற்போதைய நோயாளி வரிசை",
    recentActivity: "சமீபத்திய செயல்பாடு",
    doctorLogin: "மருத்துவர் உள்நுழைவு",
    signOut: "வெளியேறு",
  },
  te: {
    brandTitle: "సెహత్ సారథి",
    brandSubtitle: "భారత ప్రభుత్వం",
    navDashboard: "డాష్‌బోర్డ్",
    navQueue: "క్యూ",
    navAppointments: "అపాయింట్‌మెంట్లు",
    navPrescriptions: "ప్రిస్క్రిప్షన్లు",
    navNotes: "నోట్స్",
    navProfile: "ప్రొఫైల్",
    navAvailability: "లభ్యత",
    welcome: "స్వాగతం",
    quickActions: "త్వరిత చర్యలు",
    currentQueue: "ప్రస్తుత రోగుల క్యూ",
    recentActivity: "ఇటీవలి కార్యాచరణ",
    doctorLogin: "డాక్టర్ లాగిన్",
    signOut: "లాగౌట్",
  },
  mr: {
    brandTitle: "सेहत सारथी",
    brandSubtitle: "भारत सरकार",
    navDashboard: "डॅशबोर्ड",
    navQueue: "रांग",
    navAppointments: "भेटी",
    navPrescriptions: "प्रिस्क्रिप्शन",
    navNotes: "नोंदी",
    navProfile: "प्रोफाइल",
    navAvailability: "उपलब्धता",
    welcome: "स्वागत आहे",
    quickActions: "त्वरित कृती",
    currentQueue: "सध्याची रुग्ण रांग",
    recentActivity: "अलीकडील क्रियाकलाप",
    doctorLogin: "डॉक्टर लॉगिन",
    signOut: "लॉग आउट",
  },
}

interface LanguageContextType {
  language: AppLanguage
  setLanguage: (lang: AppLanguage) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key) => translations.en[key] || key,
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en")

  useEffect(() => {
    const saved = localStorage.getItem("appLanguage") as AppLanguage | null
    if (saved && saved in translations) {
      setLanguageState(saved)
    }
  }, [])

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang)
    localStorage.setItem("appLanguage", lang)
  }

  const t = (key: string) => translations[language]?.[key] || translations.en[key] || key

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
