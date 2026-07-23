const axios = require('axios');
const {
  MISTRAL_API_KEY,
  MISTRAL_EMBED_MODEL,
  MISTRAL_CHAT_MODEL,
  MISTRAL_BASE_URL,
} = require('../config/env');

const mistralClient = axios.create({
  baseURL: MISTRAL_BASE_URL,
  headers: {
    Authorization: `Bearer ${MISTRAL_API_KEY}`,
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

/**
 * Generate embeddings for one or more text inputs.
 * @param {string|string[]} input
 * @returns {Promise<number[][]>} array of embedding vectors
 */
async function generateEmbeddings(input) {
  const inputs = Array.isArray(input) ? input : [input];
  const { data } = await mistralClient.post('/embeddings', {
    model: MISTRAL_EMBED_MODEL,
    input: inputs,
  });
  return data.data.map((d) => d.embedding);
}

async function generateEmbedding(text) {
  const [vector] = await generateEmbeddings([text]);
  return vector;
}

/**
 * Non-streaming chat completion.
 */
async function chatCompletion(messages, { temperature = 0.4, maxTokens = 900 } = {}) {
  const { data } = await mistralClient.post('/chat/completions', {
    model: MISTRAL_CHAT_MODEL,
    messages,
    temperature,
    max_tokens: maxTokens,
  });
  return data.choices[0].message.content;
}

/**
 * Streaming chat completion. Calls onToken(chunkText) as tokens arrive,
 * and resolves with the full concatenated text when done.
 */
async function streamChatCompletion(messages, onToken, { temperature = 0.4, maxTokens = 900 } = {}) {
  const response = await axios.post(
    `${MISTRAL_BASE_URL}/chat/completions`,
    {
      model: MISTRAL_CHAT_MODEL,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    },
    {
      headers: {
        Authorization: `Bearer ${MISTRAL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      responseType: 'stream',
      timeout: 0,
    }
  );

  return new Promise((resolve, reject) => {
    let fullText = '';
    let buffer = '';

    response.data.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\n');
      buffer = lines.pop(); // keep incomplete line in buffer

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.replace(/^data:\s*/, '');
        if (payload === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            onToken(delta);
          }
        } catch (e) {
          // ignore malformed SSE fragments
        }
      }
    });

    response.data.on('end', () => resolve(fullText));
    response.data.on('error', (err) => reject(err));
  });
}

module.exports = {
  generateEmbedding,
  generateEmbeddings,
  chatCompletion,
  streamChatCompletion,
};
