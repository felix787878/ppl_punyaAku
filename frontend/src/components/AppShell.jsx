import { NavLink, Outlet } from "react-router-dom";
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  LayoutDashboard,
  Leaf,
  LogOut,
  Package,
  UserCircle,
  UserCog,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const linkBase =
  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-stone-50 hover:text-w4v-primary";

function NavItem({ to, icon: Icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `${linkBase} ${isActive ? "bg-emerald-50 text-w4v-primary ring-1 ring-emerald-100" : ""}`
      }
    >
      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
      {label}
    </NavLink>
  );
}

export default function AppShell() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <div className="min-h-screen bg-w4v-surface">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-stone-200 border-l-4 border-l-w4v-primary bg-white shadow-card">
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-w4v-primary text-white shadow-sm">
            <Leaf className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone-500">SIM Desa</div>
            <div className="text-lg font-bold text-w4v-primary">W4V</div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3 pb-4">
          <NavItem to="/dashboard" end icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/tugas" icon={CalendarCheck} label="Tugas" />
          {isAdmin && (
            <>
              <NavItem to="/pekerja" icon={Users} label="Pekerja" />
              <NavItem to="/pengawas" icon={UserCog} label="Pengawas" />
            </>
          )}
          <NavItem to="/edukasi" icon={BookOpen} label="Edukasi" />
          {isAdmin && <NavItem to="/inventaris" icon={Package} label="Inventaris" />}
          {!isAdmin && (
            <>
              <NavItem to="/logbook" icon={ClipboardList} label="Logbook" />
              <NavItem to="/laporan-masalah" icon={AlertTriangle} label="Laporan Masalah" />
              <NavItem to="/profil" icon={UserCircle} label="Profil Pengawas" />
            </>
          )}
        </nav>

        <div className="border-t border-stone-100 p-4">
          <div className="mb-3 truncate text-sm font-semibold text-stone-800">{user?.nama}</div>
          <div className="mb-3 text-xs text-stone-500">{user?.role === "admin" ? "Administrator" : "Pengawas"}</div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="pl-64">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
