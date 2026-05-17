import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Session from './pages/Session.jsx'
import Navbar from './components/Navbar.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/session" element={<Session />} />
      </Routes>
    </>
  )
}
