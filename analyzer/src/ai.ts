import { genkit } from "genkit";
import { vertexAI, gemini15Pro } from "@genkit-ai/vertexai";

export const ai = genkit({
  plugins: [
    vertexAI({
      projectId: process.env.GCP_PROJECT_ID!,
      location: process.env.GCP_LOCATION || "us-central1",
    }),
  ],
  model: gemini15Pro,
});
