
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Spell check feature will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const spellCheck = async (text: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not configured.");
  }
  if (!text.trim()) {
    return text;
  }

  try {
    const prompt = `다음 문장의 맞춤법과 문법 오류를 수정하고, 수정된 문장만 응답으로 보내주세요. 원본: "${text}"`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Error during spell check:", error);
    throw new Error("Failed to check spelling. Please check the console for details.");
  }
};
