"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, FileText, Save, Edit, Trash2, Calendar, User, Clock, Tag } from "lucide-react"

interface ClinicalNote {
  id: string
  patientName: string
  patientId: string
  date: string
  type: "consultation" | "follow-up" | "emergency" | "routine"
  category: "general" | "cardiology" | "diabetes" | "respiratory" | "other"
  title: string
  content: string
  diagnosis: string
  treatment: string
  followUp?: string
  tags: string[]
  lastModified: string
}

export default function NotesPage() {
  const [activeTab, setActiveTab] = useState("create")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")

  // Form states
  const [selectedPatient, setSelectedPatient] = useState("")
  const [noteType, setNoteType] = useState<ClinicalNote["type"]>("consultation")
  const [category, setCategory] = useState<ClinicalNote["category"]>("general")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [treatment, setTreatment] = useState("")
  const [followUp, setFollowUp] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState("")

  const [notes] = useState<ClinicalNote[]>([
    {
      id: "N001",
      patientName: "राज कुमार",
      patientId: "P001",
      date: "2024-01-15",
      type: "consultation",
      category: "cardiology",
      title: "Hypertension Follow-up",
      content:
        "Patient reports feeling better since starting medication. Blood pressure readings at home have been consistently below 140/90. No side effects reported. Patient is compliant with medication regimen.",
      diagnosis: "Essential Hypertension - Well controlled",
      treatment: "Continue current medication. Lifestyle modifications reinforced.",
      followUp: "2024-02-15",
      tags: ["hypertension", "medication-review", "stable"],
      lastModified: "2024-01-15T10:30:00Z",
    },
    {
      id: "N002",
      patientName: "प्रिया शर्मा",
      patientId: "P002",
      date: "2024-01-14",
      type: "consultation",
      category: "respiratory",
      title: "Upper Respiratory Infection",
      content:
        "Patient presents with 3-day history of cough, runny nose, and mild fever. No shortness of breath. Throat examination shows mild erythema. Chest clear on auscultation.",
      diagnosis: "Viral Upper Respiratory Tract Infection",
      treatment: "Symptomatic treatment with paracetamol. Advised rest and increased fluid intake.",
      tags: ["viral-infection", "symptomatic-treatment"],
      lastModified: "2024-01-14T14:20:00Z",
    },
    {
      id: "N003",
      patientName: "अमित पटेल",
      patientId: "P003",
      date: "2024-01-13",
      type: "follow-up",
      category: "diabetes",
      title: "Diabetes Management Review",
      content:
        "HbA1c improved from 8.2% to 7.1%. Patient has been following dietary recommendations and taking medication regularly. Weight reduced by 3kg since last visit.",
      diagnosis: "Type 2 Diabetes Mellitus - Improving control",
      treatment: "Continue current metformin dose. Dietary counseling reinforced.",
      followUp: "2024-04-13",
      tags: ["diabetes", "hba1c-improved", "weight-loss"],
      lastModified: "2024-01-13T11:45:00Z",
    },
  ])

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const saveNote = () => {
    // Implementation for saving note
    console.log("Saving note...")
  }

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesType = filterType === "all" || note.type === filterType
    const matchesCategory = filterCategory === "all" || note.category === filterCategory

    return matchesSearch && matchesType && matchesCategory
  })

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Clinical Notes</h1>
          <p className="text-gray-600">Create and manage patient consultation notes</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="create" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Note
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Notes History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Edit className="h-5 w-5" />
                  New Clinical Note
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Patient and Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="patient">Select Patient</Label>
                    <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose patient" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="P001">राज कुमार (P001)</SelectItem>
                        <SelectItem value="P002">प्रिया शर्मा (P002)</SelectItem>
                        <SelectItem value="P003">अमित पटेल (P003)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="type">Note Type</Label>
                    <Select value={noteType} onValueChange={(value: ClinicalNote["type"]) => setNoteType(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="follow-up">Follow-up</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                        <SelectItem value="routine">Routine Check</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={category} onValueChange={(value: ClinicalNote["category"]) => setCategory(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="cardiology">Cardiology</SelectItem>
                        <SelectItem value="diabetes">Diabetes</SelectItem>
                        <SelectItem value="respiratory">Respiratory</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <Label htmlFor="title">Note Title</Label>
                  <Input
                    id="title"
                    placeholder="Brief title for this consultation..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                {/* Clinical Content */}
                <div>
                  <Label htmlFor="content">Clinical Notes</Label>
                  <Textarea
                    id="content"
                    placeholder="Detailed consultation notes, observations, patient history, examination findings..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[150px]"
                  />
                </div>

                {/* Diagnosis */}
                <div>
                  <Label htmlFor="diagnosis">Diagnosis</Label>
                  <Textarea
                    id="diagnosis"
                    placeholder="Primary and secondary diagnosis..."
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>

                {/* Treatment Plan */}
                <div>
                  <Label htmlFor="treatment">Treatment Plan</Label>
                  <Textarea
                    id="treatment"
                    placeholder="Treatment recommendations, medications, lifestyle changes..."
                    value={treatment}
                    onChange={(e) => setTreatment(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>

                {/* Follow-up */}
                <div>
                  <Label htmlFor="followUp">Follow-up Date (Optional)</Label>
                  <Input type="date" id="followUp" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
                </div>

                {/* Tags */}
                <div>
                  <Label>Tags</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      placeholder="Add tag..."
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addTag()}
                    />
                    <Button onClick={addTag} variant="outline" size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                        {tag} ×
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                  <Button onClick={saveNote} className="bg-blue-600 hover:bg-blue-700">
                    <Save className="h-4 w-4 mr-2" />
                    Save Note
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Clinical Notes History</CardTitle>
                  <div className="flex items-center gap-4">
                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Filter by type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="follow-up">Follow-up</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                        <SelectItem value="routine">Routine</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterCategory} onValueChange={setFilterCategory}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Filter by category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="cardiology">Cardiology</SelectItem>
                        <SelectItem value="diabetes">Diabetes</SelectItem>
                        <SelectItem value="respiratory">Respiratory</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search notes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredNotes.map((note) => (
                    <Card key={note.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-4">
                            <h3 className="font-semibold text-lg">{note.title}</h3>
                            <Badge
                              variant={
                                note.type === "emergency"
                                  ? "destructive"
                                  : note.type === "follow-up"
                                    ? "secondary"
                                    : "default"
                              }
                            >
                              {note.type}
                            </Badge>
                            <Badge variant="outline">{note.category}</Badge>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              {note.patientName} ({note.patientId})
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {note.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              Modified: {new Date(note.lastModified).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="space-y-2">
                            <p className="text-sm">
                              <strong>Diagnosis:</strong> {note.diagnosis}
                            </p>
                            <p className="text-sm text-gray-700">{note.content.substring(0, 200)}...</p>
                            <p className="text-sm">
                              <strong>Treatment:</strong> {note.treatment}
                            </p>
                          </div>

                          {note.followUp && (
                            <p className="text-sm text-blue-600">
                              <Calendar className="h-4 w-4 inline mr-1" />
                              Follow-up: {note.followUp}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-2">
                            {note.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                <Tag className="h-3 w-3 mr-1" />
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
