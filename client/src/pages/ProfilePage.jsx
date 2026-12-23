import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  LogOut,
  Home,
  ShieldCheck,
  Bug,
  CalendarCheck2,
  Baby,
  PawPrint,
  Bell,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchReports, fetchTasks } from '../services/dataService';

const PROPERTY_TYPES = ['Apartment', 'Independent House', 'Villa', 'Shared Home', 'Other'];

export default function ProfilePage() {
  const { user, profile, updateProfile, logout, systemStatus, isDemoAuth } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    household_name: '',
    property_type: 'Apartment',
    household_size: 2,
    address: '',
    has_children: false,
    has_pets: false,
    email_reminders: true,
  });
  const [stats, setStats] = useState({ total: 0, active: 0, resolved: 0, tasksDone: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        household_name: profile.household_name || '',
        property_type: profile.property_type || 'Apartment',
        household_size: profile.household_size || 2,
        address: profile.address || '',
        has_children: Boolean(profile.has_children),
        has_pets: Boolean(profile.has_pets),
        email_reminders: profile.email_reminders !== false,
      });
    }
  }, [profile]);

  useEffect(() => {
    async function loadStats() {
      try {
        const [reps, tasks] = await Promise.all([fetchReports(user), fetchTasks(user)]);
        setStats({
          total: reps.length,
          active: reps.filter((r) => r.status === 'Active').length,
          resolved: reps.filter((r) => r.status === 'Resolved').length,
          tasksDone: tasks.filter((t) => t.completed).length,
        });
      } catch {
        // Ignore stat load errors silently
      }
    }
    if (user) loadStats();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim()) {
      showToast('Full name cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile(form);
      showToast('Profile settings saved!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'info');
    navigate('/');
  };

  const initials = (form.full_name || user?.email || 'PP')
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6 animate-fade-up max-w-5xl">
      {/* Profile Hero */}
      <div className="pp-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-forest-800 to-forest-600 text-white text-xl font-extrabold flex items-center justify-center shadow-sm">
            {initials}
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-forest-950">
              {form.full_name || 'Homeowner'}
            </h2>
            <p className="text-sm text-slate-600">{user?.email}</p>
            <p className="text-xs font-semibold text-forest-700 mt-0.5">
              {form.household_name || 'My Household'} · {form.property_type}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="pp-btn-secondary border-red-200 text-red-700 hover:bg-red-50 self-start sm:self-center"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* Pest Report Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Reports', value: stats.total, icon: Bug, color: 'text-forest-700 bg-forest-50' },
          { label: 'Active Cases', value: stats.active, icon: ShieldCheck, color: 'text-red-600 bg-red-50' },
          { label: 'Resolved Cases', value: stats.resolved, icon: ShieldCheck, color: 'text-emerald-700 bg-emerald-50' },
          { label: 'Tasks Completed', value: stats.tasksDone, icon: CalendarCheck2, color: 'text-sky-700 bg-sky-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="pp-card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-forest-950 leading-none">{value}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Profile Form */}
      <form onSubmit={handleSave} className="pp-card p-6 sm:p-7 space-y-6">
        <div className="flex items-center gap-2 border-b border-forest-100 pb-4">
          <UserCircle className="w-5 h-5 text-forest-700" />
          <h3 className="text-lg font-extrabold text-forest-950">Personal & Household Information</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="pp-label" htmlFor="prof-name">Full Name</label>
            <input
              id="prof-name"
              type="text"
              className="pp-input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
          </div>
          <div>
            <label className="pp-label" htmlFor="prof-email">Email (Read-only)</label>
            <input
              id="prof-email"
              type="email"
              className="pp-input bg-slate-50 text-slate-500"
              value={user?.email || ''}
              disabled
            />
          </div>
          <div>
            <label className="pp-label" htmlFor="prof-phone">Phone Number</label>
            <input
              id="prof-phone"
              type="tel"
              className="pp-input"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="pp-label" htmlFor="prof-home">Household Name</label>
            <input
              id="prof-home"
              type="text"
              className="pp-input"
              placeholder="e.g., Greenleaf Home"
              value={form.household_name}
              onChange={(e) => setForm({ ...form, household_name: e.target.value })}
            />
          </div>
          <div>
            <label className="pp-label" htmlFor="prof-type">Property Type</label>
            <select
              id="prof-type"
              className="pp-input"
              value={form.property_type}
              onChange={(e) => setForm({ ...form, property_type: e.target.value })}
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="pp-label" htmlFor="prof-size">Household Members</label>
            <input
              id="prof-size"
              type="number"
              min={1}
              max={50}
              className="pp-input"
              value={form.household_size}
              onChange={(e) => setForm({ ...form, household_size: Number(e.target.value) })}
            />
          </div>
        </div>

        <div>
          <label className="pp-label" htmlFor="prof-address">Address / Locality</label>
          <input
            id="prof-address"
            type="text"
            className="pp-input"
            placeholder="Street, Area, City"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="space-y-3 border-t border-forest-100 pt-5">
          <h4 className="text-sm font-extrabold text-forest-950 flex items-center gap-2">
            <Home className="w-4 h-4 text-forest-600" /> Household Safety & Reminder Settings
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-center gap-3 rounded-xl border border-forest-100 bg-forest-50/50 p-3.5 cursor-pointer hover:border-forest-200">
              <input
                type="checkbox"
                checked={form.has_children}
                onChange={(e) => setForm({ ...form, has_children: e.target.checked })}
                className="w-4 h-4 accent-forest-700"
              />
              <Baby className="w-4 h-4 text-forest-700" />
              <span className="text-xs font-semibold text-forest-950">Children at home</span>
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-forest-100 bg-forest-50/50 p-3.5 cursor-pointer hover:border-forest-200">
              <input
                type="checkbox"
                checked={form.has_pets}
                onChange={(e) => setForm({ ...form, has_pets: e.target.checked })}
                className="w-4 h-4 accent-forest-700"
              />
              <PawPrint className="w-4 h-4 text-forest-700" />
              <span className="text-xs font-semibold text-forest-950">Pets at home</span>
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-forest-100 bg-forest-50/50 p-3.5 cursor-pointer hover:border-forest-200">
              <input
                type="checkbox"
                checked={form.email_reminders}
                onChange={(e) => setForm({ ...form, email_reminders: e.target.checked })}
                className="w-4 h-4 accent-forest-700"
              />
              <Bell className="w-4 h-4 text-forest-700" />
              <span className="text-xs font-semibold text-forest-950">Task reminders</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-forest-100">
          <p className="text-xs text-slate-500">
            Auth Mode:{' '}
            <span className="font-bold text-forest-800">
              {isDemoAuth ? 'Demo Mode (localStorage)' : 'Supabase Live Auth'}
            </span>{' '}
            · AI Engine:{' '}
            <span className="font-bold text-forest-800">
              {systemStatus.geminiConfigured ? 'Gemini Vision Live' : 'Demo Preview'}
            </span>
          </p>
          <button type="submit" disabled={saving} className="pp-btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
