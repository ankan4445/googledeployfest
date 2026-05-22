import { z } from "genkit";

// ── Input ────────────────────────────────────────────────────────────────────

export const AnalyzerInputSchema = z.object({
  problemStatement: z.string().describe("The raw problem statement revealed at the hackathon"),
  teamSize: z.number().default(4),
  buildHours: z.number().default(7),
});
export type AnalyzerInput = z.infer<typeof AnalyzerInputSchema>;

// ── Agent outputs ─────────────────────────────────────────────────────────────

export const ProblemAnalysisSchema = z.object({
  oneLiner: z.string().describe("One sentence summary of the core problem"),
  domain: z.string().describe("Domain category (e.g. healthcare, fintech, productivity)"),
  coreObjective: z.string(),
  keyRequirements: z.array(z.string()),
  impliedConstraints: z.array(z.string()),
  successMetrics: z.array(z.string()).describe("What the judges will look for"),
  complexity: z.enum(["low", "medium", "high"]),
});
export type ProblemAnalysis = z.infer<typeof ProblemAnalysisSchema>;

export const TechRecommendationSchema = z.object({
  primaryModel: z.string().describe("Gemini model variant to use"),
  architecture: z.enum(["single-agent", "multi-agent", "rag", "hybrid"]),
  gcpServices: z.array(
    z.object({
      service: z.string(),
      role: z.string(),
      required: z.boolean(),
    })
  ),
  useFirebase: z.boolean(),
  firebaseReason: z.string().optional(),
  agentDesign: z.array(
    z.object({
      agentName: z.string(),
      responsibility: z.string(),
      tools: z.array(z.string()),
    })
  ),
  alternativeApproach: z.string().describe("Simpler fallback if time runs short"),
});
export type TechRecommendation = z.infer<typeof TechRecommendationSchema>;

export const FeatureSchema = z.object({
  name: z.string(),
  description: z.string(),
  tier: z.enum(["must-have", "should-have", "nice-to-have"]),
  estimatedMinutes: z.number(),
  owner: z.string().describe("Which team member role should own this"),
});

export const ImplementationPlanSchema = z.object({
  features: z.array(FeatureSchema),
  phases: z.array(
    z.object({
      phase: z.string(),
      timeBlock: z.string().describe("e.g. 9:45–11:00"),
      tasks: z.array(z.string()),
      milestone: z.string().describe("What is visibly working at end of this phase"),
      assignedTo: z.array(z.string()),
    })
  ),
  demoScript: z.object({
    hook: z.string().describe("Opening line to grab judges' attention"),
    problemStatement: z.string().describe("30-second problem framing"),
    solutionWalkthrough: z.array(z.string()).describe("Demo steps to show"),
    technicalHighlight: z.string().describe("Key GCP/AI feature to emphasize"),
    closingImpact: z.string().describe("Why this matters / impact statement"),
  }),
});
export type ImplementationPlan = z.infer<typeof ImplementationPlanSchema>;

export const RiskAssessmentSchema = z.object({
  risks: z.array(
    z.object({
      risk: z.string(),
      likelihood: z.enum(["low", "medium", "high"]),
      impact: z.enum(["low", "medium", "high"]),
      mitigation: z.string(),
      fallback: z.string(),
    })
  ),
  criticalPath: z.array(z.string()).describe("Tasks that MUST complete for a working demo"),
  timeBufferAdvice: z.string(),
});
export type RiskAssessment = z.infer<typeof RiskAssessmentSchema>;

// ── Final output ──────────────────────────────────────────────────────────────

export const FullAnalysisSchema = z.object({
  problemAnalysis: ProblemAnalysisSchema,
  techRecommendation: TechRecommendationSchema,
  implementationPlan: ImplementationPlanSchema,
  riskAssessment: RiskAssessmentSchema,
  winningAngle: z.string().describe("The single biggest differentiator that can win this hackathon"),
});
export type FullAnalysis = z.infer<typeof FullAnalysisSchema>;
