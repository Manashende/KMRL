"use server";

import { optimizeTrainInduction, OptimizeTrainInductionInput } from '@/ai/flows/optimize-train-induction';
import { explainInductionRanking, ExplainInductionRankingInput } from '@/ai/flows/explain-induction-ranking';
import { askChatbotFlow, AskChatbotInput } from '@/ai/flows/ask-chatbot';
import type { InductionRun, RankedListItem } from './types';

export async function runOptimization(
  input: OptimizeTrainInductionInput,
  user: string
): Promise<InductionRun | { error: string }> {
  try {
    const result = await optimizeTrainInduction(input);

    if (!result || !result.rankedList) {
      console.error("AI service returned invalid data:", result);
      return { error: 'Failed to generate induction run due to invalid AI response.' };
    }

    const newRun: InductionRun = {
      runId: `run-${Date.now()}`,
      date: new Date().toISOString(),
      generationTime: new Date().toISOString(),
      algorithmVersion: process.env.ALG_VERSION || 'v1.0-genai',
      rankedList: result.rankedList.map((item: any): RankedListItem => ({
        trainId: item.trainId,
        score: item.score,
        reasons: item.reasons || [],
      })),
      conflicts: result.conflicts || [],
      createdBy: user,
      inputsSnapshot: result.inputsSnapshot,
    };

    return newRun;
  } catch (error) {
    console.error('Error running induction optimization:', error);
    return { error: 'An unexpected error occurred while generating the induction run.' };
  }
}

export async function getExplanation(
  input: ExplainInductionRankingInput
): Promise<{ explanation: string } | { error: string }> {
  try {
    const result = await explainInductionRanking(input);
    if (!result || !result.explanation) {
      console.error("AI service returned invalid explanation:", result);
      return { error: 'Failed to get explanation due to invalid AI response.' };
    }
    return { explanation: result.explanation };
  } catch (error) {
    console.error('Error getting explanation:', error);
    return { error: 'An unexpected error occurred while getting the explanation.' };
  }
}

export async function askChatbot(
    input: AskChatbotInput
): Promise<{ answer: string } | { error: string }> {
    try {
        const result = await askChatbotFlow(input);
        if (!result || !result.answer) {
            console.error("AI chatbot returned invalid response:", result);
            return { error: 'Failed to get answer due to invalid AI response.' };
        }
        return { answer: result.answer };
    } catch (error) {
        console.error('Error getting chatbot answer:', error);
        return { error: 'An unexpected error occurred while getting the answer.' };
    }
}
