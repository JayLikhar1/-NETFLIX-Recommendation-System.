import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppProvider } from './context/AppContext'
import Navbar from './components/ui/Navbar'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Explore from './pages/Explore'
import Chat from './pages/Chat'
import Library from './pages/Library'
import Discover from './pages/Discover'
import Intelligence from './pages/Intelligence'
import Achievements from './pages/Achievements'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import SharedWatchlist from './pages/SharedWatchlist'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"              element={<Landing />} />
          <Route path="/dashboard"     element={<Dashboard />} />
          <Route path="/explore"       element={<Explore />} />
          <Route path="/chat"          element={<Chat />} />
          <Route path="/library"       element={<Library />} />
          <Route path="/discover"      element={<Discover />} />
          <Route path="/intelligence"  element={<Intelligence />} />
          <Route path="/achievements"  element={<Achievements />} />
          <Route path="/profile"       element={<Profile />} />
          <Route path="/settings"      element={<Settings />} />
          <Route path="/shared/:token" element={<SharedWatchlist />} />
        </Routes>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background:'#111', color:'#fff', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12 },
          }}
        />
      </BrowserRouter>
    </AppProvider>
  )
}
