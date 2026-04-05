import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useLead } from '../hooks/useLeads';
import { leadsAPI } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import DeleteModal from '../components/DeleteModal';
import { SkeletonLeadDetail } from '../components/Skeletons';
import { formatDate, formatDateTime, timeAgo, STATUS_OPTIONS } from '../utils/helpers';

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lead, setLead, loading } = useLead(id);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      const res = await leadsAPI.addNote(id, noteText);
      setLead(res.data.lead);
      setNoteText('');
      toast.success('Note added');
    } catch {
      toast.error('Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const handleStatusChange = async (status) => {
    setUpdatingStatus(true);
    try {
      const res = await leadsAPI.update(id, { status });
      setLead(res.data.lead);
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    try {
      await leadsAPI.delete(id);
      toast.success('Lead deleted');
      navigate('/leads');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <SkeletonLeadDetail />;
  if (!lead) return <div className="text-center py-20 text-slate-400">Lead not found.</div>;

  const infoItems = [
    { label: 'Email', value: lead.email, href: `mailto:${lead.email}` },
    { label: 'Phone', value: lead.phone || '—', href: lead.phone ? `tel:${lead.phone}` : null },
    { label: 'Company', value: lead.company || '—' },
    { label: 'Source', value: lead.source },
    { label: 'Created', value: formatDate(lead.createdAt) },
    { label: 'Deal Value', value: lead.value ? `$${lead.value.toLocaleString()}` : '—' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
      {/* Back + Header */}
      <div>
        <Link to="/leads" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-4 transition-colors">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Back to Leads
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center text-brand-700 dark:text-brand-300 text-xl font-bold uppercase">
              {lead.name[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{lead.name}</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{lead.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href={`mailto:${lead.email}`} className="btn-secondary" title="Email">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              Email
            </a>
            {lead.phone && (
              <a href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="btn-secondary">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.54a16 16 0 0 0 6.56 6.56l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                WhatsApp
              </a>
            )}
            <Link to={`/leads/${id}/edit`} className="btn-secondary">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </Link>
            <button onClick={() => setShowDelete(true)} className="btn-danger">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left col */}
        <div className="lg:col-span-2 space-y-5">
          {/* Info */}
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Contact Information</h2>
            <div className="grid grid-cols-2 gap-4">
              {infoItems.map(({ label, value, href }) => (
                <div key={label}>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">{label}</p>
                  {href
                    ? <a href={href} className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline">{value}</a>
                    : <p className="text-sm font-medium text-slate-900 dark:text-white">{value}</p>
                  }
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Notes</h2>
            <form onSubmit={handleAddNote} className="flex gap-2 mb-5">
              <input
                type="text"
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                placeholder="Add a note…"
                className="input flex-1"
              />
              <button type="submit" disabled={addingNote} className="btn-primary flex-shrink-0">
                {addingNote ? '…' : 'Add'}
              </button>
            </form>
            <div className="space-y-3">
              {lead.notes?.length === 0 && <p className="text-sm text-slate-400 dark:text-slate-500">No notes yet.</p>}
              {[...( lead.notes || [])].reverse().map((note, i) => (
                <div key={i} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3.5">
                  <p className="text-sm text-slate-700 dark:text-slate-200">{note.content}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">{timeAgo(note.createdAt)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right col */}
        <div className="space-y-5">
          {/* Status */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Status</h2>
            <div className="mb-3"><StatusBadge status={lead.status} /></div>
            <select
              value={lead.status}
              onChange={e => handleStatusChange(e.target.value)}
              disabled={updatingStatus}
              className="input text-sm"
            >
              {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          {/* Activity */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Timeline</h2>
            <div className="space-y-3">
              {[...( lead.activity || [])].reverse().slice(0, 10).map((act, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-brand-400 mt-1 flex-shrink-0" />
                    {i < Math.min((lead.activity?.length || 0) - 1, 9) && <div className="w-px flex-1 bg-slate-100 dark:bg-slate-800 my-1" />}
                  </div>
                  <div className="pb-2 min-w-0">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200">{act.action}</p>
                    {act.detail && <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{act.detail}</p>}
                    <p className="text-xs text-slate-300 dark:text-slate-600 mt-0.5">{timeAgo(act.createdAt)}</p>
                  </div>
                </div>
              ))}
              {!lead.activity?.length && <p className="text-sm text-slate-400 dark:text-slate-500">No activity yet.</p>}
            </div>
          </div>
        </div>
      </div>

      <DeleteModal open={showDelete} onClose={() => setShowDelete(false)} onConfirm={handleDelete} name={lead.name} />
    </motion.div>
  );
}
