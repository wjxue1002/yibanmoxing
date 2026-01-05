
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIExplanation = async (modelTitle: string, currentContext: string) => {
  try {
    // Upgraded to gemini-3-pro-preview for complex reasoning task
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `你是一名资深的初中几何老师。请针对“${modelTitle}”这一平行四边形一半模型，提供一个深度解析。
      
      背景知识：${currentContext}
      
      请包含：
      1. 核心原理的直观理解。
      2. 这个模型在考试中常见的变形（变式）。
      3. 给出一道相关的经典例题思路。
      
      请使用清晰的 Markdown 格式输出。`,
      config: {
        temperature: 0.7,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "抱歉，AI 老师暂时无法连接。请检查网络或稍后再试。";
  }
};
