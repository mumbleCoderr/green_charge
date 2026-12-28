import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import BackgroundStage, { type Scene } from './components/BackgroundStage'
import Navbar, { type SectionId } from './components/Navbar'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function App() {
  const { pathname } = useLocation()
  const [section, setSection] = useState('home')
  const isHome = pathname === '/'

  // On the home page the section on screen picks the background photo and the active tab.
  const scene: Scene = isHome ? (section as Scene) : 'auth'
  const activeSection = isHome && section !== 'home' ? (section as SectionId) : null

  return (
    <div className="min-h-screen">
      <BackgroundStage scene={scene} />
      <Navbar activeSection={activeSection} />
      <main className="relative z-[1]">
        <Routes>
          <Route path="/" element={<HomePage onSectionChange={setSection} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
