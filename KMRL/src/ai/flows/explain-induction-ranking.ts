'use server';

/**
 * @fileOverview A flow to explain the AI-generated train induction ranking.
 *
 * - explainInductionRanking - A function that handles the explanation process.
 * - ExplainInductionRankingInput - The input type for the explainInductionRanking function.
 * - ExplainInductionRankingOutput - The return type for the explainInductionRanking function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainInductionRankingInputSchema = z.object({
  trainId: z.string().describe('The ID of the train to explain the ranking for.'),
  rankedList: z
    .array(z.object({trainId: z.string(), score: z.number(), reasons: z.array(z.string())}))
    .describe('The ranked list of trains from the induction run.'),
  trainsets: z.array(z.any()).describe('All trainset data.'),
  jobCards: z.array(z.any()).describe('All job card data.'),
  fitnessCerts: z.array(z.any()).describe('All fitness certificate data.'),
  brandingContracts: z.array(z.any()).describe('All branding contract data.'),
  mileageLogs: z.array(z.any()).describe('All mileage log data.'),
  cleaningSlots: z.array(z.any()).describe('All cleaning slot data.'),
  stablingBays: z.array(z.any()).describe('All stabling bay data.'),
});

export type ExplainInductionRankingInput = z.infer<typeof ExplainInductionRankingInputSchema>;

const ExplainInductionRankingOutputSchema = z.object({
  explanation: z.string().describe('A detailed explanation of why the train was ranked as it was.'),
});

export type ExplainInductionRankingOutput = z.infer<typeof ExplainInductionRankingOutputSchema>;

export async function explainInductionRanking(input: ExplainInductionRankingInput): Promise<ExplainInductionRankingOutput> {
  return explainInductionRankingFlow(input);
}

const explainInductionRankingPrompt = ai.definePrompt({
  name: 'explainInductionRankingPrompt',
  input: {schema: ExplainInductionRankingInputSchema},
  output: {schema: ExplainInductionRankingOutputSchema},
  prompt: `You are an expert railway operations analyst. You are provided with data about trainsets, job cards, fitness certificates, branding contracts, mileage logs, cleaning slots, and stabling bays. You are also provided with a ranked list of trains for induction.

  Your task is to explain why a specific train was ranked as it was in the induction run. Focus on the key factors that influenced the ranking, such as:

  - Maintenance requirements (open job cards)
  - Fitness certificate status (validity of certificates)
  - Branding contract priorities
  - Mileage since last service
  - Cleaning schedule adherence
  - Stabling bay availability

  Explain the ranking in a way that is easy for a supervisor to understand, highlighting the most important constraints and their impact on the decision.

  Here is the data:

  Train ID: {{trainId}}
  Ranked List: {{jsonStringify rankedList}}
  Trainsets: {{jsonStringify trainsets}}
  Job Cards: {{jsonStringify jobCards}}
  Fitness Certificates: {{jsonStringify fitnessCerts}}
  Branding Contracts: {{jsonStringify brandingContracts}}
  Mileage Logs: {{jsonStringify mileageLogs}}
  Cleaning Slots: {{jsonStringify cleaningSlots}}
  Stabling Bays: {{jsonStringify stablingBays}}

  Provide a concise and informative explanation of the train's ranking:
  `,
  config: {
    temperature: 0.5,
  },
});

const explainInductionRankingFlow = ai.defineFlow(
  {
    name: 'explainInductionRankingFlow',
    inputSchema: ExplainInductionRankingInputSchema,
    outputSchema: ExplainInductionRankingOutputSchema,
  },
  async input => {
    const {output} = await explainInductionRankingPrompt(input);
    return output!;
  }
);
