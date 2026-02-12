import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx'
import type { AnalysisResult } from '../services/analyzer'

export async function exportToDocx(results: AnalysisResult[]) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: "Global Trend Report",
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 }
          }),
          new Paragraph({
            text: `Generated: ${new Date().toLocaleDateString()}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 600 }
          }),
          ...results.flatMap(result => [
            new Paragraph({
              text: result.title,
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 400, after: 200 },
              border: {
                bottom: {
                  color: "auto",
                  space: 1,
                  style: BorderStyle.SINGLE,
                  size: 6,
                },
              },
            }),
            new Paragraph({
              text: "Summary",
              heading: HeadingLevel.HEADING_3,
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ 
                  text: result.summary,
                  italics: true,
                  size: 22 
                })
              ],
              spacing: { after: 300 }
            }),
            new Paragraph({
              text: "Key Insight",
              heading: HeadingLevel.HEADING_3,
              spacing: { after: 100 }
            }),
            new Paragraph({
              children: [
                new TextRun({ 
                  text: result.answer || "No specific insight requested.", 
                  bold: true,
                  color: "2E5C9A" // Dark Blue
                })
              ],
              spacing: { after: 400 }
            }),
          ])
        ]
      }
    ]
  })

  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `Global_Trend_Report_${new Date().toISOString().split('T')[0]}.docx`
  link.click()
  URL.revokeObjectURL(url)
}