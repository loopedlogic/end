import { http, withRetry } from './http';

const MODEL = 'mistralai/Mistral-7B-Instruct-v0.2';
const API_URL = `https://api-inference.huggingface.co/models/${MODEL}`;
const UNAVAILABLE = 'That information is not available in the current dashboard data.';

export const askRestrictedAi = async ({ context, question }) => {
  const token = import.meta.env.VITE_AI_TOKEN;
  if (!token) {
    return UNAVAILABLE;
  }

  const prompt = `<s>[INST] You are a restricted dashboard assistant. Answer ONLY from the dashboard context below. Do not use external knowledge, world history, coding knowledge, assumptions, or training data. If the answer is not explicitly supported by the context, reply exactly: "${UNAVAILABLE}".

Dashboard context:
${context}

User question: ${question} [/INST]`;

  const { data } = await withRetry(() =>
    http.post(
      API_URL,
      {
        inputs: prompt,
        parameters: {
          max_new_tokens: 180,
          temperature: 0.1,
          return_full_text: false,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    ),
  );

  const text = Array.isArray(data) ? data[0]?.generated_text : data?.generated_text;
  return typeof text === 'string' && text.trim() ? text.trim() : UNAVAILABLE;
};
