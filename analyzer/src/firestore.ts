import { Firestore } from "@google-cloud/firestore";
import type { FullAnalysis } from "./schemas.js";

let db: Firestore | null = null;

function getDb(): Firestore {
  if (!db) {
    db = new Firestore({ projectId: process.env.FIREBASE_PROJECT_ID || process.env.GCP_PROJECT_ID });
  }
  return db;
}

export async function persistAnalysis(analysis: FullAnalysis, problemStatement: string): Promise<string> {
  const firestore = getDb();
  const ref = await firestore.collection("hackathon-analyses").add({
    problemStatement,
    analysis,
    createdAt: new Date().toISOString(),
    event: "deployfest-2026",
  });
  return ref.id;
}
