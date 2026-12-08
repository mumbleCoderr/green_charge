import { Route, Routes, useLocation } from 'react-router-dom'
import BackgroundStage from './components/BackgroundStage'
import Navbar from './components/Navbar'
import GenerationMixPage from './pages/GenerationMixPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function App() {
  const { pathname } = useLocation()
  const isAuthPage = pathname === '/login' || pathname === '/register'

  return (
    <div className="min-h-screen">
      <BackgroundStage scene={isAuthPage ? 'auth' : 'home'} />
      <Navbar />
      <main className="relative z-[1] mx-auto max-w-5xl px-4 pt-32 pb-12">
        <Routes>
          <Route path="/" element={<GenerationMixPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
