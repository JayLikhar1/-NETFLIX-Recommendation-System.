import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 30000 })

export const DEFAULT_USER_ID = 'default'

// ─── ML Service ───────────────────────────────────────────────────────────────
export const mlAPI = {
  recommend:          (title, n = 10)    => api.post('/ml/recommend', { title, n }),
  trending:           ()                 => api.get('/ml/recommend/trending'),
  topRated:           ()                 => api.get('/ml/recommend/top-rated'),
  search:             (query, limit = 20)=> api.post('/ml/search', { query, limit }),
  chat:               (message, history = []) => api.post('/ml/chat', { message, history }),
  titles:             (limit = 50, offset = 0, type = null) =>
    api.get('/ml/titles', { params: { limit, offset, ...(type && { type }) } }),
  titleSearch:        (q, limit = 10)    => api.get('/ml/titles/search', { params: { q, limit } }),
  titleById:          (id)               => api.get(`/ml/titles/${id}`),
  becauseYouWatched:  (showId, n = 10)   => api.get(`/ml/recommend/because-you-watched/${showId}`, { params: { n } }),
  mood:               (mood, n = 20)     => api.get(`/ml/recommend/mood/${mood}`, { params: { n } }),
  hiddenGems:         (n = 20)           => api.get('/ml/recommend/hidden-gems', { params: { n } }),
  byDirector:         (name, n = 20)     => api.get(`/ml/recommend/director/${encodeURIComponent(name)}`, { params: { n } }),
  byCast:             (name, n = 20)     => api.get(`/ml/recommend/cast/${encodeURIComponent(name)}`, { params: { n } }),
  smartCollections:   ()                 => api.get('/ml/recommend/smart-collections'),
  analytics: {
    overview:         () => api.get('/ml/analytics/overview'),
    genres:           () => api.get('/ml/analytics/genres'),
    yearly:           () => api.get('/ml/analytics/yearly'),
    countries:        () => api.get('/ml/analytics/countries'),
    duration:         () => api.get('/ml/analytics/duration'),
    ratings:          () => api.get('/ml/analytics/ratings'),
    trendingGenres:   () => api.get('/ml/analytics/trending-genres'),
    contentLifecycle: () => api.get('/ml/analytics/content-lifecycle'),
    qualityScores:    () => api.get('/ml/analytics/quality-scores'),
    directorStats:    () => api.get('/ml/analytics/director-stats'),
    decadeStats:      () => api.get('/ml/analytics/decade-stats'),
    sentiment:        () => api.get('/ml/analytics/sentiment'),
    castStats:        () => api.get('/ml/analytics/cast-stats'),
  },
}

// ─── User ─────────────────────────────────────────────────────────────────────
export const userAPI = {
  getAll:   ()          => api.get('/users'),
  getById:  (id)        => api.get(`/users/${id}`),
  create:   (data)      => api.post('/users', data),
  update:   (id, data)  => api.patch(`/users/${id}`, data),
}

// ─── Favorites ────────────────────────────────────────────────────────────────
export const favoritesAPI = {
  get:    (userId)          => api.get(`/favorites/${userId}`),
  add:    (userId, data)    => api.post(`/favorites/${userId}`, data),
  remove: (userId, showId)  => api.delete(`/favorites/${userId}/${showId}`),
  check:  (userId, showId)  => api.get(`/favorites/${userId}/check/${showId}`),
}

// ─── History ──────────────────────────────────────────────────────────────────
export const historyAPI = {
  get:        (userId)                        => api.get(`/history/${userId}`),
  add:        (userId, data)                  => api.post(`/history/${userId}`, data),
  clear:      (userId)                        => api.delete(`/history/${userId}`),
  getSearches:(userId)                        => api.get(`/history/${userId}/searches`),
  logSearch:  (userId, query, results_count)  => api.post(`/history/${userId}/searches`, { query, results_count }),
}

// ─── New Features ─────────────────────────────────────────────────────────────
export const featuresAPI = {
  continueWatching: {
    get:    (userId)          => api.get(`/features/continue-watching/${userId}`),
    update: (userId, data)    => api.post(`/features/continue-watching/${userId}`, data),
    remove: (userId, showId)  => api.delete(`/features/continue-watching/${userId}/${showId}`),
  },
  notInterested: {
    get:    (userId)          => api.get(`/features/not-interested/${userId}`),
    add:    (userId, showId)  => api.post(`/features/not-interested/${userId}/${showId}`),
    remove: (userId, showId)  => api.delete(`/features/not-interested/${userId}/${showId}`),
  },
  share: {
    create: (userId) => api.post(`/features/share/${userId}`),
    get:    (token)  => api.get(`/features/share/${token}`),
  },
  achievements: {
    get:   (userId) => api.get(`/features/achievements/${userId}`),
    check: (userId) => api.post(`/features/achievements/${userId}/check`),
  },
  streak: {
    get:    (userId) => api.get(`/features/streak/${userId}`),
    update: (userId) => api.post(`/features/streak/${userId}/update`),
  },
  weeklyDigest: (userId) => api.get(`/features/weekly-digest/${userId}`),
}

export default api
