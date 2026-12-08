import { jsPDF } from "jspdf"

export interface PdfPrescriptionInput {
  id: string
  doctorName: string
  patientName?: string
  date: string
  diagnosis: string
  medications: Array<{
    name: string
    dosage: string
    frequency: string
    duration: string
    instructions?: string
  }>
  notes?: string
}

export function downloadPrescriptionPdf(rx: PdfPrescriptionInput) {
  const doc = new jsPDF()
  let y = 20

  doc.setFontSize(16)
  doc.text("SEHAT SARATHI - GOVERNMENT TELEMEDICINE PLATFORM", 14, y)
  y += 8

  doc.setFontSize(12)
  doc.text("Official E-Prescription", 14, y)
  y += 10

  doc.setFontSize(10)
  doc.text(`Prescription ID: ${rx.id}`, 14, y)
  y += 6
  doc.text(`Doctor: ${rx.doctorName}`, 14, y)
  y += 6
  if (rx.patientName) {
    doc.text(`Patient: ${rx.patientName}`, 14, y)
    y += 6
  }
  doc.text(`Date: ${new Date(rx.date).toLocaleDateString("en-IN")}`, 14, y)
  y += 8

  doc.setFontSize(11)
  doc.text("Diagnosis:", 14, y)
  y += 6
  doc.setFontSize(10)
  const diagLines = doc.splitTextToSize(rx.diagnosis || "—", 180)
  doc.text(diagLines, 14, y)
  y += diagLines.length * 5 + 6

  doc.setFontSize(11)
  doc.text("Medications:", 14, y)
  y += 6
  doc.setFontSize(10)

  rx.medications.forEach((med, idx) => {
    if (y > 265) {
      doc.addPage()
      y = 20
    }
    const line1 = `${idx + 1}. ${med.name} (${med.dosage}) - ${med.frequency} for ${med.duration}`
    const wrapped1 = doc.splitTextToSize(line1, 180)
    doc.text(wrapped1, 14, y)
    y += wrapped1.length * 5

    if (med.instructions) {
      const wrapped2 = doc.splitTextToSize(`   Instructions: ${med.instructions}`, 175)
      doc.text(wrapped2, 14, y)
      y += wrapped2.length * 5
    }
    y += 2
  })

  if (rx.notes) {
    y += 4
    if (y > 265) {
      doc.addPage()
      y = 20
    }
    doc.setFontSize(11)
    doc.text("Clinical Notes:", 14, y)
    y += 6
    doc.setFontSize(10)
    const noteLines = doc.splitTextToSize(rx.notes, 180)
    doc.text(noteLines, 14, y)
  }

  doc.save(`prescription-${new Date(rx.date).toISOString().slice(0, 10)}.pdf`)
}
