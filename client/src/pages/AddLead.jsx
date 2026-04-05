import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { leadsAPI } from '../services/api';
import LeadForm from '../components/LeadForm';

export default function AddLead() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (form) => {
    setLoading(true);
    try {
      const res = await leadsAPI.create(form);
      toast.success('Lead created!');
      navigate(`/leads/${res.data.lead._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="max-w-2xl">
      <Link to="/leads" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-5 transition-colors">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        Back to Leads
      </Link>
      <div className="card p-8">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Add New Lead</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Fill in the details to create a new lead.</p>
        <LeadForm onSubmit={handleSubmit} loading={loading} submitLabel="Create Lead" />
      </div>
    </motion.div>
  );
}
