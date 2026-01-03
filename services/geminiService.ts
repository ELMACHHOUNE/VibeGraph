import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GenAIResponse } from "../types";

// Initialize Gemini Client
// IMPORTANT: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    mermaid: {
      type: Type.STRING,
      description: "The valid Mermaid.js diagram code representing the system architecture. Do not include markdown backticks.",
    },
    code: {
      type: Type.STRING,
      description: "A boilerplate Node.js/TypeScript code snippet for the architecture. Do not include markdown backticks.",
    },
    latex: {
      type: Type.STRING,
      description: "A LaTeX math formula estimating latency (L) or complexity (O) of the system.",
    },
    explanation: {
      type: Type.STRING,
      description: "A concise textual explanation of the changes or the design.",
    },
  },
  required: ["mermaid", "code", "latex", "explanation"],
};

export const generateArchitecture = async (
  prompt: string,
  imageBase64: string | null,
  currentMermaid: string
): Promise<GenAIResponse> => {
  try {
    const modelId = "gemini-2.5-flash-latest"; // Using Gemini 2.5 Flash as requested

    const parts: any[] = [];

    // System instruction context injected into the prompt for statelessness in this simple service wrapper,
    // or we could use the systemInstruction config. Let's use systemInstruction config.
    
    // Add Image if present
    if (imageBase64) {
      // Remove data URL header if present
      const base64Data = imageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: "image/png",
        },
      });
    }

    // Add Text Prompt
    let textPrompt = `User Request: ${prompt}\n\n`;
    if (currentMermaid) {
      textPrompt += `Current Mermaid Diagram:\n${currentMermaid}\n\n`;
      textPrompt += `Instruction: Update the diagram and code based on the user request. Maintain valid Mermaid syntax.`;
    } else {
      textPrompt += `Instruction: Create a new system architecture diagram and code based on the user request or the attached sketch.`;
    }
    
    parts.push({ text: textPrompt });

    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: `You are VibeGraph, a senior system architect AI. 
        Your goal is to interpret sketches or text descriptions and generate professional system diagrams using Mermaid.js.
        You also provide Node.js/TypeScript boilerplate code relevant to the architecture.
        You provide a mathematical estimation of system performance using LaTeX.
        Keep the design minimalist, modern, and scalable.
        If the user provides a sketch, analyze the nodes and connections visually.
        Always return a valid JSON object matching the schema.`
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No response from AI");
    }

    // Parse JSON
    const data = JSON.parse(jsonText) as GenAIResponse;
    return data;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
