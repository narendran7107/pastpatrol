import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanSearch,
  CalendarCheck2,
  History,
  Users,
  UserCircle,
  LogOut,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import { Logo } from './Logo';
import { DemoBanner } from './DemoBanner';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/scan', label: 'AI Pest Scanner', icon: ScanSearch },
  { to: '/scheduler', label: 'Maintenance', icon: CalendarCheck2 },
  { to: '/history', label: 'Pest History', icon: History },
  { to: '/professionals', label: 'Professionals', icon: Users },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export function AppLayout() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Homeowner';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const currentTitle =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.to))?.label || 'PestPatrol';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-[#F4FAF6]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-forest-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 lg:w-64 bg-forest-950 text-white flex flex-col shrink-0 transition-transform duration-300 ease-out no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-forest-800/80">
          <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
            <Logo size="md" dark showTagline />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-forest-200 hover:bg-forest-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <Link
            to="/scan"
            onClick={() => setSidebarOpen(false)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-forest-500 to-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-forest-950/40 hover:from-forest-400 hover:to-emerald-400 transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Identify a Pest
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-forest-800 text-white shadow-sm ring-1 ring-forest-600/60'
                    : 'text-forest-200/85 hover:bg-forest-900 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-forest-800/80 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-xl bg-forest-700 text-leaf-200 font-bold text-xs flex items-center justify-center shrink-0">
              {initials || 'PP'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{displayName}</p>
              <p className="text-[11px] text-forest-300 truncate">{profile?.household_name || user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-forest-800 px-3 py-2 text-xs font-semibold text-forest-200 hover:bg-red-950/60 hover:border-red-800/70 hover:text-red-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
          <p className="text-[10px] text-center text-forest-400/75 leading-tight">
            PestPatrol · NARENDRAN T (2522K1747)
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-forest-100 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-forest-800 hover:bg-forest-50"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-extrabold text-forest-950 truncate">{currentTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/scan" className="hidden sm:inline-flex pp-btn-primary py-2 px-4 text-xs">
              <ScanSearch className="w-4 h-4" />
              New Scan
            </Link>
            <Link
              to="/profile"
              className="w-9 h-9 rounded-xl bg-forest-100 text-forest-900 font-bold text-xs flex items-center justify-center hover:bg-forest-200 transition-colors"
              title={displayName}
            >
              {initials || 'PP'}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto space-y-5">
          <div className="no-print">
            <DemoBanner compact />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
