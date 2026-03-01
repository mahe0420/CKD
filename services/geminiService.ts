import { GoogleGenAI } from "@google/genai";
import { ClinicalRecord, Symptom } from "../types";

const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey || apiKey === "") {
    throw new Error("API_KEY_MISSING");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates a health summary based on recent clinical records and symptoms.
 * Uses gemini-3-flash-preview for clinical analysis.
 */
export const generateHealthSummary = async (records: ClinicalRecord[], symptoms: Symptom[]) => {
  try {
    const ai = getAIClient();
    const recentRecords = records.slice(-5);
    const recentSymptoms = symptoms.slice(-5);
    
    const prompt = `
      As a medical clinical summary assistant, analyze the following patient data for Chronic Kidney Disease (CKD).
      
      Patient Clinical Records (last 5):
      ${JSON.stringify(recentRecords, null, 2)}
      
      Patient Symptoms (last 5):
      ${JSON.stringify(recentSymptoms, null, 2)}
      
      Provide a concise clinical summary including:
      1. Overall trend of kidney function (eGFR and Creatinine).
      2. Concerns based on blood pressure or other parameters.
      3. Suggested discussion points for the next doctor's appointment.
      4. General lifestyle recommendations.
      
      Do NOT give formal medical advice. Explicitly include a disclaimer that this is an AI-generated summary for information only.
      Use professional, supportive language. Format with Markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    return response.text;
  } catch (error: any) {
    if (error.message === "API_KEY_MISSING") {
      return "AI Summary is unavailable because the Gemini API Key is missing. If you are running locally, ensure you have a .env file with GEMINI_API_KEY set. If in AI Studio, ensure the key is configured in the environment.";
    }
    console.error("Gemini Health Summary Error:", error);
    return `Unable to generate health summary: ${error.message || 'Unknown error'}. Please check your connection and API key.`;
  }
};

/**
 * Answers patient educational questions about CKD.
 */
export const getEducationalAnswer = async (question: string) => {
  try {
    const ai = getAIClient();
    const prompt = `
      Answer the following question about Chronic Kidney Disease (CKD) for a patient.
      Question: ${question}
      
      Rules:
      - Keep it simple, empathetic, and evidence-based.
      - Focus on causes, symptoms, prevention, and lifestyle.
      - Mention when to see a doctor.
      - Format in Markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    return response.text;
  } catch (error: any) {
    if (error.message === "API_KEY_MISSING") {
      return "I'm sorry, I cannot answer questions right now because the API Key is not configured. If you are running locally, please ensure you have a .env file (renamed from .env.example) with your GEMINI_API_KEY.";
    }
    console.error("Gemini Education Error:", error);
    return `I encountered an error: ${error.message || 'Unknown error'}. This often happens if the API key is invalid or the model is unavailable in your region.`;
  }
};