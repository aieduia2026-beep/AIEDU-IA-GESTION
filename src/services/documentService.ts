import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel } from "docx";
import { saveAs } from "file-saver";
import { AnalysisResult } from "../types";

export async function generateAnexo3(data: AnalysisResult) {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: "ANEXO 3: FICHA DE MONITOREO DEL DESEMPEÑO DOCENTE",
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({ text: "" }),
        new Paragraph({
          children: [
            new TextRun({ text: `Docente: ${data.teacherData.nombre}`, bold: true }),
          ],
        }),
        new Paragraph({ text: `Área/Grado: ${data.teacherData.area} / ${data.teacherData.grado}` }),
        new Paragraph({ text: `Monitor: ${data.teacherData.monitor}` }),
        new Paragraph({ text: `Fecha: ${data.teacherData.fecha}` }),
        new Paragraph({ text: "" }),
        new Paragraph({ text: "RESULTADOS POR DESEMPEÑO", heading: HeadingLevel.HEADING_2 }),
        ...data.rubricas.map(r => new Paragraph({
          children: [
            new TextRun({ text: `${r.nombre}: `, bold: true }),
            new TextRun({ text: `NIVEL ${r.nivel}`, color: r.nivel >= 3 ? "22C55E" : "EF4444" }),
            new Paragraph({ text: `Sustento: ${r.sustentoTecnico}`, indent: { left: 720 } }),
          ]
        })),
        new Paragraph({ text: "" }),
        new Paragraph({ children: [new TextRun({ text: "RESUMEN DE MONITOREO", bold: true })] }),
        new Paragraph({ children: [new TextRun({ text: "Fortalezas:", bold: true })] }),
        ...data.resumen.fortalezas.map(f => new Paragraph({ text: `• ${f}`, bullet: { level: 0 } })),
        new Paragraph({ children: [new TextRun({ text: "Debilidades:", bold: true })] }),
        ...data.resumen.debilidades.map(d => new Paragraph({ text: `• ${d}`, bullet: { level: 0 } })),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Anexo3_${data.teacherData.nombre}.docx`);
}

export async function generateAnexo5(data: AnalysisResult) {
  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ text: "ANEXO 5: CUADERNO DE CAMPO - FICHA DE EVIDENCIAS", heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER }),
        new Paragraph({ text: "" }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Conducta Observada", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Interpretación Pedagógica", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Desempeño", bold: true })] })] }),
              ]
            }),
            ...data.evidencias.map(ev => new TableRow({
              children: [
                new TableCell({ children: [new Paragraph(ev.conducta)] }),
                new TableCell({ children: [new Paragraph(ev.interpretacion)] }),
                new TableCell({ children: [new Paragraph(`D${ev.desempenoRelacionado}`)] }),
              ]
            }))
          ]
        })
      ]
    }]
  });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Anexo5_${data.teacherData.nombre}.docx`);
}

export async function generateAnexo6(data: AnalysisResult) {
  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ children: [new TextRun({ text: "ANEXO 6: MATRIZ DE DIÁLOGO REFLEXIVO", bold: true })] }),
        new Paragraph({ text: "" }),
        new Paragraph({ children: [new TextRun({ text: "LOGROS DEL DOCENTE:", bold: true })] }),
        new Paragraph(data.dialogo.logros),
        new Paragraph({ children: [new TextRun({ text: "NECESIDADES DE ORIENTACIÓN:", bold: true })] }),
        new Paragraph(data.dialogo.necesidades),
        new Paragraph({ children: [new TextRun({ text: "COMPROMISOS:", bold: true })] }),
        new Paragraph(data.dialogo.compromisos),
        new Paragraph({ text: "" }),
        new Paragraph({ children: [new TextRun({ text: "PREGUNTAS PARA LA REFLEXIÓN:", bold: true })] }),
        ...data.dialogo.preguntasReflexivas.map(p => new Paragraph({ text: `¿${p}?`, bullet: { level: 0 } })),
      ]
    }]
  });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Anexo6_${data.teacherData.nombre}.docx`);
}
