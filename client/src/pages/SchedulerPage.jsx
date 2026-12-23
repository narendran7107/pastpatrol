import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Plus,
  CalendarDays,
  ListChecks,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  seedDefaultTasks,
} from '../services/dataService';
import { LoadingSpinner, EmptyState, Modal, ConfirmDialog } from '../components/UI';

const CATEGORIES = ['Kitchen', 'Sanitation', 'Exterior', 'Storage', 'Plumbing', 'Inspection', 'General'];
const FREQUENCIES = ['Daily', 'Weekly', 'Monthly'];

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Kitchen',
  frequency: 'Weekly',
  due_date: new Date().toISOString().slice(0, 10),
  reminder_enabled: true,
  reminder_time: '09:00',
};

const FREQ_BADGE = {
  Daily: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Weekly: 'bg-sky-50 text-sky-700 border-sky-200',
  Monthly: 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function SchedulerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list'); // 'list' | 'calendar'
  const [search, setSearch] = useState('');
  const [freqFilter, setFreqFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [calCursor, setCalCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTasks(user);
      setTasks(data);
    } catch (err) {
      showToast(err.message || 'Could not load preventive tasks.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (freqFilter !== 'All' && t.frequency !== freqFilter) return false;
      if (statusFilter === 'Pending' && t.completed) return false;
      if (statusFilter === 'Completed' && !t.completed) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !(t.description || '').toLowerCase().includes(q) &&
          !(t.category || '').toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, freqFilter, statusFilter, search]);

  const openAddModal = (prefillDate = null) => {
    setEditingTask(null);
    setForm({
      ...EMPTY_FORM,
      due_date: prefillDate || new Date().toISOString().slice(0, 10),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title || '',
      description: task.description || '',
      category: task.category || 'General',
      frequency: task.frequency || 'Weekly',
      due_date: task.due_date || new Date().toISOString().slice(0, 10),
      reminder_enabled: Boolean(task.reminder_enabled),
      reminder_time: task.reminder_time || '09:00',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Task title is required.');
      return;
    }
    if (!form.due_date) {
      setFormError('Please select a due date.');
      return;
    }

    setSaving(true);
    try {
      if (editingTask) {
        const updated = await updateTask(user, editingTask.id, form);
        setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? { ...t, ...updated } : t)));
        showToast('Task updated successfully.', 'success');
      } else {
        const created = await createTask(user, form);
        setTasks((prev) => [created, ...prev]);
        showToast('Preventive task added!', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Could not save task.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const updated = await updateTask(user, task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)));
      showToast(!task.completed ? 'Task marked complete!' : 'Task marked pending.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update task.', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTask(user, deleteTarget.id);
      setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      showToast('Task deleted.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete task.', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSeedDefaults = async () => {
    try {
      await seedDefaultTasks(user);
      await loadTasks();
      showToast('Default preventive home checklist loaded!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not load defaults.', 'error');
    }
  };

  // Calendar grid generation
  const calendarDays = useMemo(() => {
    const year = calCursor.getFullYear();
    const month = calCursor.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        dateStr,
        tasks: filteredTasks.filter((t) => t.due_date === dateStr),
      });
    }
    return cells;
  }, [calCursor, filteredTasks]);

  const monthLabel = calCursor.toLocaleString('default', { month: 'long', year: 'numeric' });
  const todayStr = new Date().toISOString().slice(0, 10);

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const doneCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-950">
            Preventive Maintenance Scheduler
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {pendingCount} pending · {doneCount} completed · Keep your home consistently pest-proof
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={handleSeedDefaults} className="pp-btn-secondary py-2 px-3.5 text-xs">
            <RotateCcw className="w-4 h-4" />
            Load Default Tasks
          </button>
          <button onClick={() => openAddModal()} className="pp-btn-primary py-2.5 px-4">
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Filters & View Switch */}
      <div className="pp-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-1 gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              className="pp-input pl-10 py-2"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="pp-input py-2 sm:w-36"
            value={freqFilter}
            onChange={(e) => setFreqFilter(e.target.value)}
          >
            <option value="All">All Frequencies</option>
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <select
            className="pp-input py-2 sm:w-36"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="inline-flex rounded-xl bg-forest-50 border border-forest-100 p-1 self-start">
          <button
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
              view === 'list' ? 'bg-white text-forest-900 shadow-sm' : 'text-forest-700/70 hover:text-forest-900'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            List View
          </button>
          <button
            onClick={() => setView('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
              view === 'calendar' ? 'bg-white text-forest-900 shadow-sm' : 'text-forest-700/70 hover:text-forest-900'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            Calendar View
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading preventive schedule..." />
      ) : view === 'list' ? (
        filteredTasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No matching preventive tasks"
            description="Add a custom preventive check or load the 7 recommended PestPatrol home tasks."
            action={
              <div className="flex flex-wrap gap-2 justify-center">
                <button onClick={handleSeedDefaults} className="pp-btn-secondary">
                  Load Default Tasks
                </button>
                <button onClick={() => openAddModal()} className="pp-btn-primary">
                  <Plus className="w-4 h-4" /> Add Task
                </button>
              </div>
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`pp-card p-4 sm:p-5 flex items-start gap-4 transition-all ${
                  task.completed ? 'opacity-75 bg-forest-50/40' : ''
                }`}
              >
                <button
                  onClick={() => handleToggleComplete(task)}
                  className="mt-0.5 text-forest-500 hover:text-forest-700 shrink-0 transition-transform active:scale-90"
                  aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : (
                    <Circle className="w-6 h-6" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`text-sm sm:text-base font-bold ${
                        task.completed ? 'line-through text-slate-500' : 'text-forest-950'
                      }`}
                    >
                      {task.title}
                    </h3>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${FREQ_BADGE[task.frequency] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                      {task.frequency}
                    </span>
                    <span className="rounded-full bg-forest-50 border border-forest-100 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                      {task.category}
                    </span>
                  </div>
                  {task.description && (
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {task.description}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="font-medium text-forest-800">Due: {task.due_date}</span>
                    <span className="inline-flex items-center gap-1">
                      {task.reminder_enabled ? (
                        <>
                          <Bell className="w-3.5 h-3.5 text-forest-600" /> Reminder at {task.reminder_time || '09:00'}
                        </>
                      ) : (
                        <>
                          <BellOff className="w-3.5 h-3.5 text-slate-400" /> No reminder
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditModal(task)}
                    className="p-2 rounded-xl text-slate-500 hover:bg-forest-50 hover:text-forest-800 transition-colors"
                    aria-label="Edit task"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(task)}
                    className="p-2 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Calendar View */
        <div className="pp-card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-extrabold text-forest-950">{monthLabel}</h3>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCalCursor(new Date(calCursor.getFullYear(), calCursor.getMonth() - 1, 1))}
                className="p-2 rounded-xl border border-forest-100 hover:bg-forest-50"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  const n = new Date();
                  setCalCursor(new Date(n.getFullYear(), n.getMonth(), 1));
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-forest-100 hover:bg-forest-50"
              >
                Today
              </button>
              <button
                onClick={() => setCalCursor(new Date(calCursor.getFullYear(), calCursor.getMonth() + 1, 1))}
                className="p-2 rounded-xl border border-forest-100 hover:bg-forest-50"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-forest-800/70 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="min-h-[82px] sm:min-h-[100px] rounded-xl bg-slate-50/50" />;
              }
              const isToday = cell.dateStr === todayStr;
              return (
                <div
                  key={cell.dateStr}
                  className={`min-h-[82px] sm:min-h-[100px] rounded-xl border p-1.5 sm:p-2 flex flex-col gap-1 transition-colors ${
                    isToday ? 'border-forest-500 bg-forest-50/70' : 'border-forest-100 bg-white hover:border-forest-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-lg flex items-center justify-center ${
                        isToday ? 'bg-forest-800 text-white' : 'text-forest-900'
                      }`}
                    >
                      {cell.day}
                    </span>
                    <button
                      onClick={() => openAddModal(cell.dateStr)}
                      className="text-forest-400 hover:text-forest-700 text-xs font-bold"
                      title={`Add task on ${cell.dateStr}`}
                    >
                      +
                    </button>
                  </div>

                  <div className="space-y-1 overflow-y-auto max-h-20">
                    {cell.tasks.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => openEditModal(t)}
                        className={`w-full text-left rounded-md px-1.5 py-0.5 text-[10px] font-semibold truncate border ${
                          t.completed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 line-through'
                            : 'bg-forest-100 text-forest-900 border-forest-200'
                        }`}
                        title={t.title}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Preventive Task' : 'Add Preventive Task'}
        subtitle="Schedule regular inspections and hygiene checks to deter pests."
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          {formError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700 font-medium">
              {formError}
            </div>
          )}

          <div>
            <label className="pp-label" htmlFor="task-title">Task Title *</label>
            <input
              id="task-title"
              type="text"
              className="pp-input"
              placeholder="e.g., Clean kitchen drains"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div>
            <label className="pp-label" htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              rows={3}
              className="pp-input resize-none"
              placeholder="Optional checklist notes..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="pp-label" htmlFor="task-cat">Category</label>
              <select
                id="task-cat"
                className="pp-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="pp-label" htmlFor="task-freq">Frequency</label>
              <select
                id="task-freq"
                className="pp-input"
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="pp-label" htmlFor="task-date">Due Date *</label>
              <input
                id="task-date"
                type="date"
                className="pp-input"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              />
            </div>
            <div>
              <label className="pp-label" htmlFor="task-time">Reminder Time</label>
              <input
                id="task-time"
                type="time"
                className="pp-input"
                disabled={!form.reminder_enabled}
                value={form.reminder_time}
                onChange={(e) => setForm({ ...form, reminder_time: e.target.value })}
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-forest-900 cursor-pointer">
            <input
              type="checkbox"
              checked={form.reminder_enabled}
              onChange={(e) => setForm({ ...form, reminder_enabled: e.target.checked })}
              className="w-4 h-4 rounded accent-forest-700"
            />
            Enable reminder notification
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="pp-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="pp-btn-primary">
              {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Preventive Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
