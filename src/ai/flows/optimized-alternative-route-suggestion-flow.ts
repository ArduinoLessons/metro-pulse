'use server';
/**
 * @fileOverview This file implements a Genkit flow for suggesting alternative metro routes or optimal departure times.
 *
 * - optimizedAlternativeRouteSuggestion - A function that provides alternative route or time suggestions to avoid congestion.
 * - OptimizedAlternativeRouteSuggestionInput - The input type for the optimizedAlternativeRouteSuggestion function.
 * - OptimizedAlternativeRouteSuggestionOutput - The return type for the optimizedAlternativeRouteSuggestion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AlternativeRouteSuggestionSchema = z.object({
  type: z.literal('route'),
  description: z.string().describe('Detailed description of the alternative route, including transfer points and modes of transport (e.g., "Take bus line 12 from Dərnəgül to 28 May station, then switch to the red metro line to İçərişəhər").'),
  congestionImpact: z.string().describe('Explanation of how this alternative route reduces congestion (e.g., "Significantly reduces exposure to peak crowd by bypassing the most congested section of the red line").'),
  timeImpact: z.string().describe('Estimated impact on total travel time (e.g., "adds an estimated 10 minutes to your journey", "saves 5 minutes if traffic is light").'),
  reasoning: z.string().describe('Why this specific alternative route is recommended, considering the user\'s priority (e.g., "Recommended for flexible commuters who prioritize comfort over minimal time increase").'),
});

const OptimalTimeSuggestionSchema = z.object({
  type: z.literal('time'),
  suggestedTime: z.string().describe('A suggested optimal departure time (e.g., "8:45 AM", "in 15 minutes").'),
  congestionImpact: z.string().describe('Explanation of how departing at this time reduces congestion (e.g., "Avoids the worst of the morning rush hour, leading to significantly fewer passengers on board").'),
  timeImpact: z.string().describe('Estimated impact on total travel time if departing at this time (e.g., "No direct time increase, just a later start", "May slightly increase overall travel time due to later arrival").'),
  reasoning: z.string().describe('Why this specific optimal departure time is recommended, considering the user\'s priority (e.g., "Ideal for normal priority users seeking a balance between convenience and comfort").'),
});

const OptimizedAlternativeRouteSuggestionInputSchema = z.object({
  startStation: z.string().describe('The user\'s starting metro station (e.g., "Dərnəgül").'),
  destinationStation: z.string().describe('The user\'s destination metro station (e.g., "İçərişəhər").'),
  currentRouteCongestion: z
    .string()
    .describe('A description of the current or predicted congestion level of the primary route (e.g., "heavily congested", "moderately crowded", "minor delays").'),
  priorityLevel: z.enum(['urgent', 'normal', 'flexible']).describe('The user\'s priority level for the journey: "urgent" (fastest), "normal" (balance), or "flexible" (most comfortable/least crowded).'),
});

export type OptimizedAlternativeRouteSuggestionInput = z.infer<typeof OptimizedAlternativeRouteSuggestionInputSchema>;

const OptimizedAlternativeRouteSuggestionOutputSchema = z.object({
  suggestions: z
    .array(z.union([AlternativeRouteSuggestionSchema, OptimalTimeSuggestionSchema]))
    .describe('An array of alternative route or optimal departure time suggestions.'),
  overallExplanation: z
    .string()
    .describe(
      'An overall explanation summarizing the recommendations and how they align with the user\'s priority level, highlighting the benefits of following the suggestions.'
    ),
});

export type OptimizedAlternativeRouteSuggestionOutput = z.infer<typeof OptimizedAlternativeRouteSuggestionOutputSchema>;

export async function optimizedAlternativeRouteSuggestion(
  input: OptimizedAlternativeRouteSuggestionInput
): Promise<OptimizedAlternativeRouteSuggestionOutput> {
  return optimizedAlternativeRouteSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizedAlternativeRouteSuggestionPrompt',
  input: { schema: OptimizedAlternativeRouteSuggestionInputSchema },
  output: { schema: OptimizedAlternativeRouteSuggestionOutputSchema },
  prompt: `You are an intelligent metro system assistant named MetroPulse, designed to help passengers avoid congestion.
A user is planning a journey from '{{{startStation}}}' to '{{{destinationStation}}}'.
The primary route is currently predicted to be '{{{currentRouteCongestion}}}'.
The user's priority for this journey is '{{{priorityLevel}}}'.

Based on this information, please provide alternative route or optimal departure time suggestions to help the user avoid congestion. For each suggestion, provide a detailed description, its impact on congestion and time, and the specific reasoning behind it. Finally, provide an overall explanation of how these suggestions align with the user's priority level and the benefits they offer.

Consider the user's 'priorityLevel':
- 'urgent': Focus on the quickest possible alternative, even if slightly less optimal in terms of crowding.
- 'normal': Balance between speed and comfort, suggesting reasonable alternatives.
- 'flexible': Prioritize avoiding congestion and comfort, even if it means a longer journey or later departure.

Please output your response strictly in the JSON format defined by the output schema, including the 'type' field for each suggestion.`,
});

const optimizedAlternativeRouteSuggestionFlow = ai.defineFlow(
  {
    name: 'optimizedAlternativeRouteSuggestionFlow',
    inputSchema: OptimizedAlternativeRouteSuggestionInputSchema,
    outputSchema: OptimizedAlternativeRouteSuggestionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
