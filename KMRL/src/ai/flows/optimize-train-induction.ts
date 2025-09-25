
'use server';

/**
 * @fileOverview A train induction optimization AI agent.
 *
 * - optimizeTrainInduction - A function that handles the train induction optimization process.
 * - OptimizeTrainInductionInput - The input type for the optimizeTrainInduction function.
 * - OptimizeTrainInductionOutput - The return type for the optimizeTrainInduction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeTrainInductionInputSchema = z.object({
  trainsets: z.array(z.any()).describe('An array of trainset objects.'),
  openJobCards: z.array(z.any()).describe('An array of open job card objects.'),
  fitnessCerts: z.array(z.any()).describe('An array of fitness certificate objects.'),
  brandingContracts: z.array(z.any()).describe('An array of branding contract objects.'),
  mileageLogs: z.array(z.any()).describe('An array of mileage log objects.'),
  cleaningSlots: z.array(z.any()).describe('An array of cleaning slot objects.'),
  stablingBays: z.array(z.any()).describe('An array of stabling bay objects.'),
  // Simulation parameters
  fleetRequirement: z.number().optional().describe('The number of trains required for the next day.'),
  mileageVariance: z.number().optional().describe('The maximum mileage variance to allow for balancing fleet usage.'),
  expiredCertTrainId: z.string().optional().describe('A train ID to simulate an expired fitness certificate for.'),
  blockedBayId: z.string().optional().describe('A stabling bay ID to simulate as blocked or unavailable.'),
  brandingWeight: z.number().optional().describe('A weight (0-100) to prioritize trains with branding contracts. Higher is more important.'),
});

export type OptimizeTrainInductionInput = z.infer<typeof OptimizeTrainInductionInputSchema>;

const RankedListItemSchema = z.object({
  trainId: z.string().describe('The ID of the train.'),
  score: z.number().describe('The score of the train for induction.'),
  reasons: z.array(z.string()).describe('The reasons for the train being ranked as such.'),
});

const OptimizeTrainInductionOutputSchema = z.object({
  rankedList: z.array(RankedListItemSchema).describe('A ranked list of train IDs for induction, with scores and reasons.'),
  conflicts: z.array(z.any()).describe('An array of any conflicts encountered during the optimization process.'),
  inputsSnapshot: z.object({
    summaryCounts: z.object({
      trainsets: z.number().describe('The number of trainsets considered.'),
    }).describe('Summary counts of the input data.'),
  }).describe('A snapshot of the input data used for the optimization run.'),
});

export type OptimizeTrainInductionOutput = z.infer<typeof OptimizeTrainInductionOutputSchema>;

export async function optimizeTrainInduction(input: OptimizeTrainInductionInput): Promise<OptimizeTrainInductionOutput> {
  return optimizeTrainInductionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeTrainInductionPrompt',
  input: {schema: OptimizeTrainInductionInputSchema},
  output: {schema: OptimizeTrainInductionOutputSchema},
  prompt: `You are an expert in railway logistics, specializing in optimizing train induction schedules. Your primary goal is to generate a ranked list of trains for service.

You MUST adhere to the following instructions:

1.  **Analyze Base Data:** Start by analyzing the base data provided for all trainsets, job cards, fitness certificates, etc.
2.  **Apply Simulation Parameters OVER Base Data:** If simulation parameters are provided, they are OVERRIDES and must be strictly followed. They take precedence over the base data.
    -   **Fleet Requirement:** If {{fleetRequirement}} is specified, ensure the top-ranked trains meet this operational need.
    -   **Branding Weight:** The branding priority weight is {{brandingWeight}} on a 0-100 scale. A high value means you MUST heavily prioritize trains with active branding contracts. A low value means you should deprioritize them.
    -   **Mileage Variance:** If a mileage variance of {{mileageVariance}} km is set, attempt to balance fleet usage by penalizing trains that would exceed this variance.
    -   **Expired Certificate:** If train {{expiredCertTrainId}} is specified, you MUST treat it as having an expired fitness certificate, significantly lowering its score and ranking.
    -   **Blocked Stabling Bay:** If bay {{blockedBayId}} is blocked, any train currently in that bay is unavailable for service and MUST be ranked at the absolute bottom with a score near zero.
3.  **Generate Ranked List:** Produce a ranked list of ALL trains. Each train must have a score and a list of reasons for its rank.
4.  **Assign Reasons based on Score:**
    -   Score >= 80: Add "Recommended for Service".
    -   Score 40-79: Add "Send to Standby".
    -   Score < 40: Add "Requires Maintenance".
5.  **Identify Conflicts:** Based on your final ranking and the constraints, identify any operational conflicts (e.g., not enough service-ready trains to meet the fleet requirement).

**Base Data:**
Trainsets: {{{jsonStringify trainsets}}}
Open Job Cards: {{{jsonStringify openJobCards}}}
Fitness Certificates: {{{jsonStringify fitnessCerts}}}
Branding Contracts: {{{jsonStringify brandingContracts}}}
Mileage Logs: {{{jsonStringify mileageLogs}}}
Cleaning Slots: {{{jsonStringify cleaningSlots}}}
Stabling Bays: {{{jsonStringify stablingBays}}}

**Simulation Parameters (Overrides):**
- Fleet Requirement for Tomorrow: {{fleetRequirement}} trains.
- Branding Priority Weight: {{brandingWeight}}.
- Max Mileage Variance: {{mileageVariance}} km.
- Simulate Expired Certificate for Train: {{expiredCertTrainId}}.
- Simulate Blocked Stabling Bay: {{blockedBayId}}.

Now, generate the optimized schedule according to these strict instructions.`,
});

const optimizeTrainInductionFlow = ai.defineFlow(
  {
    name: 'optimizeTrainInductionFlow',
    inputSchema: OptimizeTrainInductionInputSchema,
    outputSchema: OptimizeTrainInductionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
