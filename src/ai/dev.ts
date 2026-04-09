import { config } from 'dotenv';
config();

import '@/ai/flows/offline-congestion-prediction-flow.ts';
import '@/ai/flows/optimized-alternative-route-suggestion-flow.ts';
import '@/ai/flows/realtime-crowd-guidance-flow.ts';