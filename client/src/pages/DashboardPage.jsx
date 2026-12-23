import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Bug,
  ShieldAlert,
  ShieldCheck,
  CalendarClock,
  ScanSearch,
  ArrowRight,
  CheckCircle2,
  Circle,
  MapPin,
  Sparkles,
  Leaf,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchReports, fetchTasks, updateTask } from '../services/dataService';
import { StatCard, LoadingSpinner, EmptyState } from '../components/UI';
import { RiskBadge, StatusBadge } from '../components/Badges';

const SAFETY_TIPS = [
  'Dry kitchen sinks overnight and fix dripping taps — pests seek water as much as food.',
  'Store flour, sugar, and cereal in hard airtight containers instead of cardboard boxes.',
  'Never mix household cleaning products or pesticides; always follow manufacturer label directions.',
  'Seal pipe and cable gaps larger than 6 mm with steel wool and caulk to deter rodents.',
];

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [repData, taskData] = await Promise.all([fetchReports(user), fetchTasks(user)]);
      setReports(repData);
      setTasks(taskData);
    } catch (err) {
      showToast(err.message || 'Could not load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleTask = async (task) => {
    try {
      const updated = await updateTask(user, task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)));
      showToast(
        !task.completed ? `Completed "${task.title}"` : `Reopened "${task.title}"`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Could not update task.', 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading your dashboard overview..." />;

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Homeowner';
  const totalReports = reports.length;
  const activeCount = reports.filter((r) => r.status === 'Active').length;
  const resolvedCount = reports.filter((r) => r.status === 'Resolved').length;
  const upcomingTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed).length;

  const highRisk = reports.filter((r) => r.risk_level === 'High').length;
  const medRisk = reports.filter((r) => r.risk_level === 'Medium').length;
  const lowRisk = reports.filter((r) => r.risk_level === 'Low').length;
  const totalRisk = Math.max(1, highRisk + medRisk + lowRisk);

  const tip = SAFETY_TIPS[new Date().getDate() % SAFETY_TIPS.length];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-950 via-forest-900 to-forest-700 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-leaf-400/10 blur-2xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-leaf-200">
              <Sparkles className="w-3.5 h-3.5" />
              {profile?.household_name || 'Smart Home Protection'}
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {displayName}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-forest-100/90 max-w-xl">
              {activeCount > 0
                ? `You have ${activeCount} active pest report${activeCount > 1 ? 's' : ''} and ${upcomingTasks.length} preventive task${upcomingTasks.length !== 1 ? 's' : ''} upcoming.`
                : 'Your home is looking clear! Keep up with preventive maintenance to stay protected.'}
            </p>
          </div>
          <Link
            to="/scan"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-forest-950 shadow-lg hover:bg-leaf-50 transition-all active:scale-[0.98] shrink-0"
          >
            <ScanSearch className="w-5 h-5 text-forest-700" />
            Identify a Pest
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Bug}
          label="Total Pest Reports"
          value={totalReports}
          subtext="All logged identifications"
          accent="forest"
        />
        <StatCard
          icon={ShieldAlert}
          label="Active Infestations"
          value={activeCount}
          subtext="Needs attention or monitoring"
          accent="red"
        />
        <StatCard
          icon={ShieldCheck}
          label="Resolved Infestations"
          value={resolvedCount}
          subtext="Successfully addressed"
          accent="emerald"
        />
        <StatCard
          icon={CalendarClock}
          label="Upcoming Tasks"
          value={upcomingTasks.length}
          subtext={`${completedTasks} completed so far`}
          accent="amber"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Pest Reports */}
        <section className="lg:col-span-7 pp-card p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="text-lg font-extrabold text-forest-950">Recent Pest Reports</h3>
              <p className="text-xs text-slate-500">Latest identifications from your home</p>
            </div>
            <Link to="/history" className="text-xs font-bold text-forest-700 hover:text-forest-900 inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {reports.length === 0 ? (
            <EmptyState
              icon={Bug}
              title="No pest reports yet"
              description="Upload a photo in the AI Pest Scanner to identify an insect or rodent and save its report."
              action={
                <Link to="/scan" className="pp-btn-primary">
                  <ScanSearch className="w-4 h-4" /> Scan First Pest
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {reports.slice(0, 4).map((report) => (
                <Link
                  key={report.id}
                  to="/history"
                  className="flex items-center gap-4 p-3.5 rounded-2xl border border-forest-100 bg-forest-50/40 hover:bg-forest-50 hover:border-forest-200 transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-forest-100 overflow-hidden shrink-0 flex items-center justify-center text-forest-700">
                    {report.image_url ? (
                      <img src={report.image_url} alt={report.pest_name} className="w-full h-full object-cover" />
                    ) : (
                      <Bug className="w-6 h-6" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-sm text-forest-950 truncate">{report.pest_name}</p>
                      {report.analysis_source === 'demo' && (
                        <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                          Demo
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {report.location_in_house}
                      </span>
                      <span>·</span>
                      <span>{new Date(report.identified_at).toLocaleDateString()}</span>
                    </p>
                  </div>
                  <div className="hidden sm:flex flex-col items-end gap-1.5 shrink-0">
                    <RiskBadge level={report.risk_level} />
                    <StatusBadge status={report.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Right column: Upcoming Tasks + Risk Summary */}
        <div className="lg:col-span-5 space-y-6">
          <section className="pp-card p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-lg font-extrabold text-forest-950">Upcoming Maintenance</h3>
                <p className="text-xs text-slate-500">Click circle to mark completed</p>
              </div>
              <Link to="/scheduler" className="text-xs font-bold text-forest-700 hover:text-forest-900 inline-flex items-center gap-1">
                Schedule <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {upcomingTasks.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">
                All tasks completed! Visit the scheduler to add more preventive checks.
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 p-3 rounded-xl border border-forest-100 hover:border-forest-200 transition-colors"
                  >
                    <button
                      onClick={() => handleToggleTask(task)}
                      className="mt-0.5 text-forest-400 hover:text-forest-700 transition-colors shrink-0"
                      aria-label={`Mark ${task.title} complete`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-forest-600" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-forest-950 truncate">{task.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {task.frequency} · Due {task.due_date}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Risk Distribution */}
          <section className="pp-card p-6 space-y-4">
            <h3 className="text-base font-extrabold text-forest-950">Risk Level Breakdown</h3>
            <div className="space-y-3">
              {[
                { label: 'High Risk', count: highRisk, color: 'bg-red-500' },
                { label: 'Medium Risk', count: medRisk, color: 'bg-amber-500' },
                { label: 'Low Risk', count: lowRisk, color: 'bg-emerald-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="text-forest-950">{item.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-forest-50 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${(item.count / totalRisk) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-forest-50 border border-forest-100 p-3.5 flex items-start gap-2.5 mt-2">
              <Leaf className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
              <p className="text-xs text-forest-900 leading-relaxed">
                <span className="font-bold">Daily Tip:</span> {tip}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
