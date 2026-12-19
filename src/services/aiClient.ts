import {
  AdvisorRecommendation,
  ChatMessage,
  ComputedBusinessAnalytics,
  LanguagePreference,
} from '../types/business';
import { buildGroundedAiSummary } from '../engine/analyticsEngine';

export async function askAiAnalyst(params: {
  question: string;
  language: LanguagePreference;
  analytics: ComputedBusinessAnalytics;
  history: ChatMessage[];
}): Promise<string> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question: params.question,
      language: params.language,
      metrics: buildGroundedAiSummary(params.analytics),
      history: params.history.slice(-6).map((m) => ({ role: m.role, text: m.text })),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data.answer as string;
}

export async function explainLikeTen(params: {
  topic: string;
  content: string;
  analytics: ComputedBusinessAnalytics;
}): Promise<string> {
  const res = await fetch('/api/ai/explain-simple', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      topic: params.topic,
      content: params.content,
      metrics: buildGroundedAiSummary(params.analytics),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data.explanation as string;
}

export async function generateAiAdvisorRecommendations(params: {
  language: LanguagePreference;
  analytics: ComputedBusinessAnalytics;
}): Promise<AdvisorRecommendation[]> {
  const res = await fetch('/api/ai/advisor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: params.language,
      metrics: buildGroundedAiSummary(params.analytics),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return (data.recommendations || []) as AdvisorRecommendation[];
}
