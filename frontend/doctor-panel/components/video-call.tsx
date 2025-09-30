"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Video, VideoOff, Mic, MicOff, PhoneOff, Maximize, Minimize, Volume2, VolumeX } from "lucide-react"
import { WebRTCService } from "@/lib/webrtc"
import { cn } from "@/lib/utils"

interface VideoCallProps {
  patientName: string
  patientPhoto?: string
  appointmentId: string
  onCallEnd: () => void
  onCallStart?: () => void
}

export function VideoCall({ patientName, patientPhoto, appointmentId, onCallEnd, onCallStart }: VideoCallProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const webrtcServiceRef = useRef<WebRTCService | null>(null)

  const [callState, setCallState] = useState<"idle" | "connecting" | "connected" | "ended">("idle")
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isRemoteAudioEnabled, setIsRemoteAudioEnabled] = useState(true)
  const [callDuration, setCallDuration] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [connectionState, setConnectionState] = useState<RTCPeerConnectionState>("new")

  useEffect(() => {
    const interval = setInterval(() => {
      if (callState === "connected") {
        setCallDuration((prev) => prev + 1)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [callState])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const startCall = async () => {
    try {
      setCallState("connecting")
      webrtcServiceRef.current = new WebRTCService()

      const localStream = await webrtcServiceRef.current.startLocalStream({
        video: isVideoEnabled,
        audio: isAudioEnabled,
      })

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream
      }

      webrtcServiceRef.current.onRemoteStream((remoteStream) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream
        }
      })

      webrtcServiceRef.current.onConnectionStateChange((state) => {
        setConnectionState(state)
        if (state === "connected") {
          setCallState("connected")
          onCallStart?.()
        } else if (state === "disconnected" || state === "failed") {
          setCallState("ended")
        }
      })

      // Simulate connection for demo
      setTimeout(() => {
        setCallState("connected")
        onCallStart?.()
      }, 2000)
    } catch (error) {
      console.error("Failed to start call:", error)
      setCallState("idle")
    }
  }

  const endCall = () => {
    if (webrtcServiceRef.current) {
      webrtcServiceRef.current.cleanup()
    }
    setCallState("ended")
    setCallDuration(0)
    onCallEnd()
  }

  const toggleVideo = () => {
    const newState = !isVideoEnabled
    setIsVideoEnabled(newState)
    if (webrtcServiceRef.current) {
      webrtcServiceRef.current.toggleVideo(newState)
    }
  }

  const toggleAudio = () => {
    const newState = !isAudioEnabled
    setIsAudioEnabled(newState)
    if (webrtcServiceRef.current) {
      webrtcServiceRef.current.toggleAudio(newState)
    }
  }

  const toggleRemoteAudio = () => {
    setIsRemoteAudioEnabled(!isRemoteAudioEnabled)
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  if (callState === "idle") {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6 text-center">
          <Avatar className="h-20 w-20 mx-auto mb-4">
            <AvatarImage src={patientPhoto || "/placeholder.svg"} />
            <AvatarFallback className="text-lg">
              {patientName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h3 className="text-lg font-semibold mb-2">{patientName}</h3>
          <p className="text-muted-foreground mb-6">Ready to start consultation</p>
          <Button onClick={startCall} className="w-full">
            <Video className="mr-2 h-4 w-4" />
            Start Video Call
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("relative bg-black rounded-lg overflow-hidden", isFullscreen ? "fixed inset-0 z-50" : "h-96")}>
      {/* Remote video (main view) */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        muted={!isRemoteAudioEnabled}
        className="w-full h-full object-cover"
      />

      {/* Local video (picture-in-picture) */}
      <div className="absolute top-4 right-4 w-32 h-24 bg-gray-900 rounded-lg overflow-hidden border-2 border-white">
        <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        {!isVideoEnabled && (
          <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            <VideoOff className="h-6 w-6 text-white" />
          </div>
        )}
      </div>

      {/* Call status */}
      <div className="absolute top-4 left-4 flex items-center space-x-2">
        <Badge variant="secondary" className="bg-black/50 text-white">
          {callState === "connecting" ? "Connecting..." : `${formatDuration(callDuration)}`}
        </Badge>
        <Badge
          variant={connectionState === "connected" ? "default" : "secondary"}
          className={cn("bg-black/50", connectionState === "connected" ? "text-green-400" : "text-yellow-400")}
        >
          {connectionState}
        </Badge>
      </div>

      {/* Patient info */}
      <div className="absolute bottom-20 left-4 text-white">
        <h3 className="font-semibold">{patientName}</h3>
        <p className="text-sm opacity-75">Video Consultation</p>
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
        <Button
          variant={isAudioEnabled ? "secondary" : "destructive"}
          size="sm"
          onClick={toggleAudio}
          className="rounded-full w-12 h-12"
        >
          {isAudioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
        </Button>

        <Button
          variant={isVideoEnabled ? "secondary" : "destructive"}
          size="sm"
          onClick={toggleVideo}
          className="rounded-full w-12 h-12"
        >
          {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
        </Button>

        <Button variant="destructive" size="sm" onClick={endCall} className="rounded-full w-12 h-12">
          <PhoneOff className="h-4 w-4" />
        </Button>

        <Button variant="secondary" size="sm" onClick={toggleRemoteAudio} className="rounded-full w-12 h-12">
          {isRemoteAudioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </Button>

        <Button variant="secondary" size="sm" onClick={toggleFullscreen} className="rounded-full w-12 h-12">
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
