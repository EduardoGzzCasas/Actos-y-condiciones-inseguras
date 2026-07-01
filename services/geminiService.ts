
import { GoogleGenAI } from "@google/genai";
import { SafetyReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeSafetyFinding = async (description: string, imageBase64?: string) => {
  try {
    const parts: any[] = [{ text: `Analiza este hallazgo de seguridad industrial. 
    Descripcion: ${description}
    Por favor, proporciona:
    1. Una evaluacion de riesgo mas detallada.
    2. Acciones correctivas sugeridas.
    3. Normativa potencial que podria estarse infringiendo (basado en estandares generales de seguridad laboral).
    Se conciso y profesional.
    
    IMPORTANTE: Toda tu respuesta DEBE estar escrita SIN acentos o tildes (no uses á, é, í, ó, ú, Á, É, Í, Ó, Ú bajo ninguna circunstancia). Escribe palabras como "evaluacion", "descripcion", "riesgo", "mas", "practica", "taller", "area", "podria" siempre sin acento.` }];

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64.split(',')[1] // remove data:image/jpeg;base64,
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error analyzing finding with Gemini:", error);
    return "No se pudo realizar el analisis de IA en este momento.";
  }
};
