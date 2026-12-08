"use client"

import { useState, useEffect, useCallback } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Save, Trash2, FileText } from "lucide-react"
import { useAuth } from "@/components/auth-context"
import { useLanguage } from "@/components/language-context"
import { API_URL } from "@/lib/api"

interface ClinicalNoteItem {
  _id: string
  patientName: string
  title: string
  category: string
  content: string
  tags: string[]
  createdAt: string
}

interface PatientOption {
  id: string
  name: string
}

function NotesContent() {
  const { token } = useAuth()
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState("create")
  const [searchTerm, setSearchTerm] = useState("")
  const [patientOptions, setPatientOptions] = useState<PatientOption[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState("")
  const [manualPatientName, setManualPatientName] = useState("")
  const [category, setCategory] = useState("observation")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [tagsInput, setTagsInput] = useState("")
  const [notes, setNotes] = useState<ClinicalNoteItem[]>([])
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    if (!token) return
    try {
      const [notesRes, aptRes] = await Promise.all([
        fetch(`${API_URL}/notes`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      if (notesRes.ok) {
        const data = await notesRes.json()
        setNotes(data.notes || [])
      }

      if (aptRes.ok) {
        const apts = await aptRes.json()
        const list = Array.isArray(apts) ? apts : apts.appointments || []
        const seen = new Map<string, PatientOption>()
        list.forEach((a: { patient?: { _id?: string; name?: string; phone?: string } }) => {
          if (a.patient?._id) {
            seen.set(a.patient._id, {
              id: a.patient._id,
              name: a.patient.name || a.patient.phone || "Patient",
            })
          }
        })
        setPatientOptions(Array.from(seen.values()))
      }
    } catch {
      // ignore
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    if (!content.trim()) {
      setFeedback("Note content is required.")
      return
    }
    const chosen = patientOptions.find((p) => p.id === selectedPatientId)
    const patientName = chosen?.name || manualPatientName.trim() || "Patient"

    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch(`${API_URL}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patientId: chosen?.id || undefined,
          patientName,
          title: title.trim(),
          category,
          content: content.trim(),
          tags: tagsInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setFeedback(data.error || "Failed to save note.")
        return
      }
      setNotes((prev) => [data.note, ...prev])
      setTitle("")
      setContent("")
      setTagsInput("")
      setManualPatientName("")
      setSelectedPatientId("")
      setFeedback("Consultation note saved.")
      setActiveTab("history")
    } catch {
      setFeedback("Network error while saving note.")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteNote = async (id: string) => {
    if (!token) return
    const res = await fetch(`${API_URL}/notes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n._id !== id))
    }
  }

  const filteredNotes = notes.filter(
    (note) =>
      note.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary">{t("notesTitle")}</h1>
        <p className="text-muted-foreground mt-1">{t("notesSubtitle")}</p>
      </div>

      {feedback && (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">{feedback}</div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="create">{"New Note"}</TabsTrigger>
          <TabsTrigger value="history">{`Saved Notes (${notes.length})`}</TabsTrigger>
        </TabsList>

        <TabsContent value="create">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {"Create Clinical Note"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveNote} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{"Select Appointment Patient (Optional)"}</Label>
                    <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose from your patients" />
                      </SelectTrigger>
                      <SelectContent>
                        {patientOptions.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{"Or Enter Patient Name"}</Label>
                    <Input
                      value={manualPatientName}
                      onChange={(e) => setManualPatientName(e.target.value)}
                      placeholder="Patient full name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{"Category"}</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="observation">{"Observation"}</SelectItem>
                        <SelectItem value="diagnosis">{"Diagnosis"}</SelectItem>
                        <SelectItem value="treatment">{"Treatment"}</SelectItem>
                        <SelectItem value="follow-up">{"Follow-up"}</SelectItem>
                        <SelectItem value="general">{"General"}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{"Note Title"}</Label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Hypertension Follow-up"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{"Clinical Observations & Plan *"}</Label>
                  <Textarea
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Enter consultation findings, diagnosis, and follow-up plan..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>{"Tags (comma-separated)"}</Label>
                  <Input
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="hypertension, follow-up"
                  />
                </div>

                <Button type="submit" disabled={saving}>
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving..." : "Save Note"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {filteredNotes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">{"No clinical notes found."}</CardContent>
            </Card>
          ) : (
            filteredNotes.map((note) => (
              <Card key={note._id}>
                <CardContent className="p-6 flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{note.title || note.patientName}</h3>
                      <Badge variant="outline" className="capitalize">{note.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {`Patient: ${note.patientName} · ${new Date(note.createdAt).toLocaleString("en-IN")}`}
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                    {note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {note.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDeleteNote(note._id)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function NotesPage() {
  return (
    <ProtectedRoute>
      <NotesContent />
    </ProtectedRoute>
  )
}
