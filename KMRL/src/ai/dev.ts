import { config } from 'dotenv';
config();

import '@/ai/flows/optimize-train-induction.ts';
import '@/ai/flows/explain-induction-ranking.ts';
import '@/ai/flows/ask-chatbot.ts';
import '@/ai/flows/generate-conflict-alerts.ts';
import '@/ai/flows/analyze-historical-data.ts';
import '@/ai/flows/generate-induction-list.ts';