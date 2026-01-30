
import { GoogleGenAI, Type } from "@google/genai";
import { WaveTopic, QuizQuestion } from "../types";

// Always use a named parameter for apiKey and use process.env.API_KEY directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a senior Physics Professor specializing in Wave Mechanics.
Your task is to generate challenging, multi-step conceptual or computational physics questions.
Topics: Standing waves in strings, sound waves (pipes), microwaves (standing waves/speed of light), and superposition principles.

For MCQ: Provide 4 distinct options.
For OPEN: The answer should be a specific numerical value (with units) or a concise conceptual phrase.
Focus on:
1. Relationships between frequency, wavelength, and speed.
2. Harmonics and nodes/antinodes.
3. Path difference and interference.
4. Real-world applications like microwave ovens or musical instruments.
`;

export const generateQuestion = async (topic: WaveTopic): Promise<QuizQuestion> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Generate a difficult ${topic} physics question for a 3D FPS game. Use MCQ or OPEN type randomly. Ensure multi-step thinking is required.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['MCQ', 'OPEN'] },
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          correctAnswer: { type: Type.STRING },
          explanation: { type: Type.STRING },
          points: { type: Type.NUMBER }
        },
        required: ['id', 'type', 'question', 'correctAnswer', 'explanation', 'points']
      }
    }
  });

  // Extract generated text directly from the response property and parse it.
  const jsonStr = response.text?.trim() || '{}';
  return JSON.parse(jsonStr);
};

export const validateOpenAnswer = async (question: string, correctAnswer: string, userAnswer: string): Promise<{ isCorrect: boolean; feedback: string }> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Question: ${question}\nCorrect Answer Reference: ${correctAnswer}\nUser's Answer: ${userAnswer}\nCompare them. Is the user's answer scientifically accurate and close enough? Provide JSON with 'isCorrect' (boolean) and 'feedback' (string).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isCorrect: { type: Type.BOOLEAN },
          feedback: { type: Type.STRING }
        },
        required: ['isCorrect', 'feedback']
      }
    }
  });

  // Extract generated text directly from the response property and parse it.
  const jsonStr = response.text?.trim() || '{"isCorrect": false, "feedback": "Validation failed."}';
  return JSON.parse(jsonStr);
};
