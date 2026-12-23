import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Bug,
  MapPin,
  Calendar,
  Eye,
  Trash2,
  Printer,
  ScanSearch,
  FlaskConical,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchReports, updateReportStatus, deleteReport } from '../services/dataService';
import { LoadingSpinner, EmptyState, Modal, ConfirmDialog } from '../components/UI';
import { RiskBadge, StatusBadge } from '../components/Badges';
import { SafeTreatmentPanel } from '../components/SafeTreatmentPanel';

export default function HistoryPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchReports(user);
      setReports(data);
    } catch (err) {
      showToast(err.message || 'Could not load pest history.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (riskFilter !== 'All' && r.risk_level !== riskFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !(r.pest_name || '').toLowerCase().includes(q) &&
          !(r.location_in_house || '').toLowerCase().includes(q) &&
          !(r.category || '').toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [reports, riskFilter, statusFilter, search]);

  const handleStatusChange = async (report, newStatus) => {
    try {
      await updateReportStatus(user, report.id, newStatus);
      setReports((prev) => prev.map((r) => (r.id === report.id ? { ...r, status: newStatus } : r)));
      if (selected?.id === report.id) {
        setSelected((prev) => ({ ...prev, status: newStatus }));
      }
      showToast(`Status updated to ${newStatus}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update status.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReport(user, deleteTarget.id);
      setReports((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      showToast('Pest record deleted.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete record.', 'error');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-950">Pest History</h2>
          <p className="text-sm text-slate-600 mt-1">
            Search, filter, review treatments, and track resolution status of all pest reports.
          </p>
        </div>
        <Link to="/scan" className="pp-btn-primary shrink-0">
          <ScanSearch className="w-4 h-4" />
          New Pest Scan
        </Link>
      </div>

      {/* Filters */}
      <div className="pp-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="pp-input pl-10 py-2"
            placeholder="Search by pest name, category, or house location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="pp-input py-2 sm:w-40"
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
        >
          <option value="All">All Risk Levels</option>
          <option value="Low">Low Risk</option>
          <option value="Medium">Medium Risk</option>
          <option value="High">High Risk</option>
        </select>
        <select
          className="pp-input py-2 sm:w-40"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Monitoring">Monitoring</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading pest history..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bug}
          title={reports.length === 0 ? 'No pest records yet' : 'No matching records'}
          description={
            reports.length === 0
              ? 'Scan a pest photo to build your household pest history log.'
              : 'Try adjusting your search keywords or filter dropdowns.'
          }
          action={
            reports.length === 0 ? (
              <Link to="/scan" className="pp-btn-primary">
                <ScanSearch className="w-4 h-4" /> Scan First Pest
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((report) => (
            <div key={report.id} className="pp-card-hover flex flex-col overflow-hidden">
              <div className="h-40 bg-gradient-to-br from-forest-100 to-leaf-100 relative flex items-center justify-center overflow-hidden">
                {report.image_url ? (
                  <img
                    src={report.image_url}
                    alt={report.pest_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-forest-700/80">
                    <Bug className="w-12 h-12 mx-auto opacity-60" />
                    <p className="text-[11px] font-semibold mt-1 opacity-75">{report.category}</p>
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <RiskBadge level={report.risk_level} />
                </div>
                {report.analysis_source === 'demo' && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-amber-100/95 text-amber-900 px-2 py-0.5 text-[10px] font-bold border border-amber-200">
                    <FlaskConical className="w-3 h-3" /> Demo
                  </span>
                )}
              </div>

              <div className="p-5 flex flex-col flex-1 gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-forest-950 truncate">{report.pest_name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-forest-600" /> {report.location_in_house}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-forest-600" />{' '}
                      {new Date(report.identified_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed flex-1">
                  {report.description || 'View report details for full risk and safe treatment guidance.'}
                </p>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-forest-100">
                  <select
                    value={report.status}
                    onChange={(e) => handleStatusChange(report, e.target.value)}
                    className="rounded-lg border border-forest-200 bg-forest-50 px-2.5 py-1 text-xs font-bold text-forest-900 outline-none focus:ring-2 focus:ring-forest-200"
                    aria-label={`Change status for ${report.pest_name}`}
                  >
                    <option value="Active">Active</option>
                    <option value="Monitoring">Monitoring</option>
                    <option value="Resolved">Resolved</option>
                  </select>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setSelected(report)}
                      className="pp-btn-secondary py-1.5 px-3 text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      onClick={() => setDeleteTarget(report)}
                      className="p-2 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label={`Delete ${report.pest_name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.pest_name || 'Report Details'}
        subtitle={
          selected
            ? `${selected.category} · ${selected.location_in_house} · Identified ${new Date(
                selected.identified_at
              ).toLocaleString()}`
            : ''
        }
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <RiskBadge level={selected.risk_level} />
                <StatusBadge status={selected.status} />
                <span className="text-xs font-semibold bg-forest-50 text-forest-800 border border-forest-100 px-2.5 py-0.5 rounded-full">
                  Confidence: {selected.confidence}%
                </span>
              </div>
              <div className="flex items-center gap-2 no-print">
                <select
                  value={selected.status}
                  onChange={(e) => handleStatusChange(selected, e.target.value)}
                  className="rounded-xl border border-forest-200 px-3 py-1.5 text-xs font-bold text-forest-900"
                >
                  <option value="Active">Active</option>
                  <option value="Monitoring">Monitoring</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <button
                  onClick={() => window.print()}
                  className="pp-btn-secondary py-1.5 px-3 text-xs"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </div>

            {selected.image_url && (
              <img
                src={selected.image_url}
                alt={selected.pest_name}
                className="w-full max-h-64 object-contain rounded-2xl bg-forest-50 border border-forest-100"
              />
            )}

            <p className="text-sm text-slate-700 leading-relaxed">{selected.description}</p>

            {selected.infestation_signs?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-forest-950 mb-2">Common Infestation Signs</h4>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                  {selected.infestation_signs.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {selected.treatment && <SafeTreatmentPanel treatment={selected.treatment} />}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        busy={deleting}
        title="Delete Pest Record"
        message={`Remove the "${deleteTarget?.pest_name}" record from your history? This cannot be undone.`}
      />
    </div>
  );
}
