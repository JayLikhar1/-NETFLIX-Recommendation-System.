import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppProvider } from './context/AppContext'
import Navbar from './components/ui/Navbar'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Explore from './pages/Explore'
import Chat from './pages/Chat'
import Library from './pages/Library'
import Predict from './pages/Predict'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/library" element={<Library />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: '#111', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 },
          }}
        />
      </BrowserRouter>
    </AppProvider>
  )
}
