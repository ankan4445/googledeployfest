import { z } from "genkit";
import { ai } from "../ai.js";
import { PlannerInputSchema, DestinationInfoSchema } from "../schemas.js";

export const destinationExpertFlow = ai.defineFlow(
  {
    name: "destinationExpert",
    inputSchema: PlannerInputSchema,
    outputSchema: DestinationInfoSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      system: `You are an expert travel consultant with deep knowledge of destinations worldwide.
Provide accurate, practical information that helps travellers plan confidently.
Always tailor advice to the traveller's budget tier and interests.`,
      prompt: `Research the following destination and provide a comprehensive overview.

Destination: ${input.destination}
Travel dates: ${input.startDate} for ${input.durationDays} days
Budget tier: ${input.budget}
Traveller interests: ${input.interests.join(", ")}
Special requirements: ${input.specialRequirements || "none"}

Return structured destination intelligence including overview, weather, visa requirements,
local transport options, top highlights, cultural tips, and safety notes.`,
      output: { schema: DestinationInfoSchema },
    });
    return output!;
  }
);
