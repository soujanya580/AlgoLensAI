
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ExplanationData, ProblemInput } from "../types";

// Local Caching Service
const CACHE_PREFIX = 'algolens_cache_';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

const AiCache = {
  get: (key: string): ExplanationData | null => {
    const cached = localStorage.getItem(CACHE_PREFIX + key);
    if (!cached) return null;
    const data = JSON.parse(cached) as ExplanationData;
    if (Date.now() - (data.timestamp || 0) > CACHE_EXPIRY) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return { ...data, isCached: true };
  },
  set: (key: string, data: ExplanationData) => {
    const payload = { ...data, timestamp: Date.now() };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(payload));
  }
};

export const generateExplanation = async (input: ProblemInput): Promise<ExplanationData> => {
  const cacheKey = btoa(`${input.problem}_${input.level}`).substring(0, 32);
  const cachedData = AiCache.get(cacheKey);
  if (cachedData) return cachedData;

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemPrompt = `
    You are AlgoLens, a world-class DSA tutor. Explain the concept: "${input.problem}" for a ${input.level} student.
    
    You MUST provide explanations in two distinct modes:
    1. SIMPLE MODE (ELI5): Use everyday analogies. Max 3 sentences. No jargon.
    2. TECHNICAL MODE: Detailed steps, complexity analysis, and implementation logic.
    
    CRITICAL: 
    - Output must be valid JSON.
    - Provide exactly 4 animation storyboard scenes.
    - Provide a full execution trace (pseudocode) for the visualizer.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: systemPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          simpleExplanation: { type: Type.STRING, description: "ELI5 version with simple analogies" },
          technicalExplanation: { type: Type.STRING, description: "Deep dive for technical understanding" },
          analogy: { type: Type.STRING },
          keyInsight: { type: Type.STRING },
          pattern: { type: Type.STRING },
          walkthrough: { type: Type.ARRAY, items: { type: Type.STRING } },
          pseudocode: { type: Type.ARRAY, items: { type: Type.STRING } },
          storyboard: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                visual: { type: Type.STRING },
                duration: { type: Type.STRING },
                narration: { type: Type.STRING },
                metaphor: { type: Type.STRING },
                transition: { type: Type.STRING }
              }
            }
          },
          interactiveSteps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                description: { type: Type.STRING },
                activeLine: { type: Type.NUMBER },
                arrayState: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                highlightIndices: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["description", "activeLine"]
            }
          },
          code: { type: Type.STRING, description: "Kotlin/Java implementation code" },
          complexity: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.STRING },
              space: { type: Type.STRING },
              timeScale: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } }
                }
              }
            }
          }
        },
        required: ["title", "simpleExplanation", "technicalExplanation", "analogy", "interactiveSteps", "code", "complexity"]
      }
    },
  });

  const result = JSON.parse(response.text || "{}") as ExplanationData;
  AiCache.set(cacheKey, result);
  return result;
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
      }
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch { return null; }
};
