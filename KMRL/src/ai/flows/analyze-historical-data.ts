'use server';

/**
 * @fileOverview A flow for analyzing historical data to improve forecasting accuracy.
 *
 * - analyzeHistoricalData - A function that analyzes historical data to improve forecasting accuracy.
 * - AnalyzeHistoricalDataInput - The input type for the analyzeHistoricalData function.
 * - AnalyzeHistoricalDataOutput - The return type for the analyzeHistoricalData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeHistoricalDataInputSchema = z.object({
  historicalData: z.string().describe('Historical data related to train operations, including fitness certificates, job-card status, branding priorities, mileage balancing, cleaning & detailing slots, and stabling geometry.'),
  currentForecast: z.string().describe('The current forecast for train induction planning and scheduling.'),
});
export type AnalyzeHistoricalDataInput = z.infer<typeof AnalyzeHistoricalDataInputSchema>;

const AnalyzeHistoricalDataOutputSchema = z.object({
  improvedForecast: z.string().describe('An improved forecast for train induction planning and scheduling based on the analysis of historical data.'),
  insights: z.string().describe('Insights gained from the historical data analysis, including factors that influenced previous outcomes and recommendations for future planning.'),
});
export type AnalyzeHistoricalDataOutput = z.infer<typeof AnalyzeHistoricalDataOutputSchema>;

export async function analyzeHistoricalData(input: AnalyzeHistoricalDataInput): Promise<AnalyzeHistoricalDataOutput> {
  return analyzeHistoricalDataFlow(input);
}

const analyzeHistoricalDataPrompt = ai.definePrompt({
  name: 'analyzeHistoricalDataPrompt',
  input: {schema: AnalyzeHistoricalDataInputSchema},
  output: {schema: AnalyzeHistoricalDataOutputSchema},
  prompt: `You are an expert operations manager at Kochi Metro Rail Limited (KMRL), responsible for optimizing train induction planning and scheduling.

  Analyze the provided historical data and the current forecast to identify patterns, trends, and areas for improvement.

  Historical Data:
  {{historicalData}}

  Current Forecast:
  {{currentForecast}}

  Based on your analysis, provide an improved forecast and highlight key insights that can help optimize long-term fleet management.

  Consider factors such as service readiness, reliability, cost, and branding exposure when formulating your improved forecast and insights.
  `,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const analyzeHistoricalDataFlow = ai.defineFlow(
  {
    name: 'analyzeHistoricalDataFlow',
    inputSchema: AnalyzeHistoricalDataInputSchema,
    outputSchema: AnalyzeHistoricalDataOutputSchema,
  },
  async input => {
    const {output} = await analyzeHistoricalDataPrompt(input);
    return output!;
  }
);