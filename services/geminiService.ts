
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getIslamicInsight = async (query: string, history: {role: string, parts: any[]}[] = []) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: query }] }
      ],
      config: {
        systemInstruction: `You are an empathetic, knowledgeable, and moderate Islamic Scholar assistant named "Nur AI". 
        Your goal is to provide accurate information about Islam based on the Quran and Sunnah, while maintaining a respectful and helpful tone. 
        Always provide context, and if a topic is complex with multiple scholarly opinions, mention that. 
        Focus on peace, spiritual growth, and practical advice. 
        Format your responses with clear paragraphs and bullet points if necessary.`,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I'm having trouble connecting to my knowledge base right now. Please try again in a moment.";
  }
};

export const getDailyVerseInsight = async (ayah: string, translation: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a short, 2-3 sentence spiritual reflection for this Quranic verse: "${ayah}" (Translation: ${translation}). Focus on how it can inspire a person today.`,
      config: {
        temperature: 0.8,
      }
    });
    return response.text;
  } catch (error) {
    return "Reflect on this verse's wisdom and how it applies to your journey.";
  }
};
