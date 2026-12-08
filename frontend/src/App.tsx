import { Route, Routes } from 'react-router-dom'
import Navbar from './components/NavBar'
import LoginPage from './pages/LoginPage'

function App() {
  return (
    <div className="min-h-screen bg-cream text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<p>Home – generation mix coming soon</p>} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App