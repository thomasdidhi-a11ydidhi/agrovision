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
      You are an expert agronomist. Analyze this image of a farm field or soil sample.
      Consider the visual soil texture, color, vegetation, and the provided location data: ${locationString}.
      
      Determine the likely soil type (e.g., Loam, Clay, Sandy, Silt) and its condition.
      Based on this analysis and the implied climate of the location, recommend 3-4 optimal crops to plant.
      
      For each crop, provide a detailed "How to Grow" guide (cultivationSteps) covering:
      1. Soil preparation
      2. Sowing/Planting depth
      3. Irrigation needs
      4. Key maintenance tip (e.g., fertilizing or pest control)
      
      Return the response in strictly valid JSON format matching the schema.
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
            soilType: { type: Type.STRING, description: "Identified soil type" },
            soilCondition: { type: Type.STRING, description: "Brief description of soil health and moisture" },
            climateContext: { type: Type.STRING, description: "Inferred climate context based on location or visual cues" },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING, description: "Why this crop is good for this specific soil/location" },
                  plantingSeason: { type: Type.STRING },
                  waterRequirement: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                  difficulty: { type: Type.STRING, enum: ["Easy", "Moderate", "Expert"] },
                  estimatedYield: { type: Type.STRING, description: "Qualitative estimate" },
                  cultivationSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Step-by-step instructions on how to make it grow"
                  }
                },
                required: ["name", "reason", "plantingSeason", "waterRequirement", "difficulty", "estimatedYield", "cultivationSteps"]
              },
            },
          },
          required: ["soilType", "soilCondition", "climateContext", "recommendations"],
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