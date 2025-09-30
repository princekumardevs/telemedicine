export interface Doctor {
  id: string
  email: string
  phone: string
  name: string
  license: string
  specialization: string
  qualifications: string
  bio?: string
  photo?: string
  isVerified: boolean
  role: "DOCTOR"
}

export interface AuthState {
  doctor: Doctor | null
  token: string | null
  isLoading: boolean
}

export class AuthService {
  private static instance: AuthService
  private token: string | null = null

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  constructor() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("doctor_token")
    }
  }

  async login(credentials: { email: string; password: string }): Promise<{ doctor: Doctor; token: string }> {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    })

    if (!response.ok) {
      throw new Error("Login failed")
    }

    const data = await response.json()
    this.setToken(data.token)
    return data
  }

  async loginWithOTP(credentials: { phone: string; otp: string }): Promise<{ doctor: Doctor; token: string }> {
    const response = await fetch("/api/auth/login-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    })

    if (!response.ok) {
      throw new Error("OTP login failed")
    }

    const data = await response.json()
    this.setToken(data.token)
    return data
  }

  async register(
    doctorData: Omit<Doctor, "id" | "isVerified" | "role"> & { password: string },
  ): Promise<{ doctor: Doctor; token: string }> {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(doctorData),
    })

    if (!response.ok) {
      throw new Error("Registration failed")
    }

    const data = await response.json()
    this.setToken(data.token)
    return data
  }

  async getCurrentDoctor(): Promise<Doctor | null> {
    if (!this.token) return null

    try {
      const response = await fetch("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      })

      if (!response.ok) {
        this.logout()
        return null
      }

      return await response.json()
    } catch (error) {
      this.logout()
      return null
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== "undefined") {
      localStorage.setItem("doctor_token", token)
    }
  }

  getToken(): string | null {
    return this.token
  }

  logout() {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("doctor_token")
    }
  }

  async makeAuthenticatedRequest(url: string, options: RequestInit = {}): Promise<Response> {
    const headers = {
      ...options.headers,
      Authorization: `Bearer ${this.token}`,
      "Content-Type": "application/json",
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (response.status === 401) {
      this.logout()
      window.location.href = "/login"
    }

    return response
  }
}
