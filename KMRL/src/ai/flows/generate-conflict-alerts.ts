'use server';

/**
 * @fileOverview Generates conflict alerts and provides 'what-if' simulation capabilities.
 *
 * - generateConflictAlerts - A function that generates conflict alerts based on constraint violations.
 * - ConflictAlertsInput - The input type for the generateConflictAlerts function.
 * - ConflictAlertsOutput - The return type for the generateConflictAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConflictAlertsInputSchema = z.object({
  constraints: z
    .string()
    .describe('A list of constraints to consider for conflict detection.'),
  currentSchedule: z
    .string()
    .describe('The current train schedule as a JSON string.'),
  possibleOverrides: z
    .string()
    .describe(
      'Possible overrides to the schedule to simulate, as a JSON string.'
    ),
});
export type ConflictAlertsInput = z.infer<typeof ConflictAlertsInputSchema>;

const ConflictAlertsOutputSchema = z.object({
  alerts: z.array(
    z.object({
      message: z.string().describe('A description of the conflict.'),
      severity: z.enum(['high', 'medium', 'low']).describe('Severity level'),
      affectedTrains: z.array(z.string()).describe('List of train IDs affected'),
    })
  ).describe('A list of conflict alerts.'),
  simulationResults: z
    .string()
    .describe('The results of the what-if simulation.'),
});

export type ConflictAlertsOutput = z.infer<typeof ConflictAlertsOutputSchema>;

export async function generateConflictAlerts(
  input: ConflictAlertsInput
): Promise<ConflictAlertsOutput> {
  return generateConflictAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conflictAlertsPrompt',
  input: {schema: ConflictAlertsInputSchema},
  output: {schema: ConflictAlertsOutputSchema},
  prompt: `You are an AI assistant designed to generate conflict alerts for train schedules.

You are provided with a list of constraints, the current train schedule, and possible overrides.

Your task is to identify any conflicts that arise from the current schedule or the proposed overrides, and to provide a "what-if" simulation of the overrides.

Constraints: {{{constraints}}}
Current Schedule: {{{currentSchedule}}}
Possible Overrides: {{{possibleOverrides}}}

Generate a list of conflict alerts, including a message, severity (high, medium, or low), and a list of affected trains for each alert.

Also, provide a "what-if" simulation of the proposed overrides, and describe the results of the simulation.

Make sure to return the results as a JSON object.
`,
});

const generateConflictAlertsFlow = ai.defineFlow(
  {
    name: 'generateConflictAlertsFlow',
    inputSchema: ConflictAlertsInputSchema,
    outputSchema: ConflictAlertsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);