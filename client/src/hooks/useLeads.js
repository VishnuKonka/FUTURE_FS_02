import { useState, useEffect, useCallback } from 'react';
import { leadsAPI } from '../services/api';
import toast from 'react-hot-toast';

export function useLeads(params = {}) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await leadsAPI.getAll(params);
      setLeads(res.data.leads);
      setTotal(res.data.total);
    } catch (e) {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  const deleteLead = async (id) => {
    await leadsAPI.delete(id);
    setLeads(prev => prev.filter(l => l._id !== id));
    setTotal(prev => prev - 1);
  };

  const updateLead = async (id, data) => {
    const res = await leadsAPI.update(id, data);
    setLeads(prev => prev.map(l => l._id === id ? res.data.lead : l));
    return res.data.lead;
  };

  return { leads, setLeads, loading, total, refetch: fetch, deleteLead, updateLead };
}

export function useLead(id) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await leadsAPI.getOne(id);
      setLead(res.data.lead);
    } catch (e) {
      toast.error('Failed to load lead');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  return { lead, setLead, loading, refetch: fetch };
}

export function useStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadsAPI.getStats()
      .then(res => setStats(res.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading };
}
