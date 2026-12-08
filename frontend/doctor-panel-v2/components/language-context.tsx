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
    queueTitle: "Patient Queue",
    queueSubtitle: "Manage waiting patients and admit them to video consultations",
    appointmentsTitle: "Appointments",
    appointmentsSubtitle: "View and manage your scheduled patient consultations",
    availabilityTitle: "Availability Management",
    availabilitySubtitle: "Set your live consultation status and weekly hours",
    profileTitle: "Doctor Profile",
    profileSubtitle: "Manage your professional information",
    prescriptionsTitle: "E-Prescription System",
    prescriptionsSubtitle: "Create, issue, and manage digital prescriptions",
    notesTitle: "Clinical Notes",
    notesSubtitle: "Document patient observations, diagnoses, and treatment plans",
    refresh: "Refresh",
    saveChanges: "Save Changes",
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
    queueTitle: "रोगी कतार",
    queueSubtitle: "प्रतीक्षारत रोगियों का प्रबंधन करें और वीडियो परामर्श शुरू करें",
    appointmentsTitle: "अपॉइंटमेंट्स",
    appointmentsSubtitle: "अपने निर्धारित रोगी परामर्श देखें और प्रबंधित करें",
    availabilityTitle: "उपलब्धता प्रबंधन",
    availabilitySubtitle: "अपनी लाइव परामर्श स्थिति और साप्ताहिक समय निर्धारित करें",
    profileTitle: "डॉक्टर प्रोफ़ाइल",
    profileSubtitle: "अपनी पेशेवर जानकारी प्रबंधित करें",
    prescriptionsTitle: "ई-प्रिस्क्रिप्शन प्रणाली",
    prescriptionsSubtitle: "डिजिटल प्रिस्क्रिप्शन बनाएं, जारी करें और प्रबंधित करें",
    notesTitle: "क्लिनिकल नोट्स",
    notesSubtitle: "रोगी अवलोकन, निदान और उपचार योजना दर्ज करें",
    refresh: "रिफ्रेश",
    saveChanges: "परिवर्तन सहेजें",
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
    queueTitle: "রোগীর কিউ",
    queueSubtitle: "অপেক্ষমান রোগীদের পরিচালনা করুন এবং ভিডিও পরামর্শ শুরু করুন",
    appointmentsTitle: "অ্যাপয়েন্টমেন্ট",
    appointmentsSubtitle: "আপনার নির্ধারিত পরামর্শগুলি দেখুন এবং পরিচালনা করুন",
    availabilityTitle: "উপলভ্যতা পরিচালনা",
    availabilitySubtitle: "আপনার লাইভ স্ট্যাটাস এবং সাপ্তাহিক সময় নির্ধারণ করুন",
    profileTitle: "ডাক্তার প্রোফাইল",
    profileSubtitle: "আপনার পেশাদার তথ্য পরিচালনা করুন",
    prescriptionsTitle: "ই-প্রেসক্রিপশন সিস্টেম",
    prescriptionsSubtitle: "ডিজিটাল প্রেসক্রিপশন তৈরি ও পরিচালনা করুন",
    notesTitle: "ক্লিনিকাল নোটস",
    notesSubtitle: "রোগীর পর্যবেক্ষণ এবং চিকিৎসা পরিকল্পনা সংরক্ষণ করুন",
    refresh: "রিফ্রেশ",
    saveChanges: "পরিবর্তন সংরক্ষণ করুন",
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
    queueTitle: "நோயாளி வரிசை",
    queueSubtitle: "காத்திருக்கும் நோயாளிகளை நிர்வகித்து வீடியோ ஆலோசனையைத் தொடங்கவும்",
    appointmentsTitle: "சந்திப்புகள்",
    appointmentsSubtitle: "உங்கள் திட்டமிட்ட ஆலோசனைகளைப் பார்க்கவும் நிர்வகிக்கவும்",
    availabilityTitle: "கிடைக்கும் நேர மேலாண்மை",
    availabilitySubtitle: "உங்கள் நேரடி நிலையும் வாராந்திர நேரத்தையும் அமைக்கவும்",
    profileTitle: "மருத்துவர் சுயவிவரம்",
    profileSubtitle: "உங்கள் தொழில்முறை தகவல்களை நிர்வகிக்கவும்",
    prescriptionsTitle: "மின்-மருந்துச்சீட்டு அமைப்பு",
    prescriptionsSubtitle: "டிஜிட்டல் மருந்துச்சீட்டுகளை உருவாக்கி வழங்கவும்",
    notesTitle: "மருத்துவக் குறிப்புகள்",
    notesSubtitle: "நோயாளி கவனிப்புகள் மற்றும் சிகிச்சைத் திட்டங்களைப் பதிவு செய்யவும்",
    refresh: "புதுப்பி",
    saveChanges: "மாற்றங்களைச் சேமி",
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
    queueTitle: "రోగుల క్యూ",
    queueSubtitle: "వేచి ఉన్న రోగులను నిర్వహించి వీడియో సంప్రదింపు ప్రారంభించండి",
    appointmentsTitle: "అపాయింట్‌మెంట్లు",
    appointmentsSubtitle: "మీ షెడ్యూల్ చేసిన సంప్రదింపులను చూడండి",
    availabilityTitle: "లభ్యత నిర్వహణ",
    availabilitySubtitle: "మీ లైవ్ స్థితి మరియు వారపు సమయాలను సెట్ చేయండి",
    profileTitle: "డాక్టర్ ప్రొఫైల్",
    profileSubtitle: "మీ వృత్తిపరమైన వివరాలను నిర్వహించండి",
    prescriptionsTitle: "ఇ-ప్రిస్క్రిప్షన్ సిస్టమ్",
    prescriptionsSubtitle: "డిజిటల్ ప్రిస్క్రిప్షన్‌లను రూపొందించండి మరియు జారీ చేయండి",
    notesTitle: "క్లినికల్ నోట్స్",
    notesSubtitle: "రోగి పరిశీలనలు మరియు చికిత్స ప్రణాళికలను నమోదు చేయండి",
    refresh: "రిఫ్రెష్",
    saveChanges: "మార్పులను సేవ్ చేయండి",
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
    queueTitle: "रुग्ण रांग",
    queueSubtitle: "प्रतीक्षेतील रुग्णांचे व्यवस्थापन करा आणि व्हिडिओ सल्लामसलत सुरू करा",
    appointmentsTitle: "भेटी",
    appointmentsSubtitle: "तुमच्या नियोजित सल्लामसलत पहा आणि व्यवस्थापित करा",
    availabilityTitle: "उपलब्धता व्यवस्थापन",
    availabilitySubtitle: "तुमची थेट स्थिती आणि साप्ताहिक वेळापत्रक सेट करा",
    profileTitle: "डॉक्टर प्रोफाइल",
    profileSubtitle: "तुमची व्यावसायिक माहिती व्यवस्थापित करा",
    prescriptionsTitle: "ई-प्रिस्क्रिप्शन प्रणाली",
    prescriptionsSubtitle: "डिजिटल प्रिस्क्रिप्शन तयार करा आणि जारी करा",
    notesTitle: "क्लिनिकल नोंदी",
    notesSubtitle: "रुग्णाचे निरीक्षण आणि उपचार योजना जतन करा",
    refresh: "रिफ्रेश",
    saveChanges: "बदल जतन करा",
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
