import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import ProtectedLayout from "./components/ProtectedLayout.jsx";
import Login from "./pages/Login.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import Tugas from "./pages/admin/Tugas.jsx";
import Pekerja from "./pages/admin/Pekerja.jsx";
import PengawasAdmin from "./pages/admin/PengawasAdmin.jsx";
import Edukasi from "./pages/admin/Edukasi.jsx";
import Inventaris from "./pages/admin/Inventaris.jsx";
import PengawasDashboard from "./pages/pengawas/PengawasDashboard.jsx";
import Logbook from "./pages/pengawas/Logbook.jsx";
import LaporanMasalah from "./pages/pengawas/LaporanMasalah.jsx";
import Profil from "./pages/pengawas/Profil.jsx";

function RootRedirect() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-w4v-surface text-stone-600">
        Memuat…
      </div>
    );
  }
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Navigate to="/login" replace />;
}

function DashboardRoute() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <PengawasDashboard />;
}

function AdminOutlet() {
  const { isAdmin } = useAuth();
  const loc = useLocation();
  if (!isAdmin) return <Navigate to="/dashboard" replace state={{ from: loc }} />;
  return <Outlet />;
}

function PengawasOutlet() {
  const { isPengawas } = useAuth();
  const loc = useLocation();
  if (!isPengawas) return <Navigate to="/dashboard" replace state={{ from: loc }} />;
  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<DashboardRoute />} />
        <Route path="/tugas" element={<Tugas />} />
        <Route path="/edukasi" element={<Edukasi />} />

        <Route element={<AdminOutlet />}>
          <Route path="/pekerja" element={<Pekerja />} />
          <Route path="/pengawas" element={<PengawasAdmin />} />
          <Route path="/inventaris" element={<Inventaris />} />
        </Route>

        <Route element={<PengawasOutlet />}>
          <Route path="/logbook" element={<Logbook />} />
          <Route path="/laporan-masalah" element={<LaporanMasalah />} />
          <Route path="/profil" element={<Profil />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
