import api, { API_URL } from './api';

export async function listChats() {
  const { data } = await api.get('/chats');
  return data.chats;
}

export async function getChat(id) {
  const { data } = await api.get(`/chats/${id}`);
  return data.chat;
}

export async function createChat(payload = {}) {
  const { data } = await api.post('/chats', payload);
  return data.chat;
}

export async function deleteChat(id) {
  const { data } = await api.delete(`/chats/${id}`);
  return data;
}

export async function sendMessage(chatId, payload) {
  const { data } = await api.post(`/chats/${chatId}/messages`, payload);
  return data;
}

/**
 * Streams a chat message response via Server-Sent Events using fetch + ReadableStream
 * (works cross-origin unlike EventSource, which can't send custom Authorization headers).
 *
 * @param {string} chatId
 * @param {{content: string, filters?: object}} payload
 * @param {(token: string) => void} onToken
 * @param {(payload: {sources: array, chatId: string}) => void} onDone
 * @param {(message: string) => void} onError
 */
export async function streamMessage(chatId, payload, onToken, onDone, onError) {
  const token = localStorage.getItem('cineverse_token');

  try {
    const response = await fetch(`${API_URL}/chats/${chatId}/messages/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok || !response.body) {
      const text = await response.text().catch(() => '');
      throw new Error(text || `Request failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split('\n\n');
      buffer = events.pop();

      for (const rawEvent of events) {
        const lines = rawEvent.split('\n');
        let eventName = 'message';
        let dataLine = '';
        for (const line of lines) {
          if (line.startsWith('event:')) eventName = line.replace('event:', '').trim();
          if (line.startsWith('data:')) dataLine = line.replace('data:', '').trim();
        }
        if (!dataLine) continue;

        try {
          const parsed = JSON.parse(dataLine);
          if (eventName === 'token') onToken(parsed.token);
          if (eventName === 'done') onDone(parsed);
          if (eventName === 'error') onError(parsed.message);
        } catch (e) {
          // ignore malformed fragment
        }
      }
    }
  } catch (err) {
    onError(err.message || 'Streaming request failed');
  }
}
