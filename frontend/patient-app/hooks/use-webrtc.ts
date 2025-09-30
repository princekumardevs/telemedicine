"use client"

import { useRef, useState, useCallback } from "react"

interface UseWebRTCProps {
  onRemoteStream?: (stream: MediaStream) => void
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void
}

export function useWebRTC({ onRemoteStream, onConnectionStateChange }: UseWebRTCProps = {}) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)

  const peerConnection = useRef<RTCPeerConnection | null>(null)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)

  const initializePeerConnection = useCallback(() => {
    const configuration: RTCConfiguration = {
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }],
    }

    peerConnection.current = new RTCPeerConnection(configuration)

    peerConnection.current.onicecandidate = (event) => {
      if (event.candidate) {
        // In a real implementation, send this candidate to the remote peer
        console.log("ICE candidate:", event.candidate)
      }
    }

    peerConnection.current.ontrack = (event) => {
      const [stream] = event.streams
      setRemoteStream(stream)
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream
      }
      onRemoteStream?.(stream)
    }

    peerConnection.current.onconnectionstatechange = () => {
      const state = peerConnection.current?.connectionState
      if (state) {
        setIsConnected(state === "connected")
        onConnectionStateChange?.(state)
      }
    }

    return peerConnection.current
  }, [onRemoteStream, onConnectionStateChange])

  const startLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })

      setLocalStream(stream)
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      // Add tracks to peer connection
      if (peerConnection.current) {
        stream.getTracks().forEach((track) => {
          peerConnection.current?.addTrack(track, stream)
        })
      }

      return stream
    } catch (error) {
      console.error("Error accessing media devices:", error)
      throw error
    }
  }, [])

  const createOffer = useCallback(async () => {
    if (!peerConnection.current) return null

    try {
      const offer = await peerConnection.current.createOffer()
      await peerConnection.current.setLocalDescription(offer)
      return offer
    } catch (error) {
      console.error("Error creating offer:", error)
      return null
    }
  }, [])

  const createAnswer = useCallback(async (offer: RTCSessionDescriptionInit) => {
    if (!peerConnection.current) return null

    try {
      await peerConnection.current.setRemoteDescription(offer)
      const answer = await peerConnection.current.createAnswer()
      await peerConnection.current.setLocalDescription(answer)
      return answer
    } catch (error) {
      console.error("Error creating answer:", error)
      return null
    }
  }, [])

  const setRemoteAnswer = useCallback(async (answer: RTCSessionDescriptionInit) => {
    if (!peerConnection.current) return

    try {
      await peerConnection.current.setRemoteDescription(answer)
    } catch (error) {
      console.error("Error setting remote answer:", error)
    }
  }, [])

  const addIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    if (!peerConnection.current) return

    try {
      await peerConnection.current.addIceCandidate(candidate)
    } catch (error) {
      console.error("Error adding ICE candidate:", error)
    }
  }, [])

  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !isVideoEnabled
        setIsVideoEnabled(!isVideoEnabled)
      }
    }
  }, [localStream, isVideoEnabled])

  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !isAudioEnabled
        setIsAudioEnabled(!isAudioEnabled)
      }
    }
  }, [localStream, isAudioEnabled])

  const endCall = useCallback(() => {
    // Stop all tracks
    localStream?.getTracks().forEach((track) => track.stop())
    remoteStream?.getTracks().forEach((track) => track.stop())

    // Close peer connection
    peerConnection.current?.close()

    // Reset state
    setLocalStream(null)
    setRemoteStream(null)
    setIsConnected(false)
    setIsVideoEnabled(true)
    setIsAudioEnabled(true)
    peerConnection.current = null
  }, [localStream, remoteStream])

  return {
    localStream,
    remoteStream,
    isConnected,
    isVideoEnabled,
    isAudioEnabled,
    localVideoRef,
    remoteVideoRef,
    initializePeerConnection,
    startLocalStream,
    createOffer,
    createAnswer,
    setRemoteAnswer,
    addIceCandidate,
    toggleVideo,
    toggleAudio,
    endCall,
  }
}
