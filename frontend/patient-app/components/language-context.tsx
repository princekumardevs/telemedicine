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
    brandTitle: "Sehat Sarthi",
    brandSubtitle: "Government of India",
    welcomeBack: "Welcome Back",
    signInSubtitle: "Sign in to access your healthcare dashboard",
    welcomePatient: "Welcome",
    dashboardSubtitle: "Your healthcare dashboard",
    quickActions: "Quick Actions",
    checkSymptoms: "Check Symptoms",
    checkSymptomsDesc: "Get doctor recommendations",
    findDoctors: "Find Doctors",
    findDoctorsDesc: "Search by speciality",
    medicalRecords: "Medical Records",
    medicalRecordsDesc: "View reports & prescriptions",
    findCsc: "Find CSC",
    findCscDesc: "Nearest service centers",
    upcomingAppointments: "Upcoming Appointments",
    scheduledConsultations: "Your scheduled consultations",
    noUpcoming: "No upcoming appointments",
    bookConsultation: "Book Consultation",
    logout: "Logout",
    sendOtp: "Send OTP",
    verifyOtp: "Verify OTP",
    enterPhone: "Enter Phone Number",
  },
  hi: {
    brandTitle: "सेहत सारथी",
    brandSubtitle: "भारत सरकार",
    welcomeBack: "पुनः स्वागत है",
    signInSubtitle: "अपने स्वास्थ्य डैशबोर्ड तक पहुँचने के लिए साइन इन करें",
    welcomePatient: "स्वागत है",
    dashboardSubtitle: "आपका स्वास्थ्य डैशबोर्ड",
    quickActions: "त्वरित कार्य",
    checkSymptoms: "लक्षण जांचें",
    checkSymptomsDesc: "डॉक्टर की सलाह प्राप्त करें",
    findDoctors: "डॉक्टर खोजें",
    findDoctorsDesc: "विशेषज्ञता के अनुसार खोजें",
    medicalRecords: "मेडिकल रिकॉर्ड",
    medicalRecordsDesc: "रिपोर्ट और ई-प्रिस्क्रिप्शन देखें",
    findCsc: "CSC केंद्र खोजें",
    findCscDesc: "निकटतम सेवा केंद्र",
    upcomingAppointments: "आगामी अपॉइंटमेंट",
    scheduledConsultations: "आपके निर्धारित परामर्श",
    noUpcoming: "कोई आगामी अपॉइंटमेंट नहीं",
    bookConsultation: "परामर्श बुक करें",
    logout: "लॉग आउट",
    sendOtp: "OTP भेजें",
    verifyOtp: "OTP सत्यापित करें",
    enterPhone: "फ़ोन नंबर दर्ज करें",
  },
  bn: {
    brandTitle: "সেহত সারথি",
    brandSubtitle: "ভারত সরকার",
    welcomeBack: "স্বাগতম",
    signInSubtitle: "আপনার স্বাস্থ্য ড্যাশবোর্ডে প্রবেশ করতে সাইন ইন করুন",
    welcomePatient: "স্বাগতম",
    dashboardSubtitle: "আপনার স্বাস্থ্য ড্যাশবোর্ড",
    quickActions: "দ্রুত পদক্ষেপ",
    checkSymptoms: "লক্ষণ পরীক্ষা করুন",
    checkSymptomsDesc: "ডাক্তারের পরামর্শ নিন",
    findDoctors: "ডাক্তার খুঁজুন",
    findDoctorsDesc: "বিশেষজ্ঞ অনুযায়ী খুঁজুন",
    medicalRecords: "মেডিকেল রেকর্ডস",
    medicalRecordsDesc: "রিপোর্ট এবং প্রেসক্রিপশন দেখুন",
    findCsc: "CSC খুঁজুন",
    findCscDesc: "নিকটতম সেবা কেন্দ্র",
    upcomingAppointments: "আসন্ন অ্যাপয়েন্টমেন্ট",
    scheduledConsultations: "আপনার নির্ধারিত পরামর্শ",
    noUpcoming: "কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই",
    bookConsultation: "পরামর্শ বুক করুন",
    logout: "লগ আউট",
    sendOtp: "OTP পাঠান",
    verifyOtp: "OTP যাচাই করুন",
    enterPhone: "ফোন নম্বর লিখুন",
  },
  ta: {
    brandTitle: "செஹத் சாரதி",
    brandSubtitle: "இந்திய அரசு",
    welcomeBack: "நல்வரவு",
    signInSubtitle: "உங்கள் சுகாதார டாஷ்போர்டை அணுக உள்நுழையவும்",
    welcomePatient: "நல்வரவு",
    dashboardSubtitle: "உங்கள் சுகாதார டாஷ்போர்டு",
    quickActions: "விரைவு செயல்கள்",
    checkSymptoms: "அறிகுறிகளைச் சரிபார்க்கவும்",
    checkSymptomsDesc: "மருத்துவர் பரிந்துரைகளைப் பெறுங்கள்",
    findDoctors: "மருத்துவர்களைக் கண்டறியவும்",
    findDoctorsDesc: "சிறப்புத் துறை வாரியாகத் தேடுங்கள்",
    medicalRecords: "மருத்துவ பதிவுகள்",
    medicalRecordsDesc: "அறிக்கைகள் & மருந்துச்சீட்டுகள்",
    findCsc: "CSC மையம் கண்டறியவும்",
    findCscDesc: "அருகிலுள்ள சேவை மையங்கள்",
    upcomingAppointments: "வரவிருக்கும் சந்திப்புகள்",
    scheduledConsultations: "உங்கள் திட்டமிட்ட ஆலோசனைகள்",
    noUpcoming: "வரவிருக்கும் சந்திப்புகள் இல்லை",
    bookConsultation: "ஆலோசனை முன்பதிவு செய்க",
    logout: "வெளியேறு",
    sendOtp: "OTP அனுப்பு",
    verifyOtp: "OTP சரிபார்",
    enterPhone: "தொலைபேசி எண்ணை உள்ளிடவும்",
  },
  te: {
    brandTitle: "సెహత్ సారథి",
    brandSubtitle: "భారత ప్రభుత్వం",
    welcomeBack: "తిరిగి స్వాగతం",
    signInSubtitle: "మీ ఆరోగ్య డాష్‌బోర్డ్‌ను యాక్సెస్ చేయడానికి సైన్ ఇన్ చేయండి",
    welcomePatient: "స్వాగతం",
    dashboardSubtitle: "మీ ఆరోగ్య డాష్‌బోర్డ్",
    quickActions: "త్వరిత చర్యలు",
    checkSymptoms: "లక్షణాలను తనిఖీ చేయండి",
    checkSymptomsDesc: "వైద్యుల సిఫార్సులను పొందండి",
    findDoctors: "వైద్యులను కనుగొనండి",
    findDoctorsDesc: "స్పెషాలిటీ ద్వారా శోధించండి",
    medicalRecords: "వైద్య రికార్డులు",
    medicalRecordsDesc: "నివేదికలు & ప్రిస్క్రిప్షన్‌లు",
    findCsc: "CSC కనుగొనండి",
    findCscDesc: "సమీప సేవా కేంద్రాలు",
    upcomingAppointments: "రాబోయే అపాయింట్‌మెంట్లు",
    scheduledConsultations: "మీ షెడ్యూల్ చేసిన సంప్రదింపులు",
    noUpcoming: "రాబోయే అపాయింట్‌మెంట్లు లేవు",
    bookConsultation: "సంప్రదింపు బుక్ చేయండి",
    logout: "లాగౌట్",
    sendOtp: "OTP పంపండి",
    verifyOtp: "OTP ధృవీకరించండి",
    enterPhone: "ఫోన్ నంబర్ నమోదు చేయండి",
  },
  mr: {
    brandTitle: "सेहत सारथी",
    brandSubtitle: "भारत सरकार",
    welcomeBack: "पुन्हा स्वागत आहे",
    signInSubtitle: "तुमच्या आरोग्य डॅशबोर्डवर प्रवेश करण्यासाठी साइन इन करा",
    welcomePatient: "स्वागत आहे",
    dashboardSubtitle: "तुमचा आरोग्य डॅशबोर्ड",
    quickActions: "त्वरित कृती",
    checkSymptoms: "लक्षणे तपासा",
    checkSymptomsDesc: "डॉक्टरांची शिफारस मिळवा",
    findDoctors: "डॉक्टर शोधा",
    findDoctorsDesc: "विशेषतेनुसार शोधा",
    medicalRecords: "वैद्यकीय नोंदी",
    medicalRecordsDesc: "अहवाल आणि प्रिस्क्रिप्शन पहा",
    findCsc: "CSC केंद्र शोधा",
    findCscDesc: "जवळचे सेवा केंद्र",
    upcomingAppointments: "आगामी भेटी",
    scheduledConsultations: "तुमचे नियोजित सल्लामसलत",
    noUpcoming: "कोणत्याही आगामी भेटी नाहीत",
    bookConsultation: "सल्लामसलत बुक करा",
    logout: "लॉग आउट",
    sendOtp: "OTP पाठवा",
    verifyOtp: "OTP पडताळा",
    enterPhone: "फोन नंबर टाका",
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
