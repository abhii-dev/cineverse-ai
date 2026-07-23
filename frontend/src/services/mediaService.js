import api from './api';

export async function semanticSearch(query, filters = {}) {
  const params = { q: query, ...filters };
  const { data } = await api.get('/search', { params });
  return data.results;
}

export async function listFavorites() {
  const { data } = await api.get('/favorites');
  return data.favorites;
}

export async function addFavorite(payload) {
  const { data } = await api.post('/favorites', payload);
  return data.favorite;
}

export async function removeFavorite(id) {
  const { data } = await api.delete(`/favorites/${id}`);
  return data;
}

export async function listHistory() {
  const { data } = await api.get('/history');
  return data.history;
}

export async function upsertHistory(payload) {
  const { data } = await api.post('/history', payload);
  return data.entry;
}

export async function deleteHistory(id) {
  const { data } = await api.delete(`/history/${id}`);
  return data;
}
