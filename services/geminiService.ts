import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeFarmImage = async (
  imageBase64: string,
  location?: { latitude: number; longitude: number }
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const locationString = location
      ? `Latitude: ${location.latitude}, Longitude: ${location.longitude}`
      : "Location data not available (infer from visual cues if possible).";

    const prompt = `
      You are an expert agronomist. Analyze this image to identify the environment.
      
      STEP 1: Identify what is in the image.
      - If there are humans, people, or characters prominently featured and no clear soil/field, set "detectionContext" to 'human' and "soilDetected" to false.
      - If the environment is indoor, a balcony, has concrete floors, or looks like an urban setting without natural earth, set "detectionContext" to 'indoor_concrete' and "soilDetected" to false.
      - If it is a field, garden, or has clear soil, set "detectionContext" to 'soil' and "soilDetected" to true.
      - Otherwise, set "detectionContext" to 'other' and "soilDetected" to false.

      STEP 2: Provide recommendations based on detection:
      - If "soilDetected" is true: Suggest 3-4 crops for outdoor field planting.
      - If "detectionContext" is 'indoor_concrete': DO NOT give up. Instead, recommend 3-4 plants suitable for indoor growth or container gardening (like herbs, succulents, or balcony-friendly vegetables).
      - If "detectionContext" is 'human': Do not provide recommendations.

      STEP 3: For any recommendations (soil or indoor), provide "How to Grow" steps.
      
      Location: ${locationString}.
      
      Return strictly valid JSON.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            soilDetected: { type: Type.BOOLEAN },
            detectionContext: { type: Type.STRING, enum: ['soil', 'human', 'indoor_concrete', 'other'] },
            soilType: { type: Type.STRING },
            soilCondition: { type: Type.STRING },
            climateContext: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  plantingSeason: { type: Type.STRING },
                  waterRequirement: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                  difficulty: { type: Type.STRING, enum: ["Easy", "Moderate", "Expert"] },
                  estimatedYield: { type: Type.STRING },
                  cultivationSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  }
                },
                required: ["name", "reason", "plantingSeason", "waterRequirement", "difficulty", "estimatedYield", "cultivationSteps"]
              },
            },
          },
          required: ["soilDetected", "detectionContext", "soilType", "soilCondition", "climateContext", "recommendations"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    } else {
      throw new Error("No data returned from AI service.");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};