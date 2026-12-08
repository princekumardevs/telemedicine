export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001"

export function getIceServers(): RTCIceServer[] {
  const servers: RTCIceServer[] = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ]
  const turnUrl = process.env.NEXT_PUBLIC_TURN_URL
  if (turnUrl) {
    servers.push({
      urls: turnUrl,
      ...(process.env.NEXT_PUBLIC_TURN_USERNAME
        ? { username: process.env.NEXT_PUBLIC_TURN_USERNAME }
        : {}),
      ...(process.env.NEXT_PUBLIC_TURN_CREDENTIAL
        ? { credential: process.env.NEXT_PUBLIC_TURN_CREDENTIAL }
        : {}),
    })
  }
  return servers
}
