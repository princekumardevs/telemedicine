"use client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Video, VideoOff, Mic, MicOff, PhoneOff, ScreenShare, ScreenShareOff, Settings } from "lucide-react"

interface VideoControlsProps {
  isVideoOn: boolean
  isAudioOn: boolean
  isScreenSharing: boolean
  onToggleVideo: () => void
  onToggleAudio: () => void
  onToggleScreenShare: () => void
  onEndCall: () => void
  callDuration: number
}

export function VideoControls({
  isVideoOn,
  isAudioOn,
  isScreenSharing,
  onToggleVideo,
  onToggleAudio,
  onToggleScreenShare,
  onEndCall,
  callDuration,
}: VideoControlsProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
      <div className="flex items-center space-x-4 bg-black/70 px-6 py-3 rounded-full backdrop-blur-sm">
        {/* Call Duration */}
        <Badge variant="secondary" className="font-mono">
          {formatDuration(callDuration)}
        </Badge>

        {/* Audio Control */}
        <Button
          variant={isAudioOn ? "secondary" : "destructive"}
          size="sm"
          onClick={onToggleAudio}
          className="rounded-full w-12 h-12"
          title={isAudioOn ? "Mute microphone" : "Unmute microphone"}
        >
          {isAudioOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
        </Button>

        {/* Video Control */}
        <Button
          variant={isVideoOn ? "secondary" : "destructive"}
          size="sm"
          onClick={onToggleVideo}
          className="rounded-full w-12 h-12"
          title={isVideoOn ? "Turn off camera" : "Turn on camera"}
        >
          {isVideoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
        </Button>

        {/* Screen Share Control */}
        <Button
          variant={isScreenSharing ? "default" : "secondary"}
          size="sm"
          onClick={onToggleScreenShare}
          className="rounded-full w-12 h-12"
          title={isScreenSharing ? "Stop screen sharing" : "Start screen sharing"}
        >
          {isScreenSharing ? <ScreenShareOff className="h-5 w-5" /> : <ScreenShare className="h-5 w-5" />}
        </Button>

        {/* Settings */}
        <Button variant="secondary" size="sm" className="rounded-full w-12 h-12" title="Settings">
          <Settings className="h-5 w-5" />
        </Button>

        {/* End Call */}
        <Button variant="destructive" size="sm" onClick={onEndCall} className="rounded-full w-12 h-12" title="End call">
          <PhoneOff className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}
