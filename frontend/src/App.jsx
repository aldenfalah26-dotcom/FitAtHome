import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Catalog from './pages/Catalog.jsx'
import ProgramDetail from './pages/ProgramDetail.jsx'
import Calibration from './pages/Calibration.jsx'
import Player from './pages/Player.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Admin from './pages/Admin.jsx'
import Profile from './pages/Profile.jsx'
import Onboarding from './pages/Onboarding.jsx'
import InfoPage from './pages/InfoPage.jsx'
import Placeholder from './pages/Placeholder.jsx'
import Verify from './pages/Verify.jsx'
import RequireAuth from './components/RequireAuth.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/daftar" element={<Register />} />
      <Route path="/masuk" element={<Login />} />
      <Route path="/verifikasi" element={<Verify />} />
      <Route path="/privasi" element={<InfoPage kind="privasi" />} />
      <Route path="/syarat" element={<InfoPage kind="syarat" />} />
      <Route path="/bantuan" element={<InfoPage kind="bantuan" />} />

      <Route element={<RequireAuth />}>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/katalog" element={<Catalog />} />
        <Route path="/program/:slug" element={<ProgramDetail />} />
        <Route path="/program/:slug/kalibrasi" element={<Calibration />} />
        <Route path="/latihan" element={<Player />} />
        <Route path="/dasbor" element={<Dashboard />} />
        <Route path="/profil" element={<Profile />} />
      </Route>
      <Route element={<RequireAuth admin />}>
        <Route path="/admin" element={<Admin />} />
      </Route>

      <Route path="*" element={<Placeholder title="Halaman tidak ditemukan" />} />
    </Routes>
  )
}
