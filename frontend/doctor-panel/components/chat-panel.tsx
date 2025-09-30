"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Paperclip, FileText } from "lucide-react"
import { format } from "date-fns"

interface Message {
  id: string
  sender: "doctor" | "patient"
  content: string
  timestamp: Date
  type: "text" | "file" | "image"
  fileName?: string
  fileUrl?: string
}

interface ChatPanelProps {
  patientName: string
  patientPhoto?: string
  doctorName: string
  doctorPhoto?: string
  appointmentId: string
}

export function ChatPanel({ patientName, patientPhoto, doctorName, doctorPhoto }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "patient",
      content: "Hello Doctor, I'm ready for the consultation.",
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      type: "text",
    },
    {
      id: "2",
      sender: "doctor",
      content: "Hello! I'll be with you shortly. How are you feeling today?",
      timestamp: new Date(Date.now() - 4 * 60 * 1000),
      type: "text",
    },
  ])
  const [newMessage, setNewMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = () => {
    if (!newMessage.trim()) return

    const message: Message = {
      id: Date.now().toString(),
      sender: "doctor",
      content: newMessage,
      timestamp: new Date(),
      type: "text",
    }

    setMessages((prev) => [...prev, message])
    setNewMessage("")

    // Simulate patient typing response
    setTimeout(() => {
      setIsTyping(true)
      setTimeout(() => {
        setIsTyping(false)
        const response: Message = {
          id: (Date.now() + 1).toString(),
          sender: "patient",
          content: "Thank you, Doctor. I understand.",
          timestamp: new Date(),
          type: "text",
        }
        setMessages((prev) => [...prev, response])
      }, 2000)
    }, 500)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const message: Message = {
      id: Date.now().toString(),
      sender: "doctor",
      content: `Shared file: ${file.name}`,
      timestamp: new Date(),
      type: file.type.startsWith("image/") ? "image" : "file",
      fileName: file.name,
      fileUrl: URL.createObjectURL(file),
    }

    setMessages((prev) => [...prev, message])
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Chat with {patientName}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
          <div className="space-y-4 pb-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === "doctor" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`flex items-start space-x-2 max-w-xs ${message.sender === "doctor" ? "flex-row-reverse space-x-reverse" : ""}`}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={message.sender === "doctor" ? doctorPhoto : patientPhoto || "/placeholder.svg"} />
                    <AvatarFallback>
                      {message.sender === "doctor"
                        ? doctorName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                        : patientName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={`rounded-lg px-3 py-2 ${
                      message.sender === "doctor"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {message.type === "text" && <p className="text-sm">{message.content}</p>}
                    {message.type === "file" && (
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm">{message.fileName}</span>
                      </div>
                    )}
                    {message.type === "image" && (
                      <div className="space-y-2">
                        <img
                          src={message.fileUrl || "/placeholder.svg"}
                          alt={message.fileName}
                          className="max-w-full h-auto rounded"
                        />
                        <p className="text-xs">{message.fileName}</p>
                      </div>
                    )}
                    <p className="text-xs opacity-70 mt-1">{format(message.timestamp, "HH:mm")}</p>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-2 max-w-xs">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={patientPhoto || "/placeholder.svg"} />
                    <AvatarFallback>
                      {patientName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted text-muted-foreground rounded-lg px-3 py-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-current rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-current rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4">
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()} className="shrink-0">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1"
            />
            <Button onClick={sendMessage} size="sm" disabled={!newMessage.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileUpload}
            accept="image/*,.pdf,.doc,.docx"
          />
        </div>
      </CardContent>
    </Card>
  )
}
