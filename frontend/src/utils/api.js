import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 30000 })

// Default user id (first user from DB)
export const DEFAULT_USER_ID = 'default'

export const mlAPI = {
  recommend: (title, n = 10) => api.post('/ml/recommend', { title, n }),
  trending: () => api.get('/ml/recommend/trending'),
  topRated: () => api.get('/ml/recommend/top-rated'),
  search: (query, limit = 20) => api.post('/ml/search', { query, limit }),
  chat: (message, history = []) => api.post('/ml/chat', { message, history }),
  predict: (data) => api.post('/ml/predict', data),
  titles: (limit = 50, offset = 0, type = null) =>
    api.get('/ml/titles', { params: { limit, offset, ...(type && { type }) } }),
  titleSearch: (q, limit = 10) =>
    api.get('/ml/titles/search', { params: { q, limit } }),
  titleById: (id) => api.get(`/ml/titles/${id}`),
  analytics: {
    overview: () => api.get('/ml/analytics/overview'),
    genres: () => api.get('/ml/analytics/genres'),
    yearly: () => api.get('/ml/analytics/yearly'),
    countries: () => api.get('/ml/analytics/countries'),
    duration: () => api.get('/ml/analytics/duration'),
    ratings: () => api.get('/ml/analytics/ratings'),
    trendingGenres: () => api.get('/ml/analytics/trending-genres'),
    contentLifecycle: () => api.get('/ml/analytics/content-lifecycle'),
    qualityScores: () => api.get('/ml/analytics/quality-scores'),
  },
}

export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.patch(`/users/${id}`, data),
}

export const favoritesAPI = {
  get: (userId) => api.get(`/favorites/${userId}`),
  add: (userId, data) => api.post(`/favorites/${userId}`, data),
  remove: (userId, showId) => api.delete(`/favorites/${userId}/${showId}`),
  check: (userId, showId) => api.get(`/favorites/${userId}/check/${showId}`),
}

export const historyAPI = {
  get: (userId) => api.get(`/history/${userId}`),
  add: (userId, data) => api.post(`/history/${userId}`, data),
  clear: (userId) => api.delete(`/history/${userId}`),
  getSearches: (userId) => api.get(`/history/${userId}/searches`),
  logSearch: (userId, query, results_count) =>
    api.post(`/history/${userId}/searches`, { query, results_count }),
}

export default api
