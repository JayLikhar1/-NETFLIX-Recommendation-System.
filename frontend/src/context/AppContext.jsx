import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { userAPI, favoritesAPI, historyAPI, featuresAPI } from '../utils/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [theme, setTheme]               = useState('dark')
  const [user, setUser]                 = useState(null)
  const [favorites, setFavorites]       = useState([])
  const [history, setHistory]           = useState([])
  const [continueWatching, setContinue] = useState([])
  const [notInterested, setNotInterested] = useState([])
  const [achievements, setAchievements] = useState([])
  const [streak, setStreak]             = useState({ current_streak: 0, longest_streak: 0 })
  const [loading, setLoading]           = useState(true)

  useEffect(() => {
    userAPI.getAll().then(res => {
      if (res.data.length > 0) {
        const u = res.data[0]
        setUser(u)
        setTheme(u.theme || 'dark')
        loadUserData(u.id)
      }
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const loadUserData = useCallback(async (userId) => {
    try {
      const [favRes, histRes, cwRes, niRes, achRes, strRes] = await Promise.allSettled([
        favoritesAPI.get(userId),
        historyAPI.get(userId),
        featuresAPI.continueWatching.get(userId),
        featuresAPI.notInterested.get(userId),
        featuresAPI.achievements.get(userId),
        featuresAPI.streak.get(userId),
      ])
      if (favRes.status === 'fulfilled') setFavorites(favRes.value.data)
      if (histRes.status === 'fulfilled') setHistory(histRes.value.data)
      if (cwRes.status === 'fulfilled')   setContinue(cwRes.value.data)
      if (niRes.status === 'fulfilled')   setNotInterested(niRes.value.data)
      if (achRes.status === 'fulfilled')  setAchievements(achRes.value.data.badges || [])
      if (strRes.status === 'fulfilled')  setStreak(strRes.value.data)
    } catch {}
  }, [])

  const toggleFavorite = useCallback(async (item) => {
    if (!user) return
    const isFav = favorites.some(f => f.show_id === item.show_id)
    if (isFav) {
      await favoritesAPI.remove(user.id, item.show_id)
      setFavorites(prev => prev.filter(f => f.show_id !== item.show_id))
    } else {
      const res = await favoritesAPI.add(user.id, item)
      setFavorites(prev => [{ ...item, id: res.data.id }, ...prev])
    }
    // Check achievements after favorites change
    featuresAPI.achievements.check(user.id).catch(() => {})
  }, [user, favorites])

  const addToHistory = useCallback(async (item) => {
    if (!user) return
    await historyAPI.add(user.id, item)
    setHistory(prev => {
      const filtered = prev.filter(h => h.show_id !== item.show_id)
      return [item, ...filtered].slice(0, 50)
    })
    // Update streak and check achievements
    featuresAPI.streak.update(user.id).then(r => setStreak(r.data)).catch(() => {})
    featuresAPI.achievements.check(user.id).catch(() => {})
  }, [user])

  const updateProgress = useCallback(async (item, progress) => {
    if (!user) return
    await featuresAPI.continueWatching.update(user.id, { ...item, progress })
    setContinue(prev => {
      const filtered = prev.filter(c => c.show_id !== item.show_id)
      if (progress >= 100) return filtered
      return [{ ...item, progress }, ...filtered]
    })
  }, [user])

  const markNotInterested = useCallback(async (showId) => {
    if (!user) return
    await featuresAPI.notInterested.add(user.id, showId)
    setNotInterested(prev => [...prev, showId])
  }, [user])

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (user) userAPI.update(user.id, { theme: next }).catch(() => {})
  }, [theme, user])

  const isFavorited    = useCallback((showId) => favorites.some(f => f.show_id === showId), [favorites])
  const isNotInterested = useCallback((showId) => notInterested.includes(showId), [notInterested])

  return (
    <AppContext.Provider value={{
      theme, toggleTheme, user, setUser, loading,
      favorites, history, continueWatching, notInterested,
      achievements, streak,
      toggleFavorite, addToHistory, updateProgress,
      markNotInterested, isFavorited, isNotInterested,
      refreshData: () => user && loadUserData(user.id),
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
