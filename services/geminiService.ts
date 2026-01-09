import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AssessmentResult, Curriculum, Lesson, ScoreBreakdown } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_FAST = 'gemini-3-flash-preview';
const MODEL_REASONING = 'gemini-3-pro-preview';

/**
 * Generates an IELTS Task 2 Prompt
 */
export const generateAssessmentPrompt = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: "Generate a challenging IELTS Writing Task 2 prompt on a topic related to technology, education, or society. Return only the prompt text, no formatting or extra words.",
    });
    return response.text?.trim() || "Discuss the advantages and disadvantages of online education.";
  } catch (error) {
    console.error("Error generating prompt", error);
    return "Some people believe that the best way to solve environmental problems is to increase the price of fuel. To what extent do you agree or disagree?";
  }
};

/**
 * Evaluates the essay based on IELTS criteria
 */
export const evaluateEssay = async (prompt: string, essay: string): Promise<AssessmentResult> => {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      bandScore: { type: Type.NUMBER, description: "Overall IELTS Band Score (0-9, 0.5 increments)" },
      cefrLevel: { type: Type.STRING, description: "CEFR Level estimate (e.g., B2, C1)" },
      breakdown: {
        type: Type.OBJECT,
        properties: {
          taskResponse: { type: Type.NUMBER },
          coherenceCohesion: { type: Type.NUMBER },
          lexicalResource: { type: Type.NUMBER },
          grammaticalRange: { type: Type.NUMBER },
        },
        required: ["taskResponse", "coherenceCohesion", "lexicalResource", "grammaticalRange"]
      },
      summary: { type: Type.STRING, description: "A brief summary of the performance." },
      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
      essayReview: { type: Type.STRING, description: "Detailed Markdown feedback reviewing specific sentences." }
    },
    required: ["bandScore", "cefrLevel", "breakdown", "summary", "strengths", "weaknesses", "essayReview"]
  };

  const response = await ai.models.generateContent({
    model: MODEL_REASONING,
    contents: `
      Act as a strict Senior IELTS Examiner. 
      Prompt: "${prompt}"
      Student Essay: "${essay}"
      
      Evaluate this essay strictly according to the public IELTS Writing Band Descriptors.
      Provide a precise band score (e.g. 6.0, 6.5, 7.0).
      Identify specific strengths and weaknesses.
      Provide a detailed review in Markdown format where you quote the student's text and offer corrections or improvements.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
    }
  });

  const json = JSON.parse(response.text || "{}");
  return json as AssessmentResult;
};

/**
 * Creates a personalized curriculum based on assessment
 */
export const createCurriculum = async (assessment: AssessmentResult): Promise<Curriculum> => {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      currentLevel: { type: Type.STRING },
      targetLevel: { type: Type.STRING },
      modules: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            focusArea: { type: Type.STRING, enum: ["Task Response", "Cohesion", "Vocabulary", "Grammar"] },
            completed: { type: Type.BOOLEAN },
            prompt: { type: Type.STRING, description: "A practice prompt specific to this lesson goal." }
          },
          required: ["id", "title", "description", "focusArea", "completed", "prompt"]
        }
      }
    },
    required: ["currentLevel", "targetLevel", "modules"]
  };

  const response = await ai.models.generateContent({
    model: MODEL_REASONING,
    contents: `
      The student has just completed an IELTS assessment.
      Current Band: ${assessment.bandScore} (${assessment.cefrLevel}).
      Weaknesses: ${assessment.weaknesses.join(", ")}.
      Target: Band 7.5+ (C1/C2).

      Create a 5-step curriculum to help them bridge the gap.
      If they are already C1, focus on advanced stylistic nuances to reach Band 8.5/9.
      Ensure lessons focus on their specific weaknesses identified.
      Provide a specific prompt for each lesson that exercises that skill.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  const json = JSON.parse(response.text || "{}");
  return json as Curriculum;
};