import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { HealthProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeIngredients(imageBase64: string, profile: HealthProfile) {
  const model = "gemini-2.5-flash-image";
  
  const prompt = `
    Analyze the ingredients list in this image. 
    User Health Profile:
    - Conditions: ${profile.conditions.join(", ") || "None"}
    - Allergies: ${profile.allergies.join(", ") || "None"}
    - Dietary Restrictions: ${profile.dietaryRestrictions.join(", ") || "None"}

    Please provide a detailed analysis in JSON format:
    {
      "productName": "Estimated product name if visible",
      "ingredients": [
        {
          "name": "Ingredient Name",
          "category": "healthy" | "harmful" | "neutral",
          "reason": "Brief explanation of why it's in this category",
          "impactOnProfile": "Specific impact based on the user's profile (e.g., 'High glycemic index - bad for diabetes')",
          "composition": "What this ingredient is made of or its source (if available/applicable)"
        }
      ],
      "summary": "Overall health assessment summary",
      "healthScore": 85 (a number from 0 to 100)
    }

    Focus on identifying harmful additives, hidden sugars, and allergens. Cross-reference with standard health guidelines (FDA, etc.).
    If the image is not an ingredients list or is too blurry to read, return a JSON with an empty ingredients list and a summary explaining the issue.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: imageBase64.split(',')[1], mimeType: "image/jpeg" } },
          { text: prompt }
        ]
      },
      config: {
        // responseMimeType: "application/json" is not supported for gemini-2.5-flash-image
      }
    });

    const text = response.text || "{}";
    const cleanJson = text.replace(/```json\n?|```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
}
