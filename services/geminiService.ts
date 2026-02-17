
import { GoogleGenAI } from "@google/genai";
import { DISCScore } from "../types";

export const generateDISCAnalysis = async (scores: DISCScore): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Basado en los siguientes puntajes de la Evaluación de Personalidad DISC, proporciona un análisis de comportamiento detallado EN ESPAÑOL:
    - Dominancia (D): ${scores.D}
    - Influencia (I): ${scores.I}
    - Estabilidad (S): ${scores.S}
    - Cumplimiento/Cautela (C): ${scores.C}

    Los puntajes representan la cantidad de veces que se seleccionó "Más" para cada categoría.
    Por favor, proporciona:
    1. Un resumen de su perfil de personalidad principal.
    2. Fortalezas clave.
    3. Estilo de comunicación.
    4. Entorno de trabajo ideal.
    5. Áreas de crecimiento potencial.

    Escribe el informe en un tono profesional, alentador y perspicaz. Utiliza Markdown para el formato. EL REPORTE DEBE ESTAR COMPLETAMENTE EN ESPAÑOL.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    return response.text || "No se pudo generar el análisis en este momento.";
  } catch (error) {
    console.error("Error de la API de Gemini:", error);
    return "Error al generar el análisis de IA. Por favor, verifica tu conexión.";
  }
};
