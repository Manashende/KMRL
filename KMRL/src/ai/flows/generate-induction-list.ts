'use server';

/**
 * @fileOverview AI agent for generating a ranked induction list of trainsets with explainable reasoning and conflict alerts.
 *
 * - generateInductionList - A function that generates a ranked induction list of trainsets.
 * - GenerateInductionListInput - The input type for the generateInductionList function.
 * - GenerateInductionListOutput - The return type for the generateInductionList function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TrainsetDataSchema = z.object({
  trainsetId: z.string().describe('The unique identifier of the trainset.'),
  fitnessCertificates: z.object({
    rollingStockValidUntil: z.string().describe('Rolling Stock fitness certificate validity date.'),
    signallingValidUntil: z.string().describe('Signalling fitness certificate validity date.'),
    telecomValidUntil: z.string().describe('Telecom fitness certificate validity date.'),
  }).describe('Fitness certificate details.'),
  jobCardStatus: z.string().describe('The status of job cards (open/closed) from IBM Maximo.'),
  brandingPriority: z.string().describe('Contractual branding commitments for exterior wrap exposure.'),
  mileage: z.number().describe('Kilometer allocation to equalize wear.'),
  cleaningSlotAvailable: z.boolean().describe('Availability of cleaning and detailing slots.'),
  stablingGeometry: z.string().describe('Physical bay position to minimize shunting.'),
});

const GenerateInductionListInputSchema = z.object({
  trainsets: z.array(TrainsetDataSchema).describe('Array of trainset data.'),
  constraints: z.object({
    serviceReadiness: z.string().describe('Rules and priorities for service readiness.'),
    reliability: z.string().describe('Rules and priorities for trainset reliability.'),
    cost: z.string().describe('Rules and priorities for cost optimization.'),
    brandingExposure: z.string().describe('Rules and priorities for branding exposure.'),
  }).describe('Constraints for the induction planning.'),
});

export type GenerateInductionListInput = z.infer<typeof GenerateInductionListInputSchema>;

const RankedTrainsetDataSchema = TrainsetDataSchema.extend({
  rank: z.number().describe('The rank of the trainset for induction.'),
  reasoning: z.string().describe('The reasoning behind the assigned rank.'),
  conflictAlerts: z.array(z.string()).describe('Any conflict alerts associated with the trainset.'),
});

const GenerateInductionListOutputSchema = z.object({
  rankedInductionList: z.array(RankedTrainsetDataSchema).describe('A ranked list of trainsets for induction with reasoning and conflict alerts.'),
  whatIfSimulation: z.string().describe('A summary of the what-if simulation results.'),
});

export type GenerateInductionListOutput = z.infer<typeof GenerateInductionListOutputSchema>;

export async function generateInductionList(input: GenerateInductionListInput): Promise<GenerateInductionListOutput> {
  return generateInductionListFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInductionListPrompt',
  input: {schema: GenerateInductionListInputSchema},
  output: {schema: GenerateInductionListOutputSchema},
  prompt: `You are an expert in train induction planning and scheduling for metro rail systems.

  Given the following trainset data and constraints, generate a ranked induction list with explainable reasoning, conflict alerts, and a summary of "what-if" simulation results.

  Trainset Data:
  {{#each trainsets}}
  - Trainset ID: {{this.trainsetId}}
    - Fitness Certificates: Rolling Stock Valid Until: {{this.fitnessCertificates.rollingStockValidUntil}}, Signalling Valid Until: {{this.fitnessCertificates.signallingValidUntil}}, Telecom Valid Until: {{this.fitnessCertificates.telecomValidUntil}}
    - Job Card Status: {{this.jobCardStatus}}
    - Branding Priority: {{this.brandingPriority}}
    - Mileage: {{this.mileage}}
    - Cleaning Slot Available: {{this.cleaningSlotAvailable}}
    - Stabling Geometry: {{this.stablingGeometry}}
  {{/each}}

  Constraints:
  - Service Readiness: {{constraints.serviceReadiness}}
  - Reliability: {{constraints.reliability}}
  - Cost: {{constraints.cost}}
  - Branding Exposure: {{constraints.brandingExposure}}

  Generate a ranked list of trainsets, with the highest priority trainset listed first. For each trainset, explain the reasoning behind its ranking and list any conflict alerts. Also, include a summary of the "what-if" simulation results, considering potential changes to the constraints or trainset data.

  Output the ranked induction list in JSON format.
  `,
});

const generateInductionListFlow = ai.defineFlow(
  {
    name: 'generateInductionListFlow',
    inputSchema: GenerateInductionListInputSchema,
    outputSchema: GenerateInductionListOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);