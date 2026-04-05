import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useLead } from '../hooks/useLeads';
import { leadsAPI } from '../services/api';
import LeadForm from '../components/LeadForm';
import { SkeletonLeadDetail } from '../components/Skeletons';

export default function EditLead() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lead, loading } = useLead(id);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (form) => {
    setSaving(true);
    try {
      await leadsAPI.update(id, form);
      toast.success('Lead updated!');
      navigate(`/leads/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update lead');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonLeadDetail />;
  if (!lead) return <div className="text-slate-400 text-center py-20">Lead not found.</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="max-w-2xl">
      <Link to={`/leads/${id}`} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-5 transition-colors">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        Back to Lead
      </Link>
      <div className="card p-8">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Edit Lead</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Update the details for {lead.name}.</p>
        <LeadForm initial={lead} onSubmit={handleSubmit} loading={saving} submitLabel="Save Changes" />
      </div>
    </motion.div>
  );
}
