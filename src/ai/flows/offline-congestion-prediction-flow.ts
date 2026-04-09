'use server';
/**
 * @fileOverview An AI agent that provides offline congestion predictions for metro routes.
 *
 * - offlineCongestionPrediction - A function that handles the offline congestion prediction process.
 * - OfflineCongestionPredictionInput - The input type for the offlineCongestionPrediction function.
 * - OfflineCongestionPredictionOutput - The return type for the offlineCongestionPrediction function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const OfflineCongestionPredictionInputSchema = z.object({
  startStation: z.string().describe('The starting metro station for the journey.'),
  destinationStation: z.string().describe('The destination metro station for the journey.'),
  currentTime: z.string().describe('The current time of day for the prediction (e.g., "08:30 AM").'),
  currentDay: z.string().describe('The current day of the week for the prediction (e.g., "Monday").'),
});
export type OfflineCongestionPredictionInput = z.infer<typeof OfflineCongestionPredictionInputSchema>;

const OfflineCongestionPredictionOutputSchema = z.object({
  congestionLevel: z.enum(['low', 'medium', 'high', 'very high']).describe('The predicted congestion level.'),
  confidenceScore: z.string().describe('A descriptive confidence score for the prediction (e.g., "High Confidence", "Medium Confidence").'),
  explanation: z.string().describe('A brief explanation of how the prediction was derived, typically based on historical patterns.'),
});
export type OfflineCongestionPredictionOutput = z.infer<typeof OfflineCongestionPredictionOutputSchema>;

export async function offlineCongestionPrediction(input: OfflineCongestionPredictionInput): Promise<OfflineCongestionPredictionOutput> {
  return offlineCongestionPredictionFlow(input);
}

const offlineCongestionPredictionPrompt = ai.definePrompt({
  name: 'offlineCongestionPredictionPrompt',
  input: { schema: OfflineCongestionPredictionInputSchema },
  output: { schema: OfflineCongestionPredictionOutputSchema },
  prompt: `You are an AI assistant specialized in predicting metro congestion levels based on historical data and general public transit patterns. The user is currently offline and needs a prediction for their metro journey.

Provide a congestion prediction for a journey from {{{startStation}}} to {{{destinationStation}}} on a {{{currentDay}}} at approximately {{{currentTime}}}.

When generating your response, consider typical peak hours, commute patterns, and general historical data for metro systems. Remember, you are working offline, so your predictions are based on generalized knowledge, not real-time data.

Your output MUST be a JSON object matching the OfflineCongestionPredictionOutputSchema. Ensure the 'explanation' clearly states that the prediction is based on historical patterns and general knowledge due to offline mode.
`,
});

const offlineCongestionPredictionFlow = ai.defineFlow(
  {
    name: 'offlineCongestionPredictionFlow',
    inputSchema: OfflineCongestionPredictionInputSchema,
    outputSchema: OfflineCongestionPredictionOutputSchema,
  },
  async (input) => {
    const { output } = await offlineCongestionPredictionPrompt(input);
    return output!;
  }
);
