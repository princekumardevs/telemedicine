"use client"

import { useState, useEffect, useContext, createContext, type ReactNode } from "react"
import { AuthService, type AuthState } from "@/lib/auth"

interface AuthContextType extends AuthState {
  login: (credentials: { email: string; password: string }) => Promise<void>
  loginWithOTP: (credentials: { phone: string; otp: string }) => Promise<void>
  register: (doctorData: any) => Promise<void>
  logout: () => void
  refreshDoctor: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    doctor: null,
    token: null,
    isLoading: true,
  })

  const authService = AuthService.getInstance()

  useEffect(() => {
    const initAuth = async () => {
      const token = authService.getToken()
      if (token) {
        const doctor = await authService.getCurrentDoctor()
        setAuthState({
          doctor,
          token,
          isLoading: false,
        })
      } else {
        setAuthState({
          doctor: null,
          token: null,
          isLoading: false,
        })
      }
    }

    initAuth()
  }, [])

  const login = async (credentials: { email: string; password: string }) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }))
    try {
      const { doctor, token } = await authService.login(credentials)
      setAuthState({
        doctor,
        token,
        isLoading: false,
      })
    } catch (error) {
      setAuthState((prev) => ({ ...prev, isLoading: false }))
      throw error
    }
  }

  const loginWithOTP = async (credentials: { phone: string; otp: string }) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }))
    try {
      const { doctor, token } = await authService.loginWithOTP(credentials)
      setAuthState({
        doctor,
        token,
        isLoading: false,
      })
    } catch (error) {
      setAuthState((prev) => ({ ...prev, isLoading: false }))
      throw error
    }
  }

  const register = async (doctorData: any) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }))
    try {
      const { doctor, token } = await authService.register(doctorData)
      setAuthState({
        doctor,
        token,
        isLoading: false,
      })
    } catch (error) {
      setAuthState((prev) => ({ ...prev, isLoading: false }))
      throw error
    }
  }

  const logout = () => {
    authService.logout()
    setAuthState({
      doctor: null,
      token: null,
      isLoading: false,
    })
  }

  const refreshDoctor = async () => {
    const doctor = await authService.getCurrentDoctor()
    setAuthState((prev) => ({ ...prev, doctor }))
  }

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        loginWithOTP,
        register,
        logout,
        refreshDoctor,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
