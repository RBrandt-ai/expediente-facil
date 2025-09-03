
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { ImageObject } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini features will be disabled.");
}

const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

const base64ToGenerativePart = (base64Data: string) => {
    const match = base64Data.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) {
        throw new Error("Invalid base64 string");
    }
    return {
        inlineData: {
            mimeType: match[1],
            data: match[2],
        },
    };
};

export const processImageWithGemini = async (image: ImageObject, prompt: string): Promise<string> => {
    if (!ai) {
        throw new Error("Gemini API not initialized. Please set API_KEY.");
    }
    
    try {
        const imagePart = base64ToGenerativePart(image.src);
        const textPart = { text: prompt };

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const mimeType = part.inlineData.mimeType;
                const base64Data = part.inlineData.data;
                return `data:${mimeType};base64,${base64Data}`;
            }
        }
        throw new Error("No image part found in Gemini response.");

    } catch (error) {
        console.error("Error processing image with Gemini:", error);
        throw error;
    }
};

export const isGeminiAvailable = (): boolean => !!ai;
   