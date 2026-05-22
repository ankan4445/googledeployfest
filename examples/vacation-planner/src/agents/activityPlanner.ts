import { z } from "genkit";
import { ai } from "../ai.js";
import { DestinationInfoSchema, PlannerInputSchema, ActivityPlanSchema } from "../schemas.js";

const ActivityPlannerInputSchema = z.object({
  plannerInput: PlannerInputSchema,
  destinationInfo: DestinationInfoSchema,
});

export const activityPlannerFlow = ai.defineFlow(
  {
    name: "activityPlanner",
    inputSchema: ActivityPlannerInputSchema,
    outputSchema: ActivityPlanSchema,
  },
  async ({ plannerInput, destinationInfo }) => {
    const { output } = await ai.generate({
      system: `You are a meticulous itinerary designer who crafts day-by-day travel plans.
You balance popular highlights with hidden gems, respect the traveller's interests and budget,
and always ensure activities within a day are geographically sensible (minimal backtracking).
Include meal recommendations that match the local food scene and budget tier.`,
      prompt: `Design a ${plannerInput.durationDays}-day itinerary for ${plannerInput.destination}.

Trip details:
- Start date: ${plannerInput.startDate}
- Travellers: ${plannerInput.travelersCount}
- Budget tier: ${plannerInput.budget}
- Interests: ${plannerInput.interests.join(", ")}
- Special requirements: ${plannerInput.specialRequirements || "none"}

Destination highlights to weave in: ${destinationInfo.topHighlights.join(", ")}
Local transport options: ${destinationInfo.localTransport.map((t) => t.mode).join(", ")}

Rules:
- Day 1 must account for arrival fatigue — keep it light.
- Last day must end early enough to make a flight/departure.
- Group nearby attractions on the same day.
- Vary the pace: mix active mornings with relaxed afternoons when possible.
- Include a packing list suited to the destination and activities planned.

Return a full day-by-day plan with activities, meals, accommodation neighbourhood, and a packing list.`,
      output: { schema: ActivityPlanSchema },
    });
    return output!;
  }
);
