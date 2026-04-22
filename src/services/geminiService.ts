import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export async function analyzePedagogicalData(
  apiKey: string,
  inputs: {
    images?: string[]; // base64
    pdfText?: string;
    wordText?: string;
    audioTranscription?: string;
    youtubeSummary?: string;
    teacherVoice?: string;
    additionalEvidence?: string;
  }
): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Eres un Asistente Senior de Gestión Pedagógica para la I.E. J.A. Rázuri en Perú.
    Tu tarea es analizar evidencias de monitoreo docente (cuadernos de campo, transcripciones, audios) y generar un reporte técnico alineado al Marco de Buen Desempeño Docente (MBDD) y las Rúbricas de Observación de Aula del MINEDU.

    DATOS DISPONIBLES:
    ${inputs.images ? '- Imágenes de cuadernos de campo (analiza el contenido visual)' : ''}
    ${inputs.pdfText ? `- Texto extraído de PDF: ${inputs.pdfText}` : ''}
    ${inputs.wordText ? `- Texto extraído de Word: ${inputs.wordText}` : ''}
    ${inputs.audioTranscription ? `- Transcripción de audio: ${inputs.audioTranscription}` : ''}
    ${inputs.youtubeSummary ? `- Resumen de video YouTube: ${inputs.youtubeSummary}` : ''}
    ${inputs.additionalEvidence ? `- Evidencia adicional proporcionada por el monitor: ${inputs.additionalEvidence}` : ''}
    ${inputs.teacherVoice ? `- Expresiones del docente (Voz del Docente): ${inputs.teacherVoice}` : ''}

    INSTRUCCIONES:
    1. Extrae los datos del docente (si no están claros, usa placeholders coherentes).
    2. Identifica conductas específicas observadas en las evidencias.
    3. Interpreta pedagógicamente cada conducta según el MBDD.
    4. Califica los 5 Desempeños de las Rúbricas de Observación de Aula (Nivel 1 al 4):
       - D1: Involucra activamente a los estudiantes.
       - D2: Maximiza el tiempo de aprendizaje.
       - D3: Promueve el razonamiento, la creatividad y/o el pensamiento crítico.
       - D4: Evalúa el progreso de los aprendizajes para retroalimentar.
       - D5: Propicia un ambiente de respeto y proximidad.
    5. Genera la Matriz de Diálogo Reflexivo considerando la 'Voz del Docente' si fue proporcionada.
    6. Asegúrate de incluir el sustento legal (Ley de Reforma Magisterial, MBDD, etc.) en las interpretaciones.

    IMPORTANTE: Proporciona la respuesta ÚNICAMENTE en formato JSON siguiendo el esquema proporcionado.
  `;

  // For multimodal, we handle parts
  const parts: any[] = [{ text: prompt }];
  
  if (inputs.images) {
    inputs.images.forEach((img, index) => {
      // Remove data:image/xxx;base64, if present
      const base64Data = img.split(',')[1] || img;
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Data
        }
      });
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          teacherData: {
            type: Type.OBJECT,
            properties: {
              nombre: { type: Type.STRING },
              dni: { type: Type.STRING },
              area: { type: Type.STRING },
              grado: { type: Type.STRING },
              horas: { type: Type.STRING },
              monitor: { type: Type.STRING },
              fecha: { type: Type.STRING },
            },
            required: ["nombre", "dni", "area", "grado", "horas", "monitor", "fecha"]
          },
          evidencias: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                conducta: { type: Type.STRING },
                interpretacion: { type: Type.STRING },
                desempenoRelacionado: { type: Type.NUMBER },
                sustentoLegal: { type: Type.STRING },
              },
              required: ["conducta", "interpretacion", "desempenoRelacionado", "sustentoLegal"]
            }
          },
          rubricas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.NUMBER },
                nombre: { type: Type.STRING },
                nivel: { type: Type.NUMBER },
                sustentoTecnico: { type: Type.STRING },
              },
              required: ["id", "nombre", "nivel", "sustentoTecnico"]
            }
          },
          resumen: {
            type: Type.OBJECT,
            properties: {
              fortalezas: { type: Type.ARRAY, items: { type: Type.STRING } },
              debilidades: { type: Type.ARRAY, items: { type: Type.STRING } },
              propuestasMejora: { type: Type.ARRAY, items: { type: Type.STRING } },
              compromisos: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["fortalezas", "debilidades", "propuestasMejora", "compromisos"]
          },
          dialogo: {
            type: Type.OBJECT,
            properties: {
              logros: { type: Type.STRING },
              necesidades: { type: Type.STRING },
              compromisos: { type: Type.STRING },
              preguntasReflexivas: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["logros", "necesidades", "compromisos", "preguntasReflexivas"]
          }
        },
        required: ["teacherData", "evidencias", "rubricas", "resumen", "dialogo"]
      }
    }
  });

  return JSON.parse(response.text);
}
