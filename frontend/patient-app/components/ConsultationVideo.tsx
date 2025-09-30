import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

const SIGNALING_SERVER_URL = "http://localhost:4000"; // Change to your backend signaling server

export function ConsultationVideo({ roomId }: { roomId: string }) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const [isCaller, setIsCaller] = useState(false);

  useEffect(() => {
    socketRef.current = io(SIGNALING_SERVER_URL);

    socketRef.current.emit("join-room", roomId);

    socketRef.current.on("user-joined", async () => {
      setIsCaller(true);
    });

    socketRef.current.on("offer", async (offer) => {
      await pcRef.current?.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pcRef.current?.createAnswer();
      await pcRef.current?.setLocalDescription(answer);
      socketRef.current?.emit("answer", roomId, answer);
    });

    socketRef.current.on("answer", async (answer) => {
      await pcRef.current?.setRemoteDescription(new RTCSessionDescription(answer));
    });

    socketRef.current.on("candidate", async (candidate) => {
      await pcRef.current?.addIceCandidate(new RTCIceCandidate(candidate));
    });

    // Cleanup on unmount
    return () => {
      socketRef.current?.disconnect();
      pcRef.current?.close();
    };
  }, [roomId]);

  useEffect(() => {
    const startMedia = async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      pcRef.current = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
        ],
      });

      // Add local stream tracks to PeerConnection
      stream.getTracks().forEach(track => pcRef.current?.addTrack(track, stream));

      pcRef.current.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current?.emit("candidate", roomId, event.candidate);
        }
      };

      pcRef.current.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      // If this client is the caller, create and send offer
      if (isCaller) {
        const offer = await pcRef.current.createOffer();
        await pcRef.current.setLocalDescription(offer);
        socketRef.current?.emit("offer", roomId, offer);
      }
    };

    startMedia();
  }, [isCaller, roomId]);

  return (
    <div>
      <video ref={localVideoRef} autoPlay playsInline muted width={200} />
      <video ref={remoteVideoRef} autoPlay playsInline width={400} />
    </div>
  );
}