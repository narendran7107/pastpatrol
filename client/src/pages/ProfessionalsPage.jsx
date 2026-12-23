import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Search,
  MapPin,
  Phone,
  Star,
  Building2,
  FlaskConical,
  Send,
  Trash2,
  Calendar,
  Briefcase,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  fetchProfessionals,
  fetchEnquiries,
  createEnquiry,
  deleteEnquiry,
} from '../services/dataService';
import { LoadingSpinner, EmptyState, Modal, ConfirmDialog } from '../components/UI';
import { StatusBadge } from '../components/Badges';

export default function ProfessionalsPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('directory'); // 'directory' | 'enquiries'
  const [pros, setPros] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [bookingPro, setBookingPro] = useState(null);
  const [form, setForm] = useState({
    preferred_date: new Date().toISOString().slice(0, 10),
    preferred_time: 'Morning (9 AM - 12 PM)',
    contact_phone: '',
    address: '',
    pest_issue: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteEnqTarget, setDeleteEnqTarget] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [proList, enqList] = await Promise.all([fetchProfessionals(), fetchEnquiries(user)]);
      setPros(proList);
      setEnquiries(enqList);
    } catch (err) {
      showToast(err.message || 'Could not load directory.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(pros.map((p) => p.service_category)))],
    [pros]
  );

  const filteredPros = useMemo(() => {
    return pros.filter((p) => {
      if (category !== 'All' && p.service_category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${p.name} ${p.company_name} ${p.service_location} ${p.service_category} ${(p.specialties || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [pros, category, search]);

  const openEnquiry = (pro) => {
    setBookingPro(pro);
    setForm({
      preferred_date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      preferred_time: 'Morning (9 AM - 12 PM)',
      contact_phone: profile?.phone || '',
      address: profile?.address || '',
      pest_issue: '',
    });
    setFormError('');
  };

  const handleSubmitEnquiry = async (e) => {
    e.preventDefault();
    if (!form.preferred_date || !form.contact_phone.trim() || !form.address.trim() || !form.pest_issue.trim()) {
      setFormError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createEnquiry(user, {
        professional_id: bookingPro.id?.startsWith?.('demo-') ? null : bookingPro.id,
        professional_name: bookingPro.name,
        company_name: bookingPro.company_name,
        service_type: bookingPro.service_category,
        ...form,
      });
      setEnquiries((prev) => [created, ...prev]);
      setBookingPro(null);
      setTab('enquiries');
      showToast('Demo enquiry recorded successfully!', 'success');
    } catch (err) {
      setFormError(err.message || 'Could not submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEnquiry = async () => {
    if (!deleteEnqTarget) return;
    try {
      await deleteEnquiry(user, deleteEnqTarget.id);
      setEnquiries((prev) => prev.filter((e) => e.id !== deleteEnqTarget.id));
      showToast('Enquiry cancelled.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete enquiry.', 'error');
    } finally {
      setDeleteEnqTarget(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-950">
            Find Pest Control Professionals
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Browse service specialists and send an inspection enquiry when professional help is needed.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-forest-50 border border-forest-100 p-1 self-start">
          <button
            onClick={() => setTab('directory')}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              tab === 'directory' ? 'bg-white text-forest-950 shadow-sm' : 'text-forest-700/75 hover:text-forest-950'
            }`}
          >
            Directory ({pros.length})
          </button>
          <button
            onClick={() => setTab('enquiries')}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              tab === 'enquiries' ? 'bg-white text-forest-950 shadow-sm' : 'text-forest-700/75 hover:text-forest-950'
            }`}
          >
            My Enquiries ({enquiries.length})
          </button>
        </div>
      </div>

      {/* Explicit Demo Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 text-xs sm:text-sm">
        <FlaskConical className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold">Demonstration Directory Only:</span> All professionals,
          phone numbers, ratings, and bookings shown on this page are fictional sample data for
          college project demonstration. They are <span className="font-semibold">not</span>{' '}
          genuinely certified, licensed, or verified service providers.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading directory..." />
      ) : tab === 'directory' ? (
        <>
          <div className="pp-card p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                className="pp-input pl-10 py-2"
                placeholder="Search by service, pest specialty, company, or city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="pp-input py-2 sm:w-56"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Service Categories' : c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredPros.map((pro) => (
              <div key={pro.id} className="pp-card-hover p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold mb-2">
                      <FlaskConical className="w-3 h-3" /> {pro.verification_status || 'Demo Sample — Not Verified'}
                    </span>
                    <h3 className="text-lg font-extrabold text-forest-950">{pro.name}</h3>
                    <p className="text-xs font-semibold text-forest-700 flex items-center gap-1.5 mt-0.5">
                      <Building2 className="w-3.5 h-3.5" /> {pro.company_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-xl bg-forest-50 border border-forest-100 px-2.5 py-1 shrink-0">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    <span className="text-xs font-extrabold text-forest-950">{pro.rating}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-forest-600" />
                    <span className="font-semibold text-forest-900">{pro.service_category}</span>
                    <span>· {pro.experience_years} yrs (sample)</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-forest-600" /> {pro.service_location}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-forest-600" /> {pro.contact_number}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(pro.specialties || []).map((s) => (
                    <span
                      key={s}
                      className="rounded-lg bg-forest-50 border border-forest-100 px-2 py-0.5 text-[11px] font-medium text-forest-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => openEnquiry(pro)}
                  className="pp-btn-primary w-full mt-auto py-2.5"
                >
                  <Send className="w-4 h-4" />
                  Send Enquiry / Book
                </button>
              </div>
            ))}
          </div>
        </>
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No enquiries submitted yet"
          description="Select a demo professional from the directory to submit a sample inspection enquiry."
          action={
            <button onClick={() => setTab('directory')} className="pp-btn-primary">
              Browse Directory
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {enquiries.map((enq) => (
            <div key={enq.id} className="pp-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-forest-950">{enq.company_name}</h3>
                  <StatusBadge status={enq.status || 'Pending (Demo)'} />
                </div>
                <p className="text-xs text-forest-800 font-semibold">
                  {enq.professional_name} · {enq.service_type}
                </p>
                <p className="text-xs text-slate-600 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-forest-600" /> {enq.preferred_date} ({enq.preferred_time})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-forest-600" /> {enq.contact_phone}
                  </span>
                </p>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold">Issue:</span> {enq.pest_issue}
                </p>
              </div>
              <button
                onClick={() => setDeleteEnqTarget(enq)}
                className="pp-btn-secondary border-red-200 text-red-700 hover:bg-red-50 self-start sm:self-center text-xs py-2 px-3"
              >
                <Trash2 className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Enquiry Modal */}
      <Modal
        open={Boolean(bookingPro)}
        onClose={() => setBookingPro(null)}
        title={`Enquiry: ${bookingPro?.company_name || ''}`}
        subtitle={`${bookingPro?.name || ''} · Demo booking (no real dispatch occurs)`}
      >
        <form onSubmit={handleSubmitEnquiry} className="space-y-4">
          {formError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700 font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="pp-label" htmlFor="enq-date">Preferred Date *</label>
              <input
                id="enq-date"
                type="date"
                className="pp-input"
                value={form.preferred_date}
                onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
              />
            </div>
            <div>
              <label className="pp-label" htmlFor="enq-time">Preferred Time</label>
              <select
                id="enq-time"
                className="pp-input"
                value={form.preferred_time}
                onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
              >
                <option>Morning (9 AM - 12 PM)</option>
                <option>Afternoon (12 PM - 4 PM)</option>
                <option>Evening (4 PM - 7 PM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="pp-label" htmlFor="enq-phone">Contact Phone *</label>
            <input
              id="enq-phone"
              type="tel"
              className="pp-input"
              placeholder="+91 98765 43210"
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
            />
          </div>

          <div>
            <label className="pp-label" htmlFor="enq-addr">Home Address *</label>
            <input
              id="enq-addr"
              type="text"
              className="pp-input"
              placeholder="House / Street / Locality"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div>
            <label className="pp-label" htmlFor="enq-issue">Describe the Pest Issue *</label>
            <textarea
              id="enq-issue"
              rows={3}
              className="pp-input resize-none"
              placeholder="Describe the pest type, room affected, and how long you've noticed it..."
              value={form.pest_issue}
              onChange={(e) => setForm({ ...form, pest_issue: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setBookingPro(null)} className="pp-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="pp-btn-primary">
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Submit Demo Enquiry'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteEnqTarget)}
        onClose={() => setDeleteEnqTarget(null)}
        onConfirm={handleDeleteEnquiry}
        title="Cancel Enquiry"
        message={`Cancel your enquiry to ${deleteEnqTarget?.company_name}?`}
        confirmText="Cancel Enquiry"
      />
    </div>
  );
}
