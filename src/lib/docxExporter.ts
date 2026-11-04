import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

export async function exportTopicNotesToDocx(topicTitle: string, courseTitle: string, notesContent: string, codeSnippet?: string) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: `INSTITUTIONAL TECHNICAL NOTES: ${topicTitle.toUpperCase()}`,
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Course: `, bold: true }),
              new TextRun({ text: `${courseTitle}\n` }),
              new TextRun({ text: `Standard: `, bold: true }),
              new TextRun({ text: `IIT GATE AIR-1 & OSCP / OFFENSIVE SECURITY MASTER LEVEL\n` }),
              new TextRun({ text: `Generated Date: `, bold: true }),
              new TextRun({ text: `${new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}\n\n` }),
            ],
            spacing: { after: 300 },
          }),
          new Paragraph({
            text: '1. TOPIC OVERVIEW & CORE TECHNICAL SUMMARY',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 150 },
          }),
          ...notesContent.split('\n\n').map(
            (paragraphText) =>
              new Paragraph({
                children: [new TextRun({ text: paragraphText.trim(), size: 22 })],
                spacing: { after: 150 },
              })
          ),
          ...(codeSnippet
            ? [
                new Paragraph({
                  text: '2. REFERENCE IMPLEMENTATION / EXPLOIT CODE',
                  heading: HeadingLevel.HEADING_2,
                  spacing: { before: 300, after: 150 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: codeSnippet,
                      font: 'Courier New',
                      size: 20,
                    }),
                  ],
                  spacing: { after: 200 },
                }),
              ]
            : []),
          new Paragraph({
            children: [
              new TextRun({
                text: '— Verified by Ghost Institutional Academic Registry —',
                italics: true,
                size: 18,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 400 },
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeFilename = `${topicTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.docx`;
  saveAs(blob, safeFilename);
}
