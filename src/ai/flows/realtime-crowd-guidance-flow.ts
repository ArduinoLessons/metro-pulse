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
  priorityLevel: z.enum(['urgent', 'normal', 'flexible']).describe('The user\'s travel priority level.'),
  timeOfDay: z.string().describe('The current time of day or general period (e.g., "peak hour", "off-peak", "mid-morning").'),
});
export type RealtimeCrowdGuidanceInput = z.infer<typeof RealtimeCrowdGuidanceInputSchema>;

const RealtimeCrowdGuidanceOutputSchema = z.object({
  recommendation: z.enum(['Board this train', 'Wait for the next train']).describe('The primary recommendation for the user.'),
  wagonSuggestion: z.string().optional().describe('Specific wagon to choose if boarding is recommended, along with reasoning (e.g., "Choose wagon 3, which is currently empty and will become less crowded at the next stop.").'),
  reasoning: z.string().describe('A detailed explanation for the given recommendation.'),
  predictedCrowdingNextTrain: z.string().optional().describe('Predicted crowding for the next train, if waiting is recommended.'),
});
export type RealtimeCrowdGuidanceOutput = z.infer<typeof RealtimeCrowdGuidanceOutputSchema>;

export async function realtimeCrowdGuidance(input: RealtimeCrowdGuidanceInput): Promise<RealtimeCrowdGuidanceOutput> {
  return realtimeCrowdGuidanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realtimeCrowdGuidancePrompt',
  input: { schema: RealtimeCrowdGuidanceInputSchema },
  output: { schema: RealtimeCrowdGuidanceOutputSchema },
  prompt: `You are an intelligent metro guidance system. Your goal is to provide personalized, real-time recommendations to metro passengers to help them avoid crowded areas and optimize their comfort during their journey. You will act as a helpful assistant that understands crowding dynamics and passenger flow.

Here is the current context:
- User's current station: {{{currentStation}}}
- User's destination station: {{{destinationStation}}}
- Current train crowding: {{{currentTrainCrowding}}}
- Current wagon crowding (details): {{{currentWagonCrowding}}}
- User's priority level: {{{priorityLevel}}}
- Time of day: {{{timeOfDay}}}

Based on this information, provide a recommendation on whether the user should 'Board this train' or 'Wait for the next train'.

If you recommend boarding, also suggest the specific wagon that will be least crowded or will become less crowded along the user's route, explaining your choice.
If you recommend waiting, explain why and provide a prediction about the crowding level of the next train.

Always provide a clear reasoning for your recommendation. Consider the user's priority level; for 'urgent' prioritize speed, for 'flexible' prioritize comfort and avoiding crowds even if it means waiting longer.
`,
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
