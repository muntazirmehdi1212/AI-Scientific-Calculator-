import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function solveWithAI(query: string, context?: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `You are an expert mathematical system. The user is using a professional scientific calculator.
      Context: ${context || "No specific context"}.
      User Query: ${query}
      
      Please provide:
      1. A precise mathematical solution.
      2. Step-by-step logical derivation using LaTeX notation.
      3. Relevant mathematical theorems or formulas used.
      4. If applicable, suggest how to visualize this on a graph.
      
      Keep the tone professional, academic, and extremely accurate. Use clear formatting with headers.`,
    });

    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "Sorry, I couldn't process that request right now.";
  }
}
