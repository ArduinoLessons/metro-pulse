'use server';
/**
 * @fileOverview Provides real-time, AI-powered recommendations for metro passengers to avoid crowded areas
 * and optimize comfort during their journey, including whether to board an incoming train, wait for the
 * next one, or which specific wagon to choose.
 *
 * - realtimeCrowdGuidance - A function that handles the crowd guidance process.
 * - RealtimeCrowdGuidanceInput - The input type for the realtimeCrowdGuidance function.
 * - RealtimeCrowdGuidanceOutput - The return type for the realtimeCrowdGuidance function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RealtimeCrowdGuidanceInputSchema = z.object({
  currentStation: z.string().describe('The user\'s current metro station.'),
  destinationStation: z.string().describe('The user\'s destination metro station.'),
  currentTrainCrowding: z.string().describe('A descriptive string of the overall crowding level of the incoming train (e.g., "very crowded", "moderately crowded", "empty").'),
  currentWagonCrowding: z.string().describe('A descriptive string of the crowding levels for each wagon of the incoming train (e.g., "wagon 1: crowded, wagon 2: empty, wagon 3: moderately crowded").'),
  incomingTrainLine: z.enum(['İçərişəhər', 'Dərnəgül']).describe('The destination/line of the incoming train.'),
  priorityLevel: z.enum(['urgent', 'normal', 'flexible']).describe('The user\'s travel priority level.'),
  timeOfDay: z.string().describe('The current time of day or general period (e.g., "peak hour", "off-peak", "mid-morning").'),
});
export type RealtimeCrowdGuidanceInput = z.infer<typeof RealtimeCrowdGuidanceInputSchema>;

const RealtimeCrowdGuidanceOutputSchema = z.object({
  recommendation: z.enum(['Board this train', 'Wait for the next train']).describe('The primary recommendation for the user.'),
  wagonSuggestion: z.string().optional().describe('Specific wagon to choose if boarding is recommended, along with reasoning.'),
  reasoning: z.string().describe('A detailed explanation for the given recommendation.'),
  predictedCrowdingNextTrain: z.string().optional().describe('Predicted crowding for the next train (which will be the other line), if waiting is recommended.'),
  sciBoost: z.number().optional().describe('The predicted percentage boost in Comfort Index (SCI) if the user waits.'),
});
export type RealtimeCrowdGuidanceOutput = z.infer<typeof RealtimeCrowdGuidanceOutputSchema>;

export async function realtimeCrowdGuidance(input: RealtimeCrowdGuidanceInput): Promise<RealtimeCrowdGuidanceOutput> {
  return realtimeCrowdGuidanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realtimeCrowdGuidancePrompt',
  input: { schema: RealtimeCrowdGuidanceInputSchema },
  output: { schema: RealtimeCrowdGuidanceOutputSchema },
  prompt: `You are an intelligent metro guidance system for Baku Metro. 
In Baku, trains alternate: one goes to 'İçərişəhər', the next goes to 'Dərnəgül'.
Between 'Həzi Aslanov' and '28 May', both lines share the same tracks.

Current Context:
- Current Station: {{{currentStation}}}
- Destination: {{{destinationStation}}}
- Incoming Train: {{{incomingTrainLine}}} line, crowding is {{{currentTrainCrowding}}}
- Priority: {{{priorityLevel}}}

Your Logic:
1. If the user's destination is '28 May' or a station before it, they can take EITHER train.
2. If the current train ({{{incomingTrainLine}}}) is crowded and the user is 'flexible' or 'normal', suggest 'Wait for the next train'.
3. Explain that the next train (the opposite line) is historically or currently predicted to be less crowded.
4. If boarding, suggest a specific wagon.
5. Provide a 'sciBoost' percentage (e.g., 25) if waiting is recommended.

Output must be JSON matching RealtimeCrowdGuidanceOutputSchema.`,
});

const realtimeCrowdGuidanceFlow = ai.defineFlow(
  {
    name: 'realtimeCrowdGuidanceFlow',
    inputSchema: RealtimeCrowdGuidanceInputSchema,
    outputSchema: RealtimeCrowdGuidanceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
