import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export async function getCurrencyAnalysis(currencies: string[]) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the current worldwide strength of these currencies: ${currencies.join(", ")}. Provide a strength score (0-100), trend (up/down/stable), and a brief reason for each.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            code: { type: Type.STRING },
            strength: { type: Type.NUMBER },
            trend: { type: Type.STRING, enum: ["up", "down", "stable"] },
            reason: { type: Type.STRING },
          },
          required: ["code", "strength", "trend", "reason"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}

export async function getStockMarketPredictions(countries: string[], currencyStrengths: any) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on the following currency strengths: ${JSON.stringify(currencyStrengths)}, predict the stock market performance for these Indian Subcontinent countries: ${countries.join(", ")}. Provide a sentiment (bullish/bearish/neutral), impact factor (0-1), and detailed prediction.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            country: { type: Type.STRING },
            sentiment: { type: Type.STRING, enum: ["bullish", "bearish", "neutral"] },
            impactFactor: { type: Type.NUMBER },
            prediction: { type: Type.STRING },
          },
          required: ["country", "sentiment", "impactFactor", "prediction"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}
