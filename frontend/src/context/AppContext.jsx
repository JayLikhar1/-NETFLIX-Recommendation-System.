import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { userAPI, favoritesAPI, historyAPI } from '../utils/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [theme, setTheme] = useState('dark')
  const [user, setUser] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  // Load first user on mount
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
      const [favRes, histRes] = await Promise.all([
        favoritesAPI.get(userId),
        historyAPI.get(userId),
      ])
      setFavorites(favRes.data)
      setHistory(histRes.data)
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
  }, [user, favorites])

  const addToHistory = useCallback(async (item) => {
    if (!user) return
    await historyAPI.add(user.id, item)
    setHistory(prev => {
      const filtered = prev.filter(h => h.show_id !== item.show_id)
      return [item, ...filtered].slice(0, 50)
    })
  }, [user])

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (user) userAPI.update(user.id, { theme: next }).catch(() => {})
  }, [theme, user])

  const isFavorited = useCallback((showId) =>
    favorites.some(f => f.show_id === showId), [favorites])

  return (
    <AppContext.Provider value={{
      theme, toggleTheme, user, setUser,
      favorites, history, loading,
      toggleFavorite, addToHistory, isFavorited,
      refreshData: () => user && loadUserData(user.id),
    }}>
      <div className={theme === 'light' ? 'light-theme' : ''}>
        {children}
      </div>
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
