import { z } from "genkit";

// ── Input ─────────────────────────────────────────────────────────────────────

export const PlannerInputSchema = z.object({
  destination: z.string().describe("City, region, or country to visit"),
  startDate: z.string().describe("Departure date in YYYY-MM-DD format"),
  durationDays: z.number().min(1).max(30).describe("Number of days for the trip"),
  budget: z.enum(["budget", "mid-range", "luxury"]).describe("Overall spending tier"),
  interests: z
    .array(z.string())
    .describe("Topics the traveller enjoys, e.g. history, food, hiking, art, nightlife"),
  travelersCount: z.number().min(1).default(1),
  specialRequirements: z
    .string()
    .optional()
    .describe("Dietary restrictions, accessibility needs, travelling with kids, etc."),
});
export type PlannerInput = z.infer<typeof PlannerInputSchema>;

// ── Destination Expert output ─────────────────────────────────────────────────

export const DestinationInfoSchema = z.object({
  overview: z.string().describe("2-3 sentence introduction to the destination"),
  bestTimeToVisit: z.string(),
  weatherDuringTrip: z.string().describe("Expected conditions for the given travel dates"),
  visaAndEntry: z.string().describe("Visa requirements for an average international visitor"),
  localTransport: z.array(
    z.object({
      mode: z.string(),
      tip: z.string(),
    })
  ),
  topHighlights: z.array(z.string()).describe("Must-see places or experiences"),
  culturalTips: z.array(z.string()).describe("Etiquette, customs, and things to know"),
  safetyNotes: z.string(),
});
export type DestinationInfo = z.infer<typeof DestinationInfoSchema>;

// ── Activity Planner output ───────────────────────────────────────────────────

export const ActivitySchema = z.object({
  time: z.string().describe("e.g. Morning, 9:00 AM, After lunch"),
  name: z.string(),
  description: z.string(),
  durationHours: z.number(),
  category: z.enum(["sightseeing", "food", "adventure", "culture", "relaxation", "shopping", "nightlife"]),
  estimatedCostPerPerson: z.string().describe("Rough cost in local currency or USD"),
  bookingTip: z.string().optional(),
});

export const DayPlanSchema = z.object({
  day: z.number(),
  date: z.string(),
  theme: z.string().describe("e.g. Arrival & Old Town, Coastal Exploration"),
  activities: z.array(ActivitySchema),
  lunchRecommendation: z.string(),
  dinnerRecommendation: z.string(),
  accommodation: z.string().describe("Neighbourhood or specific hotel suggestion"),
  movingTip: z.string().optional().describe("How to travel between activities"),
});
export type DayPlan = z.infer<typeof DayPlanSchema>;

export const ActivityPlanSchema = z.object({
  days: z.array(DayPlanSchema),
  packingList: z.array(z.string()),
});
export type ActivityPlan = z.infer<typeof ActivityPlanSchema>;

// ── Budget Advisor output ─────────────────────────────────────────────────────

export const BudgetBreakdownSchema = z.object({
  currency: z.string().describe("Local currency code, e.g. EUR, JPY, INR"),
  estimatedTotalUsd: z.object({
    low: z.number(),
    high: z.number(),
  }),
  categories: z.array(
    z.object({
      category: z.string(),
      estimatedUsdPerDay: z.number(),
      tips: z.string(),
    })
  ),
  moneyTips: z.array(z.string()).describe("Practical ways to save or avoid overspending"),
  tippingCulture: z.string(),
  paymentMethods: z.string().describe("Cash vs card prevalence"),
});
export type BudgetBreakdown = z.infer<typeof BudgetBreakdownSchema>;

// ── Final output ──────────────────────────────────────────────────────────────

export const FullItinerarySchema = z.object({
  destination: z.string(),
  travelDates: z.string(),
  destinationInfo: DestinationInfoSchema,
  activityPlan: ActivityPlanSchema,
  budgetBreakdown: BudgetBreakdownSchema,
  travelSummary: z.string().describe("Punchy 3-sentence summary of the whole trip"),
});
export type FullItinerary = z.infer<typeof FullItinerarySchema>;
