'use server';

/**
 * @fileOverview A flow for an informational chatbot about train data.
 *
 * - askChatbotFlow - A function that handles the chatbot query.
 * - AskChatbotInput - The input type for the askChatbotFlow function.
 * - AskChatbotOutput - The return type for the askChatbotFlow function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AskChatbotInputSchema = z.object({
  query: z.string().describe("The user's question about the train data."),
  trainsets: z.array(z.any()).describe('All trainset data.'),
  jobCards: z.array(z.any()).describe('All job card data.'),
  fitnessCerts: z.array(z.any()).describe('All fitness certificate data.'),
});
export type AskChatbotInput = z.infer<typeof AskChatbotInputSchema>;

const AskChatbotOutputSchema = z.object({
  answer: z.string().describe("The chatbot's answer to the user's query."),
});
export type AskChatbotOutput = z.infer<typeof AskChatbotOutputSchema>;

const askChatbotPrompt = ai.definePrompt({
  name: 'askChatbotPrompt',
  input: {schema: AskChatbotInputSchema},
  output: {schema: AskChatbotOutputSchema},
  prompt: `You are a helpful assistant for the Kochi Metro Decision Support System. Your role is to answer questions based ONLY on the data provided below. Be concise and clear in your answers.

  Available Data:
  Trainsets: {{{jsonStringify trainsets}}}
  Job Cards: {{{jsonStringify jobCards}}}
  Fitness Certificates: {{{jsonStringify fitnessCerts}}}

  User Query: {{{query}}}

  Based on the data, provide an answer to the user's query. If the data does not contain the answer, say "I do not have information on that."
  `,
  config: {
    temperature: 0.2,
  },
});

export async function askChatbotFlow(input: AskChatbotInput): Promise<AskChatbotOutput> {
  const {output} = await askChatbotPrompt(input);
  return output!;
}